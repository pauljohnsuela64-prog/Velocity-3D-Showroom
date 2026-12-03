"""Inspect both exported experiment GLBs using Blender's world-space geometry."""
from hashlib import sha256
from pathlib import Path
from statistics import mean
from struct import pack
import re
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).resolve().parents[2] / "test-results/mid-engine-experiment"
WHEEL = re.compile(r"wheel|tyre|tread|brake|bobbins|spoke|rim lip|WheelFrontR", re.I)


def load(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(OUT / name))
    return {o.name: o for o in bpy.context.scene.objects if o.type == "MESH"}


def geometry(obj):
    points = [obj.matrix_world @ v.co for v in obj.data.vertices]
    faces = [tuple(p.vertices) for p in obj.data.polygons]
    return points, faces


def wheel_signatures(objects):
    signatures = {}
    for name, obj in objects.items():
        if not WHEEL.search(name):
            continue
        points, faces = geometry(obj)
        digest = sha256()
        for point, vertex in zip(points, obj.data.vertices):
            digest.update(pack("<6f", *point, *vertex.normal))
        for poly, face in zip(obj.data.polygons, faces):
            digest.update(pack("<" + "I" * len(face), *face))
            digest.update(obj.data.materials[poly.material_index].name.encode())
        signatures[name] = digest.hexdigest()
    return signatures


def tree(obj):
    return BVHTree.FromPolygons(*geometry(obj))


def top(surface, point):
    return surface.ray_cast(Vector((point.x, point.y, 2)), Vector((0, 0, -1)), 3)


def paint(objects):
    return next(obj for name, obj in objects.items()
                if name.startswith("Body Original mid-engine supercar sculpted body shell"))


def check_aperture(lens_obj, original, painted, well):
    points, _ = geometry(lens_obj)
    lens = tree(lens_obj)
    xmin, xmax = min(v.x for v in points), max(v.x for v in points)
    ymin, ymax = min(v.y for v in points), max(v.y for v in points)
    depths, outer_fit = [], []
    for i in range(1, 24):
        for j in range(1, 24):
            sample = Vector((xmin + i * (xmax-xmin)/24, ymin + j * (ymax-ymin)/24, 0))
            cover, normal, _, _ = top(lens, sample)
            if cover is None:
                continue
            source = top(original, sample)[0]
            housing = top(well, sample)[0]
            paint_hit = top(painted, sample)[0]
            assert source and housing, ("lost support under lens", sample)
            assert normal.z > 0, ("inverted outer lens face", sample)
            assert not paint_hit or paint_hit.z < housing.z, ("uncut fender under lens", sample)
            depths.append(cover.z - housing.z)
            outer_fit.append(cover.z - source.z)
    assert len(depths) > 70 and min(depths) > 0, ("lens intersects housing", min(depths))
    print(f"{lens_obj.name}: {len(depths)} aperture probes; lens height vs former "
          f"fender {min(outer_fit)*1000:.2f} to {max(outer_fit)*1000:.2f} mm")


def inspect():
    before = load("surface.glb")
    original = tree(paint(before))
    wheels = wheel_signatures(before)
    after = load("improved.glb")
    revised_wheels = wheel_signatures(after)
    assert wheels == revised_wheels and len(wheels) >= 24, "Wheel positions, normals, topology or materials differ"
    print(f"Verified identical wheel signatures on {len(wheels)} meshes")
    painted = tree(paint(after))
    for suffix, lens_name in [("", "Slim headlamp clear lens"), (".001", "NearHeadlamp")]:
        lens = tree(after[lens_name])
        well = tree(after["Slim headlamp graphite housing" + suffix])
        check_aperture(after[lens_name], original, painted, well)
        for name in ["Optics projector 1", "Optics projector 2", "Optics projector 3", "Optics front light guide"]:
            part = after[name + suffix]
            points, _ = geometry(part)
            center = Vector(tuple(mean(v[i] for v in points) for i in range(3)))
            reference = top(original, center)[0]
            lid, normal, _, _ = top(lens, center)
            optic = top(tree(part), center)[0]
            housing = top(well, center)[0]
            shell = top(painted, center)[0]
            assert all(hit is not None for hit in (reference, lid, optic, housing)), (name, "missing layer")
            assert shell is None or shell.z < optic.z, (name, "paint obstructs optic", shell, optic)
            assert normal.z > 0 and lid.z > optic.z > housing.z, (name, "layer order or lens winding")
            assert reference.z > optic.z, (name, "optic is above original body")
            print(f"{part.name}: optic recessed {(reference.z-optic.z)*1000:.1f} mm, "
                  f"cover clearance {(lid.z-optic.z)*1000:.1f} mm vertically")


if __name__ == "__main__":
    inspect()
