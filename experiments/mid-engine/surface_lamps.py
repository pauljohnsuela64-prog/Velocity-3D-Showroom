"""Fit two sealed optical assemblies to the Innerscene bonnet in source coordinates."""

from math import copysign, cos, pi, sin
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree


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

    for side in (1, -1):
        suffix = "" if side == 1 else ".001"

        def surface(u, v, height):
            a, b = u * 8, v * 2
            i, j = min(int(a), 7), min(int(b), 1)
            inner = rows[i][j].lerp(rows[i][j+1], b-j)
            outer = rows[i+1][j].lerp(rows[i+1][j+1], b-j)
            p = inner.lerp(outer, a-i)
            normal = (outer-inner).cross(rows[i][j+1]-rows[i][j]).normalized()
            p.y *= side
            normal.y *= side
            # Cast down the local fender normal to seat the flange in the paint.
            hit, _, _, _ = body.ray_cast(p + .07 * normal, -normal, .16)
            if hit is None:
                raise ValueError(f"No fender surface beneath lamp at {p}")
            return hit + height * normal

        def part(name, center, radii, layers, materials, exponent=1, segments=48):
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
            # Fan caps avoid triangulating a broad curved nonplanar polygon.
            for start, layer, reverse in [(0, layers[0], True), (end, layers[-1], False)]:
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
        part("Slim headlamp graphite housing", (.5,.5), footprint,
             [(1,-.002,0),(.995,.0006,0),(.965,.002,0),(.91,.0035,0),(.55,.004,0)],
             [graphite], exponent=.47, segments=96)
        for index, u in enumerate((.32, .58, .76)):
            radius = (.090,.242) if index == 0 else (.066,.185)
            part(f"Optics projector {index+1}", (u,.58), radius,
                 [(1,.0045,0),(1,.008,0),(.88,.012,1),(.75,.009,1),
                  (.64,.007,0),(.56,.010,2),(.33,.013,2),(.12,.014,2)],
                 [graphite, alloy, iris])
        part("Optics front light guide", (.49,.227), (.37,.032),
             [(1,.0045,0),(1,.007,0),(.82,.009,1),(.45,.009,1)],
             [alloy, guide], exponent=.55, segments=80)
        part("Slim headlamp clear lens", (.5,.5), (.468,.469),
             [(1,.003,0),(.987,.005,0),(.86,.013,0),(.64,.017,0),(.32,.019,0)],
             [cover], exponent=.47, segments=96)

