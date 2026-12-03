"""Original wheel hardware for the isolated Innerscene mid-engine study."""
import math
import bpy
import bmesh
from mathutils import Vector

TAU = math.tau


def metal(name, color, metallic, roughness):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return mat


class Hardware:
    """Build one material batch in wheel-local radial and axial coordinates."""
    def __init__(self, center, side, scale):
        self.center, self.side, self.scale = center, side, scale
        self.points, self.faces = [], []

    def loop(self, coords):
        start = len(self.points)
        for x, z, depth in coords:
            self.points.append((x*self.scale, self.side*depth*self.scale, z*self.scale))
        return list(range(start, len(self.points)))

    def bridge(self, first, second):
        for i in range(len(first)):
            j = (i+1) % len(first)
            self.faces.append((first[i], first[j], second[j], second[i]))

    def lathe(self, profile, n=80, x=0, z=0, phase=0):
        loops = []
        for radius, depth in profile:
            loops.append(self.loop([(x+radius*math.cos(phase+i*TAU/n),
                                     z+radius*math.sin(phase+i*TAU/n), depth)
                                    for i in range(n)]))
        for i, loop in enumerate(loops):
            self.bridge(loop, loops[(i+1) % len(loops)])

    def beam(self, angle, stations):
        loops = []
        for radius, sweep, width, depth, thickness in stations:
            a = angle+sweep
            # The narrow raised face and chamfered shoulders catch separate highlights.
            cross = [(-1, -thickness), (1, -thickness), (1, -.003),
                     (.70, .001), (-.65, .001), (-1, -.003)]
            loops.append(self.loop([(radius*math.cos(a)-t*width*math.sin(a),
                                     radius*math.sin(a)+t*width*math.cos(a), depth+h)
                                    for t, h in cross]))
        for first, second in zip(loops, loops[1:]):
            self.bridge(first, second)
        self.faces += [tuple(loops[0]), tuple(reversed(loops[-1]))]

    def rotor(self):
        # Tile two swept rows around actual through-bores. Adjacent cell boundaries
        # are welded before export, so the braking surface stays continuous.
        divisions = 32
        for row, (inner, outer) in enumerate(((.122, .160), (.160, .201))):
            for i in range(divisions):
                def polar(u, v, depth):
                    r = inner+(outer-inner)*v
                    a = (i+u)*TAU/divisions + (r-.122)*2.4
                    return r*math.cos(a), r*math.sin(a), depth
                edges = [(0,0),(.5,0),(1,0),(1,.5),(1,1),(.5,1),(0,1),(0,.5)]
                surfaces, bores = [], []
                for depth in (-.045, -.055):
                    surfaces.append(self.loop([polar(u,v,depth) for u,v in edges]))
                    bores.append(self.loop([polar(.5+(u-.5)*.18,.5+(v-.5)*.18,depth)
                                            for u,v in edges]))
                    self.bridge(surfaces[-1], bores[-1])
                self.bridge(*bores)
                for edge in ([0,1] if row == 0 else [4,5]):
                    a,b = edge,(edge+1)%8
                    self.faces.append((surfaces[0][a],surfaces[0][b],surfaces[1][b],surfaces[1][a]))

    def finish(self, name, material):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.points, [], self.faces)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.000001)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        bm.to_mesh(mesh)
        bm.free()
        mesh.materials.append(material)
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        obj.location = self.center
        return obj


def improve_wheels():
    hubs = sorted((o for o in bpy.context.scene.objects if o.name.startswith("Centre-lock wheel hub")), key=lambda o:o.name)
    assert len(hubs) == 4, "Expected four original Innerscene hubs"
    centers = [sum((o.matrix_world @ Vector(v) for v in o.bound_box), Vector())/8 for o in hubs]
    parents = [hub.parent for hub in hubs]
    old = ("Centre-lock wheel hub","Forged split-spoke","Brake caliper","Cross-drilled brake disc","Machined alloy outer rim lip")
    for obj in list(bpy.context.scene.objects):
        if obj.name.startswith(old):
            bpy.data.objects.remove(obj, do_unlink=True)
    alloy = metal("Forged satin titanium", (.31,.34,.37), .87,.27)
    bright = metal("Turned silver edges", (.62,.65,.67), .90,.23)
    rotor = metal("Ground rotor steel", (.29,.29,.28), .74,.40)
    graphite = metal("Graphite anodized carrier", (.061,.068,.075), .75,.32)
    enamel = metal("Vermilion brake enamel", (.49,.029,.012), .40,.29)
    for index, center in enumerate(centers):
        suffix = "" if index==0 else f".{index:03}"
        def part():
            return Hardware(center, 1 if center.y>0 else -1, 1.052 if center.x>0 else 1)
        spokes, rim, disc, carrier, caliper, fasteners = [part() for _ in range(6)]
        rim.lathe([(.243,-.012),(.246,.004),(.251,.009),(.262,.009),(.265,.004),(.265,-.012)])
        spokes.lathe([(.039,-.018),(.042,.000),(.058,.002),(.073,-.007),(.072,-.021)])
        for i in range(5):
            a = i*TAU/5+.22
            spokes.beam(a,[(.054,0,.022,-.001,.018),(.088,.04,.021,-.002,.016),(.122,.06,.013,.002,.014)])
            for direction in (-1,1):
                spokes.beam(a,[(.094,.045,.013,-.002,.015),(.148,.055+direction*.105,.010,.002,.014),
                               (.210,.04+direction*.161,.008,.006,.012),(.253,.02+direction*.19,.012,.003,.016)])
        disc.rotor()
        carrier.lathe([(.034,-.060),(.034,-.031),(.087,-.031),(.102,-.041),(.132,-.044),(.132,-.053)])
        carrier.lathe([(.037,-.018),(.038,.005),(.047,.009),(.052,.004),(.052,-.018)])
        fasteners.lathe([(.013,.006),(.013,.012),(.023,.016),(.030,.013),(.031,.006)],12)
        for i in range(10):
            a = i*TAU/10
            fasteners.lathe([(.002,-.041),(.002,-.038),(.005,-.038),(.006,-.041)],8,
                            .112*math.cos(a),.112*math.sin(a))
        # Arched opposed-piston caliper, two sculpted lobes and a bridging rib.
        for a in (.20,.52):
            caliper.beam(a,[(.153,0,.016,-.029,.029),(.163,0,.026,-.023,.032),
                            (.189,0,.031,-.021,.039),(.209,0,.021,-.026,.036)])
        caliper.beam(.36,[(.178,0,.053,-.027,.033),(.196,0,.049,-.022,.033),(.204,0,.044,-.025,.035)])
        for piece, name, mat in [(spokes,"Forged split-spoke",alloy),(rim,"Machined alloy outer rim lip",bright),
                                  (disc,"Cross-drilled brake disc",rotor),(carrier,"Centre-lock wheel hub",graphite),
                                  (caliper,"Brake caliper",enamel),(fasteners,"Rotor bobbins and center nut",bright)]:
            obj = piece.finish(name+suffix,mat)
            parent = parents[index]
            if parent:
                obj.parent = parent
                obj.matrix_parent_inverse = parent.matrix_world.inverted()

