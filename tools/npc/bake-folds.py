"""Bake ambient light into the two retargeted uniforms in body.bin.
Use after bake-uniforms.cjs. No model, material or ray tracer is downloaded.
"""
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from trimesh import Trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector

def visibility(v, faces):
    # Shared positions across texture seams use a common sampling hemisphere.
    points, back = np.unique(v, axis=0, return_inverse=True)
    clean = back[faces]
    mesh = Trimesh(points, clean, process=False)
    n = np.array(mesh.vertex_normals)
    y = np.zeros_like(n)
    y[:, 1] = 1
    y[np.abs(n[:, 1]) > .8] = (0, 0, 1)
    u = np.cross(y, n)
    u /= np.maximum(1e-8, np.linalg.norm(u, axis=1, keepdims=True))
    w = np.cross(u, n)
    origins = points+n*.0014
    count = np.zeros(len(points))
    scene = RayMeshIntersector(mesh)
    samples = 96
    for i in range(samples):
        phi = 2.399963229728653*i
        radius = np.sqrt((i+.5)/samples)
        ray = n*np.sqrt(1-radius**2) + (u*np.cos(phi)+w*np.sin(phi))*radius
        count += scene.intersects_first(origins, ray) < 0
    occ = np.sqrt(count/samples)
    # Keep some diffuse bounce in the enclosed seams under belts and pouches.
    amount = np.rint(255*np.clip(occ[back], 0, 1)).astype(np.uint8)
    print(len(v), len(points), 'shared vertices, ambient quartiles', np.percentile(amount,[5,25,50,75,95]))
    return amount.tobytes()

def main(src, dst):
    data = Path(src).read_bytes()
    start = 4+int.from_bytes(data[:4], 'little')
    doc = json.loads(data[4:start])
    parts = data[start:]
    assert len(doc['bodies'])==2
    for item in doc['bodies']:
        assert 'ao' not in item
        at = item['offset']
        tri = np.frombuffer(parts, '<u2', item['indices'], offset=at).reshape(-1,3)
        pos = np.frombuffer(parts, '<i2', 3*item['count'], offset=at+2*item['indices']).reshape(-1,3)
        item['ao'] = len(parts)
        parts += visibility(pos/16000.,tri)
    index = json.dumps(doc,separators=(',',':')).encode()
    index += b' ' * (-len(index)%4)
    out = len(index).to_bytes(4,'little')+index+parts
    print('body.bin',len(out),hashlib.sha256(out).hexdigest())
    Path(dst).write_bytes(out)

if __name__=='__main__':
    main(*sys.argv[1:])
