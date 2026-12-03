"""Build the isolated showroom comparison from Innerscene's original CC0 GLB."""
import hashlib
import json
import math
from pathlib import Path
import struct
import sys
import tempfile

import bpy

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "test-results" / "mid-engine-experiment"
SOURCE_HASH = "ad0fd94845edb9af474407fe08fb379b624c56ec4d4b4ad6b47822b65c6f8903"
SCALE = 0.9717690299369647  # Same 4.5 m framing as the first intake render.


def prepare_preview(data, target, modified):
    """Adapt names and axes for the existing renderer without touching vertex buffers."""
    size = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20 + size])
    nodes = doc["nodes"]
    near_wheel = "Low-profile tyre carcass and sidewalls.001"
    near_lamp = "Slim headlamp clear lens.001"
    names = {node.get("name") for node in nodes}
    if not {near_wheel, near_lamp} <= names:
        raise ValueError("Source inspection targets missing")
    paint = next(i for i, mat in enumerate(doc["materials"]) if mat["name"] == "paint")
    doc["materials"][paint]["name"] = "Touring Paint"
    for node in list(nodes):
        name = node.get("name", "")
        if name in (near_wheel, near_lamp):
            node["name"] = "WheelFrontR" if name == near_wheel else "NearHeadlamp"
        if "mesh" not in node:
            continue
        primitives = doc["meshes"][node["mesh"]]["primitives"]
        if not any(p.get("material") == paint for p in primitives):
            continue
        if len(primitives) == 1:
            node["name"] = "Body " + name
            continue
        # The renderer configures individual painted surfaces, including mixed-material doors.
        del node["mesh"]
        for index, primitive in enumerate(primitives):
            label = ("Body " if primitive.get("material") == paint else "Trim ") + name + str(index)
            node.setdefault("children", []).append(len(nodes))
            nodes.append({"name": label, "mesh": len(doc["meshes"])})
            doc["meshes"].append({"name": label, "primitives": [primitive]})
    scene = doc["scenes"][doc.get("scene", 0)]
    roots = scene["nodes"]
    scene["nodes"] = [len(nodes)]
    nodes.append({"name": "Preview orientation", "children": roots,
                  "rotation": [0, 1, 0, 0], "scale": [SCALE] * 3})
    doc["asset"]["copyright"] = "Original generic mid-engine supercar by Innerscene Corp, CC0 1.0 Universal."
    doc["asset"]["extras"] = {"source": "https://www.innerscene.com/tools/library/3d-parts/generic-mid-engine-supercar-73f252c5",
                              "changes": "VELOCITY experimental wheels, brakes, optics, shading and framing." if modified else "Preview framing and node aliases."}
    payload = json.dumps(doc, separators=(",", ":"), ensure_ascii=False).encode()
    payload += b" " * (-len(payload) % 4)
    binary_chunk = data[20 + size:]
    target.write_bytes(struct.pack("<4sII", b"glTF", 2, 20 + len(payload) + len(binary_chunk))
                       + struct.pack("<I4s", len(payload), b"JSON") + payload + binary_chunk)


def refine_body():
    paint = bpy.data.materials["paint"].node_tree
    shader = next(n for n in paint.nodes if n.type == "BSDF_PRINCIPLED")
    base = shader.inputs["Base Color"]
    for link in list(base.links):
        paint.links.remove(link)
    base.default_value = (0.22, 0.021, 0.030, 1)
    shader.inputs["Roughness"].default_value = 0.27
    shader.inputs["Metallic"].default_value = 0.74
    shader.inputs["Coat Weight"].default_value = 0.86
    shader.inputs["Coat Roughness"].default_value = 0.12
    # Smooth the curved painted surfaces within a panel; keep sharp creases and trim.
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH" or not obj.name.startswith(("Original mid-engine", "Rolled fender", "Separate closed door")):
            continue
        mesh = obj.data
        mesh.set_sharp_from_angle(angle=math.radians(42))
        for poly in mesh.polygons:
            if mesh.materials[poly.material_index].name == "paint":
                poly.use_smooth = True


def main(source, surface_baseline=False):
    raw = source.read_bytes()
    if hashlib.sha256(raw).hexdigest() != SOURCE_HASH:
        raise ValueError("Expected the recorded, unmodified Innerscene mid-engine GLB")
    OUT.mkdir(parents=True, exist_ok=True)
    prepare_preview(raw, OUT / "original.glb", False)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(source))
    refine_body()
    sys.path.insert(0, str(HERE))
    sys.dont_write_bytecode = True
    from wheels import improve_wheels
    if surface_baseline:
        from surface_lamps import improve_lamps
    else:
        from lamps import improve_lamps
    improve_wheels()
    improve_lamps()
    with tempfile.TemporaryDirectory(dir=OUT) as tmp:
        stage = Path(tmp) / "geometry.glb"
        bpy.ops.export_scene.gltf(filepath=str(stage), export_format="GLB", export_animations=False, export_extras=True)
        prepare_preview(stage.read_bytes(), OUT / ("surface.glb" if surface_baseline else "improved.glb"), True)


if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:]
    main(Path(args[0]).resolve(), surface_baseline="--surface-baseline" in args[1:])
