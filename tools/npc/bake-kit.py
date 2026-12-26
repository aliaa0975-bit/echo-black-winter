"""Bake only equipped parts of Britdawgmasterfunk's Military Character Kit.

Run after kit-import.py. Units in this file are millimetres. Origin of a
boot is the game ankle, of the helmet is the head joint, of a carrier
is the chest joint. Secondary load is placed by the runtime rig.
"""
import argparse
from pathlib import Path
import json

import fast_simplification
import numpy as np
from scipy.spatial import ConvexHull
from trimesh import Trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector

HERE = Path(__file__).resolve().parent
FIT = json.loads((HERE/'kit-fit.json').read_text())
N = np.newaxis


def material(name, surface):
    m = surface.lower().strip()
    if name.startswith('laces'):
        return 14
    if 'watch_face' in name or 'watch_screen' in name:
        return 17
    if 'mic.' in name or name.startswith(('556_mag_0','nightvisiontubes','radio','microd')):
        return 13
    if 'zip' in name or 'rivets' in name or 'butt' in name or 'lace_ring' in name:
        return 12
    if 'seam' in m:
        return 8
    if 'mattglove' in m or 'strapping black' in m:
        return 9
    if 'brownrubber' in m or 'rubber' in m:
        return 10
    if 'brown leather' in m:
        return 11
    if name.startswith('chinstrap'):
        return 5
    if 'plastic' in m:
        return 13 if 'dark' in m else 6 if m == 'plastictan' else 7
    if 'camohelmet' in m:
        return 1
    if 'camopouch' in m or 'armour' in m:
        return 2
    if 'velcro' in m or 'padding' in m:
        return 4
    if 'tapping' in m or 'trapping' in m:
        return 3
    if 'pocket' in m or 'cloth' in m or 'trouser' in m:
        return 15
    if m in ('ziptan', 'fabric_12h'):
        return 16
    return 0


def curvature(pos, triangles):
    # Include contact with neighbouring straps, buckles and pouches.
    mesh = Trimesh(pos, triangles, process=False)
    intersector = RayMeshIntersector(mesh)
    normal = np.array(mesh.vertex_normals)
    t = np.zeros_like(normal)
    t[:, 1] = 1
    t[np.abs(normal[:, 1]) > .84] = [0., 0., 1.]
    r = np.cross(normal, t)
    r /= np.maximum(1e-8, np.linalg.norm(r, axis=1, keepdims=True))
    s = np.cross(r, normal)
    start = pos+.22*normal
    light = np.zeros(len(pos))
    count = 32
    for j in range(count):
        az = j*2.39996323
        u = (j+.5)/count
        ray = normal*np.sqrt(1-u)+np.sqrt(u)*(r*np.cos(az)+s*np.sin(az))
        light += intersector.intersects_first(start, ray) < 0
    return np.sqrt(light/count)


def fitted(source, group):
    row = FIT[group]
    p, f, surfaces = [], [], []
    offset = 0
    for name in row['parts']:
        xyz = (source[name+'.p']-row['reference'])*row['scale']+row['offset']
        face = source[name+'.f']
        mat = source[name+'.m']
        # Split triangles before simplification by finish. This also keeps
        # narrow two-sided slings, stitches and buckles alive in the high LOD.
        for m in np.unique(mat):
            ids, tri = np.unique(face[mat == m], return_inverse=True)
            p.append(xyz[ids].copy())
            f.append(tri.reshape(-1, 3)+offset)
            surfaces.append((name, material(name, m)))
            offset += len(ids)
    pts = np.vstack(p)
    if group in ('boot', 'fieldboot'):
        # Correct the outward angle on the artist's display stand. The
        # opposite boot is reflected by the assembler, preserving toe bias.
        ang = .127 if group == 'boot' else .149
        pts[:, 0] += np.sin(ang)*pts[:, 2] - (2 if group == 'boot' else 9)
        pts[:, 1] -= pts[:, 1].min()+128.
    return pts, f, surfaces


def reduce(pos, faces, surfaces, budget):
    # Keep fine contact pieces, then allocate a sublinear budget so one
    # heavily subdivided shell cannot starve its fasteners or headset.
    weight = np.asarray([len(f)**.68 for f in faces])
    weight /= weight.sum()
    v, t, m, n = [], [], [], 0
    for i, f in enumerate(faces):
        idx, tri = np.unique(f, return_inverse=True)
        xyz = pos[idx]
        tri = tri.reshape(-1, 3).astype(np.int32)
        count = max(10, round(budget*weight[i]))
        if count < len(tri):
            xyz, tri = fast_simplification.simplify(xyz, tri, target_count=count, agg=6.8)
        if not len(tri):
            continue
        tri = tri.astype(int)
        a = xyz[tri]
        valid = np.linalg.norm(np.cross(a[:, 1]-a[:, 0], a[:, 2]-a[:, 0]),axis=1) > .003
        used, tri = np.unique(tri[valid], return_inverse=True)
        xyz = xyz[used]
        if not len(tri):
            continue
        v.append(xyz)
        t.append(tri.reshape(-1, 3)+n)
        m.append(np.full(len(xyz), surfaces[i][1], dtype='u1'))
        n += len(xyz)
    return np.vstack(v), np.vstack(t), np.concatenate(m)


def bake(src, dest):
    data = bytearray()
    table = {'schema': 1, 'sets': {}}
    for name, fit in FIT.items():
        vertices, faces, surface = fitted(src, name)
        levels = []
        for lod, ratio in enumerate([1., .34, .09]):
            points, tris, finish = reduce(vertices, faces, surface, fit['triangles']*ratio)
            if name in ['boot', 'fieldboot']:
                points[:, 1] -= points[:, 1].min()+128
            assert len(points)<65535 and np.max(np.abs(points))<650
            ao = curvature(points, tris)
            meta = dict(count=len(points), indices=tris.size, offset=len(data))
            data.extend(tris.astype('<u2').tobytes())
            data.extend(np.rint(points*50).astype('<i2').tobytes())
            data.extend(finish.tobytes())
            data.extend(np.rint(ao*255).astype('u1').tobytes())
            data += b'\0'*(-len(data) % 4)
            levels.append(meta)
            if name in ['boot', 'fieldboot']:
                # Exact extremal surface vertices, including the rounded toe
                # and heel for push-off. IK uses the same support envelope
                # as the high-detail visible model at every distance.
                if lod == 0:
                    hull = ConvexHull(points)
                    cloud = points[hull.vertices]
                    cloud = cloud[cloud[:, 1] < -60]
                    assert len(cloud) >= 12
                    table[name] = np.rint(cloud*100).astype(int).tolist()
        table['sets'][name] = levels
        print(name, sum(map(len, faces)), '→', *(x['indices']//3 for x in levels))
    buf = json.dumps(table, separators=(',', ':')).encode()
    buf += b' '*(-len(buf) % 4)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(len(buf).to_bytes(4, 'little') + buf + data)
    print('Bytes', dest.stat().st_size)


if __name__ == '__main__':
    opt = argparse.ArgumentParser()
    opt.add_argument('source', type=Path)
    opt.add_argument('--dest', type=Path, default=HERE.parents[1]/'dist/human/gear.bin')
    args = opt.parse_args()
    bake(np.load(args.source, allow_pickle=False), args.dest)
