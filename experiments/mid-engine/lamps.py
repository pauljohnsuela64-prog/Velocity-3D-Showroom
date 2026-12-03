"""Fit two sealed optical assemblies to the Innerscene bonnet in source coordinates."""

from math import copysign, cos, pi, sin
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt


def material(name, color, metallic, roughness, alpha=1, glow=0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Alpha"].default_value = alpha
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = glow
    mat.diffuse_color = (*color, alpha)
    mat.use_backface_culling = True
    return mat


def cut_fenders(shell, rings, gasket):
    """Subtract the two XY contours within each intersected fender triangle."""
    source = shell.data
    inverse = shell.matrix_world.inverted()
    world = [shell.matrix_world @ v.co for v in source.vertices]
    verts = [v.co.copy() for v in source.vertices]
    normals = [v.vector.copy() for v in source.corner_normals]
    faces, slots, shading, output_normals = [], [], [], []
    output_uv = [[] for uv in source.uv_layers]
    lookup, returns = {}, [[], []]

    def vertex(p):
        key = tuple(round(x,6) for x in p)
        if key not in lookup:
            lookup[key] = len(verts)
            verts.append(inverse @ p)
        return lookup[key]

    for poly in source.polygons:
        ids = list(poly.vertices)
        pts = [world[i] for i in ids]
        side = int(pts[0].y > 0)
        ring = rings[side]
        local = (max(p.x for p in pts)>-2.23 and min(p.x for p in pts)<-1.94
                 and max(abs(p.y) for p in pts)>.47 and min(abs(p.y) for p in pts)<.91
                 and max(p.z for p in pts)>.44 and min(p.z for p in pts)<.65)
        if local:
            xy = [p.to_2d() for p in pts+ring]
            cut = list(range(3,len(xy)))
            coords, _, tris, _, _, origins = delaunay_2d_cdt(xy, [], [(0,1,2),cut], 1, 1e-8)
            if any(0 in o and 1 in o for o in origins):
                a,b,c = xy[:3]
                det = (b-a).cross(c-a)
                for tri, origin in zip(tris, origins):
                    if 0 not in origin or 1 in origin:
                        continue
                    face, weights = [], []
                    for n in tri:
                        q = coords[n]
                        v,w = (q-a).cross(c-a)/det, (b-a).cross(q-a)/det
                        wt = (1-v-w,v,w)
                        p = sum((v*f for v,f in zip(pts,wt)),Vector())
                        face.append(ids[wt.index(max(wt))] if max(wt)>1-1e-6 else vertex(p))
                        weights.append(wt)
                    if len(set(face))<3:
                        continue
                    if det<0:
                        face.reverse()
                        weights.reverse()
                    faces.append(face)
                    slots.append(poly.material_index)
                    shading.append(poly.use_smooth)
                    for wt in weights:
                        loops = list(poly.loop_indices)
                        output_normals.append(sum((normals[l]*f for l,f in zip(loops,wt)),Vector()).normalized())
                        for uv, out in zip(source.uv_layers,output_uv):
                            out.append(sum((uv.data[l].uv*f for l,f in zip(loops,wt)),Vector((0,0))))
                    for k in range(3):
                        ia,ib = face[k],face[(k+1)%3]
                        mid = (shell.matrix_world @ ((verts[ia]+verts[ib])*.5)).to_2d()
                        for j, start in enumerate(xy[3:]):
                            axis = xy[3+(j+1)%len(ring)]-start
                            if (abs(axis.cross(mid-start)) < 5e-7*axis.length
                                    and 0 <= axis.dot(mid-start) <= axis.length_squared):
                                returns[side].append((ia,ib))
                                break
                continue
        faces.append(ids)
        slots.append(poly.material_index)
        shading.append(poly.use_smooth)
        output_normals.extend(normals[l] for l in poly.loop_indices)
        for uv, out in zip(source.uv_layers,output_uv):
            out.extend(uv.data[l].uv.copy() for l in poly.loop_indices)

    for edges in returns:
        if len(edges)<96:
            raise ValueError(f"Incomplete inner return: {len(edges)} cut edges")
        for ia,ib in edges:
            pa,pb = (shell.matrix_world @ verts[k] for k in (ia,ib))
            drop = Vector((0,0,.028))
            faces.append((ib,ia,vertex(pa-drop),vertex(pb-drop)))
            slots.append(len(source.materials))
            shading.append(False)
            output_normals.extend([(0,0,0)]*4)
            for out in output_uv:
                out.extend([(0,0)]*4)
    mesh = bpy.data.meshes.new("Fender shell with recessed optical openings")
    mesh.from_pydata(verts, [], faces)
    for mat in source.materials:
        mesh.materials.append(mat)
    mesh.materials.append(gasket)
    for p,mat,smooth in zip(mesh.polygons,slots,shading):
        p.material_index = mat
        p.use_smooth = smooth
    for uv,out in zip(source.uv_layers,output_uv):
        layer = mesh.uv_layers.new(name=uv.name)
        layer.data.foreach_set("uv",[v for pair in out for v in pair])
    mesh.normals_split_custom_set(output_normals)
    mesh.update()
    shell.data = mesh
    print("Recessed fender inner return edges:", [len(e) for e in returns])


def improve_lamps():
    """Replace the six factory lamp parts after importing the original GLB."""
    graphite = material("Optics | graphite bezel", (.018, .023, .031), .45, .32)
    alloy = material("Optics | spun reflector", (.47, .52, .55), .90, .20)
    iris = material("Optics | projector glass", (.048, .104, .16), .68, .105)
    guide = material("Optics | opal light guide", (.68, .83, .93), .12, .21, glow=.36)
    cover = material("Optics | clear polycarbonate", (.54, .72, .80), .16, .12, alpha=.105)
    # The original lens has a 9 x 3 bonnet-following outer surface. The importer
    # splits the seventh seam for normals, so discard repeated seam positions.
    source = bpy.data.objects["Slim headlamp clear lens"]
    points = list(dict.fromkeys(tuple(source.matrix_world @ v.co) for v in source.data.vertices[:30]))
    assert len(points) == 27
    rows = [[Vector(p) for p in points[i:i + 3]] for i in range(0, 27, 3)]
    shell = bpy.data.objects["Original mid-engine supercar sculpted body shell"]
    body = BVHTree.FromPolygons(
        [shell.matrix_world @ v.co for v in shell.data.vertices],
        [tuple(poly.vertices) for poly in shell.data.polygons],
    )
    for obj in list(bpy.context.scene.objects):
        if obj.name.startswith(("Slim headlamp", "Headlamp daytime light blade")):
            bpy.data.objects.remove(obj, do_unlink=True)

    openings = []
    gasket = material("Optics | gasket", (.010,.011,.013), .05, .52)
    for side in (1, -1):
        suffix = "" if side == 1 else ".001"

        def surface(u, v, height):
            a, b = u * 8, v * 2
            i, j = min(int(a), 7), min(int(b), 1)
            inner = rows[i][j].lerp(rows[i][j+1], b-j)
            outer = rows[i+1][j].lerp(rows[i+1][j+1], b-j)
            p = inner.lerp(outer, a-i)
            normal = Vector((0,0,1))
            p.y *= side
            normal.y *= side
            # Cast down the local fender normal to seat the flange in the paint.
            hit, _, _, _ = body.ray_cast(p + .07 * normal, -normal, .16)
            if hit is None:
                raise ValueError(f"No fender surface beneath lamp at {p}")
            return hit + height * normal

        def part(name, center, radii, layers, materials, exponent=1, segments=48, hollow=False):
            # Each successive ring traces the profile from the outer wall up
            # and across the face. Ring materials distinguish rims and optical glass.
            vertices, faces, slots = [], [], []
            for scale, height, slot in layers:
                for k in range(segments):
                    t = 2*pi*k/segments
                    x, y = cos(t), sin(t)
                    u = center[0] + radii[0]*scale*copysign(abs(x)**exponent, x)
                    v = center[1] + radii[1]*scale*copysign(abs(y)**exponent, y)
                    vertices.append(surface(u, v, height))
                end = len(vertices)-segments
                if end:
                    for k in range(segments):
                        n = (k+1) % segments
                        faces.append((end-segments+k, end-segments+n, end+n, end+k))
                        slots.append(slot)
            if name == "Optics perimeter gasket":
                openings.append(vertices[:segments])
            # Fan caps avoid triangulating a broad curved nonplanar polygon.
            for start, layer, reverse in [(0, layers[0], True), (end, layers[-1], False)]:
                if hollow:
                    continue
                idx = len(vertices)
                vertices.append(surface(*center, layer[1]))
                for k in range(segments):
                    face = (start+k, start+(k+1)%segments, idx)
                    faces.append(face[::-1] if reverse else face)
                    slots.append(layer[2])
            mesh = bpy.data.meshes.new(name+suffix)
            mesh.from_pydata(vertices, [], [f[::-1] if side < 0 else f for f in faces])
            mesh.update()
            obj = bpy.data.objects.new(name+suffix, mesh)
            bpy.context.collection.objects.link(obj)
            for mat in materials:
                mesh.materials.append(mat)
            for poly, slot in zip(mesh.polygons, slots):
                poly.material_index = slot
                poly.use_smooth = True

        footprint = (.493, .493)
        part("Optics perimeter gasket", (.5,.5), footprint,
             [(1,-.005,0),(1,-.0008,0),(.977,-.0006,0),(.964,-.004,0)],
             [gasket], exponent=.47, segments=96, hollow=True)
        part("Slim headlamp graphite housing", (.5,.5), footprint,
             [(.994,-.028,0),(.991,-.005,0),(.956,-.008,0),(.88,-.021,0),(.55,-.024,0)],
             [graphite], exponent=.47, segments=96)
        for index, u in enumerate((.32, .58, .76)):
            radius = (.090,.242) if index == 0 else (.066,.185)
            part(f"Optics projector {index+1}", (u,.58), radius,
                 [(1,-.024,0),(1,-.018,0),(.88,-.012,1),(.75,-.015,1),
                  (.64,-.017,0),(.56,-.014,2),(.33,-.010,2),(.12,-.009,2)],
                 [graphite, alloy, iris])
        part("Optics front light guide", (.49,.227), (.37,.032),
             [(1,-.023,0),(1,-.016,0),(.82,-.012,1),(.45,-.012,1)],
             [alloy, guide], exponent=.55, segments=80)
        part("Slim headlamp clear lens", (.5,.5), (.468,.469),
             [(1,-.003,0),(.987,-.001,0),(.86,-.0005,0),(.64,.0001,0),(.32,.0005,0)],
             [cover], exponent=.47, segments=96)
    cut_fenders(shell, openings, gasket)

