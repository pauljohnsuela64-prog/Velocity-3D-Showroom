"""Build the isolated GT study using Blender's Python and the approved packaged donor.

Run: blender --background --python-exit-code 1 --python experiments/grand-touring/build.py
Coordinates here follow glTF world space: +X forward, +Y up. Edit only positions
and normals in the original GLB buffers to retain materials and node identities.
"""
import hashlib
import json
import struct
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "public/models/vehicle.glb"
OUTPUT = ROOT / "test-results/grand-touring/gt.glb"
HASH = "bc8a59f3a0d5e88239021a7afe6570569c01e7f25207b2954960d63bd8df1a52"


def ramp(x, start, end):
    u = np.clip((x-start)/(end-start), 0, 1)
    return u*u*(3-2*u)


def sculpt(points):
    x, h, s = points.T
    side = np.abs(s)
    # Increase the axle spacing and pull the nose forward. The lamp assembly
    # sits entirely on a constant-translation plateau, including its surround.
    dx = -.14 + .27*ramp(x, -.98, .67) + .19*ramp(x, 1.58, 1.88)
    dx -= .12*(1-ramp(x, -2.20,-1.87))
    # Shift the windshield foot rearward, lift the greenhouse and create
    # a higher roof crown with a descending rear slope.
    canopy = ramp(h,.66,1.04)*(1-ramp(x,1.05,1.84))*ramp(x,-1.86,-1.0)
    dx -= .37*canopy
    dh = canopy*(.095 + .091*np.exp(-((x+.39)/.73)**2))
    # Broad central bonnet crown, level rear deck and a deeper lower valance.
    dh += .085*np.exp(-((x-1.41)/.42)**2)*(1-ramp(x,1.67,1.87))*(1-ramp(side,.40,.90))*ramp(h,.39,.73)
    dh += .10*(1-ramp(x,-1.59,-.96))*ramp(h,.68,.99)
    dh -= .052*ramp(x,1.56,2.03)*(1-ramp(h,.27,.58))
    # Tuck the waist into the cabin and leave a pronounced sill below it.
    door = ramp(x,-1.26,-.80)*(1-ramp(x,.65,1.10))*ramp(side,.72,1.04)
    inset = .107*np.exp(-((h-.52)/.18)**2)
    sill = .041*np.exp(-((h-.24)/.09)**2)
    ds = np.sign(s)*(door*(sill-inset)-.052*canopy*ramp(side,.30,.80))
    return points + np.column_stack((dx,dh,ds))


def node_matrix(node):
    if "matrix" in node:
        return np.array(node["matrix"]).reshape(4,4).T
    x,y,z,w = node.get("rotation",(0,0,0,1))
    return np.array(Matrix.LocRotScale(Vector(node.get("translation",(0,0,0))),
                    Quaternion((w,x,y,z)),Vector(node.get("scale",(1,1,1)))))


def build():
    raw = SOURCE.read_bytes()
    assert hashlib.sha256(raw).hexdigest()==HASH, "Unexpected CarConcept donor"
    size = struct.unpack_from("<I",raw,12)[0]
    doc = json.loads(raw[20:20+size])
    binary = bytearray(raw[28+size:])
    credits = Path(__file__).with_name("CREDITS.txt").read_text(encoding="utf-8-sig")
    doc["asset"]["extras"]["credit"] = credits
    doc["asset"]["copyright"] += "\n"+credits
    all_before, all_after = [], []
    edited = set()

    def vectors(index):
        a = doc["accessors"][index]
        view = doc["bufferViews"][a["bufferView"]]
        assert a["componentType"]==5126 and a["type"]=="VEC3"
        return np.ndarray((a["count"],3),"<f4",binary,view.get("byteOffset",0)+a.get("byteOffset",0),
                          (view.get("byteStride",12),4))

    def visit(index, parent, wheel=None):
        node = doc["nodes"][index]
        world = parent @ node_matrix(node)
        basis, origin = world[:3,:3],world[:3,3]
        name = node.get("name","")
        if name.startswith("Wheel") and "mesh" not in node:
            wheel = .13 if "Front" in name else -.14
        if "mesh" in node:
            for prim in doc["meshes"][node["mesh"]]["primitives"]:
                pos, norm = (prim["attributes"][k] for k in ("POSITION","NORMAL"))
                if pos in edited:
                    continue
                edited.add(pos)
                positions, normals = vectors(pos), vectors(norm)
                p = positions.astype(float) @ basis.T + origin
                if wheel is not None:
                    q = p + (wheel,0,0)
                else:
                    q = sculpt(p)
                    # Inverse-transpose the local differential: the original
                    # artist's smooth normals follow the curved replacement panels.
                    delta = np.eye(3)*.00005
                    jac = np.stack([(sculpt(p+d)-sculpt(p-d))/.0001 for d in delta],axis=2)
                    local_jac = np.linalg.inv(basis) @ jac @ basis
                    n = np.linalg.solve(local_jac.transpose(0,2,1),normals.astype(float)[:,:,None])[:,:,0]
                    normals[:] = n / np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-15)
                positions[:] = (q-origin) @ np.linalg.inv(basis).T
                for ind, values in ((pos,positions),(norm,normals)):
                    doc["accessors"][ind].update(min=values.min(axis=0).tolist(),max=values.max(axis=0).tolist())
                all_before.append(p)
                all_after.append(q)
                if name in ("BodyHeadlights","BodyRoofPanel","BodyHood","BodyRearwindow","BodyDoorRColor1"):
                    print(name,"displacement range (XYZ metres)",np.round((q-p).min(axis=0),3),np.round((q-p).max(axis=0),3))
        for child in node.get("children",[]):
            visit(child,world,wheel)

    for root in doc["scenes"][doc.get("scene",0)]["nodes"]:
        visit(root,np.eye(4))
    header = json.dumps(doc,ensure_ascii=False,separators=(",",":")).encode()
    header += b" "*(-len(header)%4)
    output = (struct.pack("<4sIII4s",b"glTF",2,28+len(header)+len(binary),len(header),b"JSON")
              +header+struct.pack("<I4s",len(binary),b"BIN\0")+binary)
    OUTPUT.parent.mkdir(parents=True,exist_ok=True)
    OUTPUT.write_bytes(output)
    print("Donor and GT dimensions XYZ (metres):",*[np.round(np.ptp(np.vstack(p),axis=0),3) for p in (all_before,all_after)])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(OUTPUT))
    print("Blender imported",len([o for o in bpy.context.scene.objects if o.type=="MESH"]),"mesh objects")


if __name__=="__main__":
    build()
