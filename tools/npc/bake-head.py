"""Fit the MakeHuman HM08 head rig and MPFB shape targets to a licensed scan.

Only baked deltas/UVs from the head, ambient visibility and fitted eye
surfaces are sent to the game. All distances here are millimetres. Identity
and expression remain independent. See THIRD_PARTY_LICENSES.md.
"""
import argparse
import gzip
import hashlib
import json
from pathlib import Path
import urllib.request

import fast_simplification
import numpy as np
from pygltflib import GLTF2
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, distance_transform_edt
from trimesh import Trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector


HERE = Path(__file__).resolve().parent
SOURCES = json.loads((HERE/'head-sources.json').read_text())
N = np.newaxis


def acquire(directory, download):
    result = {}
    for name, item in SOURCES.items():
        path = directory/item['file']
        digest = item['sha256']
        if not path.is_file() and download:
            path.parent.mkdir(exist_ok=True, parents=True)
            url = item['url']
            fallback = url.replace('raw.githubusercontent.com/makehumancommunity/mpfb2/master',
                                   'cdn.jsdelivr.net/gh/makehumancommunity/mpfb2@master')
            for link in [url, fallback]:
                try:
                    with urllib.request.urlopen(link, timeout=40) as data:
                        read = data.read()
                    if hashlib.sha256(read).hexdigest() == digest:
                        path.write_bytes(read)
                        break
                except OSError:
                    continue
        if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise SystemExit('Unavailable or different source: '+item['url'])
        result[name] = path
    return result


def load_scan(path):
    g = GLTF2().load_binary(str(path))
    data = g.binary_blob()

    def values(index):
        a = g.accessors[index]
        v = g.bufferViews[a.bufferView]
        assert not v.byteStride and not a.byteOffset
        return np.frombuffer(data, '<f4' if index else '<u2',
                             v.byteLength//(4 if index else 2), v.byteOffset).reshape(a.count, -1)

    triangles = values(0).reshape(-1, 3)
    pos = values(1).astype(float)
    tex = values(3).astype(float)
    # Remove the scan's pedestal, shoulders and the crown under the steel shell.
    mid = pos[triangles, 1].mean(axis=1)
    keep, rev = np.unique(triangles[(mid > -1.68) & (mid < 3.5)], return_inverse=True)
    indices = rev.reshape(-1, 3)
    x, y, z = pos[keep].T
    # Correct the scan's tilt, bring eyes to the ECHO rig's rest plane and
    # fit the neck circumference within the wool collar.
    x = x + .102 + .041*(y-1.72)
    z = (z-.032*x)*45.8 - 9.4
    y = (y-1.021-.019*x)*46.1
    x *= 46.9
    x *= 1 - .15*smooth(75., 122., -y)
    return np.column_stack((x, y, z)), tex[keep], indices


def load_hm08(path):
    points = []
    g = {}
    for line in path.read_text().splitlines():
        if line.startswith('v '):
            points.append(np.fromstring(line[2:], sep=' '))
        if line.startswith('g '):
            current = g.setdefault(line[2:], [])
        if line.startswith('f '):
            current.append([int(part.split('/')[0])-1 for part in line[2:].split()])
    v = np.array(points)
    faces = {k: np.array(values) for k, values in g.items()}
    return v, faces


def smooth(low, high, x):
    p = np.clip((x-low)/(high-low), 0., 1.)
    return p*p*(3-2*p)


def makehuman(source, pos):
    body, groups = load_hm08(source['hm08'])
    vertices = np.unique(groups['body'])
    skin = vertices[body[vertices, 1] > 5.65]
    # Fit against eye-joint midpoint, jaw hinge, nasal bridge and mouth.
    centre = np.mean(body[np.r_[groups['joint-l-eye'], groups['joint-r-eye']]], axis=(0, 1))
    scale = np.array([97., 91.8, 102.])
    anchor = np.array([0., 32., 65.8])
    fit = (body-centre)*scale + anchor
    # Include both forehead and lip tangents. Distribute the source deltas
    # spatially instead of assuming compatible vertex or triangle numbers.
    dist, index = cKDTree(fit[skin]).query(pos, k=12)
    w = np.exp(-(dist**2-dist[:, :1]**2)/86.)
    w /= w.sum(axis=1, keepdims=True)
    mapped = {}
    for name, path in source.items():
        if path.suffix != '.gz':
            continue
        delta = np.zeros_like(body)
        with gzip.open(path) as data:
            t = np.loadtxt(data)
        delta[t[:, 0].astype(int)] = t[:, 1:]*scale
        mapped[name] = np.sum(w[:, :, N]*delta[skin[index]], axis=1)
    assert len(mapped) == 28
    eye = groups['helper-l-eye']
    pick, rev = np.unique(eye, return_inverse=True)
    quads = rev.reshape(-1, 4)
    faces = np.vstack((quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]))
    sphere = fit[pick]-fit[pick].mean(axis=0)
    sphere /= np.max(abs(sphere), axis=0)
    return mapped, (sphere, faces)


def eyelids(closed, uv):
    # Split by the actual scan lid rims in UV space. Keep the inner corner
    # and the canthus sewn. The upper lid travels further than the lower.
    x, y, z = closed.T
    u, v = uv.T*np.array([[1024.], [-1024.]]) + [[0.], [1024.]]
    dx = abs(x)-28.7
    rim = (1.-smooth(5.7, 15.7, abs(dx)))*smooth(59., 70., z)
    domain = smooth(18., 23., y)*(1.-smooth(36., 44., y))*smooth(27., 46., abs(u-512.))
    upper = (1.-smooth(300., 304., v))*smooth(265., 293., v)
    lower = smooth(303., 308., v)*(1.-smooth(315., 334., v))
    aperture = rim * domain
    # Gently curved line at rest, softening into the top orbital crease.
    h = np.clip(dx/15, -1, 1)
    lift = (12.43-1.17*h*h+1.96*h)*upper
    drop = 2.31*lower
    movement = np.zeros_like(closed)
    movement[:, 1] = aperture*(lift-drop)
    movement[:, 2] = aperture*(1.28*upper+.24*lower)
    # Retain a continuous mesh along the two UV cuts.
    return movement


def sculpt(base, tex, mh):
    x, y, z = base.T
    u, v = tex.T*np.array([[1024.], [-1024.]]) + [[0.], [1024.]]
    front = smooth(8., 68., z)
    rim = smooth(13., 23., y)*(1.-smooth(36., 42., y))*smooth(6., 17., abs(x))
    orbital = front*rim*(1.-smooth(40., 53., abs(x)))
    def lock(delta):
        return delta*(1.-.97*orbital)[:, N]

    def pair(s):
        return mh['l-'+s]+mh['r-'+s]
    wide = mh['chin-width-incr']
    square = mh['head-square']
    narrow = mh['head-invertedtriangular']
    age = mh['head-age-incr']
    full = mh['head-fat-incr']
    # Personal features are independent of the pose controls and can mix.
    identities = {
        'jawline': lock(.55*wide+.43*square-.18*narrow+.17*mh['chin-cleft-incr']),
        'cheeks': lock(.5*pair('cheek-bones-incr')+.49*pair('cheek-volume-incr')+.51*full),
        'length': lock(.35*mh['chin-height-incr']+.51*mh['head-rectangular']+.22*narrow),
        'chin': lock(.59*mh['chin-prominent-incr']+.53*mh['chin-cleft-incr']-.11*wide),
        'nose': lock(.64*mh['nose-scale-depth-incr']+.61*mh['nose-scale-horiz-incr']+.53*mh['nose-flaring-incr']),
        'bridge': lock(.26*mh['nose-point-down']+.76*mh['nose-curve-convex']+.52*mh['nose-hump-incr']),
        'lips': lock(.88*mh['mouth-scale-horiz-incr']+.57*mh['mouth-lowerlip-height-incr']),
        'years': lock(.93*age+.77*pair('eye-bag-incr')+.26*mh['mouth-angles-down'])
    }
    # Shift the neutral towards a fictional average. None of the preset
    # soldiers is a one-to-one reproduction of a source subject.
    neutral = base+.24*identities['jawline']-.22*identities['length']+.26*identities['cheeks']
    neutral += .2*identities['nose']-.16*identities['bridge']+.11*identities['years']
    # The original was captured with the lids closed, one eye squeezed
    # tighter. Relax its crease and follow the canthi, without mirroring.
    crease = 1.-smooth(6., 28., abs(v-304.))
    neutral[:, 1] += orbital*crease*(.183*(abs(x)-29.)+np.where(x>0, 1.75, .16))
    aperture = eyelids(base, tex)
    opened = neutral+aperture
    mandible = (1.-smooth(-31., -16., y))*front
    inside = (1.-smooth(19., 33., abs(x)))*(1.-smooth(9., 25., abs(y+27.)))
    lower = smooth(477., 481., v)*(1.-smooth(522., 548., v))
    hinge = np.maximum(mandible*(1.-inside), inside*lower)*front
    breath = .52*mh['chin-jaw-drop-incr']
    breath[:, 1] -= 10.4*hinge
    breath[:, 2] -= 4.6*hinge
    brow = .45*mh['eyebrows-angle-down']+.28*mh['eyebrows-trans-down']
    tension = brow+.28*mh['mouth-angles-down']-.2*mh['mouth-scale-horiz-incr']-.16*aperture
    surprise = .82*mh['eyebrows-trans-up']+.094*aperture+.095*breath
    tired = .65*pair('eye-bag-incr')+.52*mh['mouth-angles-down']+.34*age-.22*aperture
    expressions = dict(blink=-aperture, talk=breath, alert=tension, surprise=surprise, fatigue=tired)
    return opened, identities, expressions


def visibility(pos, triangles):
    """Cosine-weighted hemispherical AO, constant sample directions per vertex."""
    mesh = Trimesh(pos, triangles, process=False)
    embree = RayMeshIntersector(mesh)
    normal = np.array(mesh.vertex_normals)
    cross = np.zeros_like(normal)
    cross[:, 1] = 1
    cross[np.abs(normal[:, 1]) > .85] = [0, 0, 1]
    x = np.cross(normal, cross)
    x /= np.maximum(1e-7, np.linalg.norm(x, axis=1, keepdims=True))
    z = np.cross(x, normal)
    start = pos+.133*normal
    clear = np.zeros(len(pos))
    samples = 112
    for k in range(samples):
        az = 2.39996323*k
        radius = np.sqrt((k+.5)/samples)
        direction = np.sqrt(1-radius**2)*normal + radius*(np.cos(az)*x+np.sin(az)*z)
        clear += embree.intersects_first(start, direction) < 0
    return np.sqrt(clear/samples)


def occlusion_map(uv, occlusion):
    # Bake a small real material map from the ray queries. Normalized
    # convolution fills sparse forehead samples, nearest dilation fills padding.
    size = 256
    x, y = (uv.T*(size-1)).round().astype(int)
    value, coverage = [np.zeros((size, size)) for _ in range(2)]
    np.add.at(value, (y, x), occlusion)
    np.add.at(coverage, (y, x), 1.)
    coverage = gaussian_filter(coverage, 1.19)
    value = gaussian_filter(value, 1.19)/np.maximum(coverage, 1e-9)
    y, x = distance_transform_edt(coverage < .0001, return_distances=False, return_indices=True)
    return np.rint(255*np.clip(value[y, x], 0., 1.)).astype('u1').tobytes()


def compact(pos, triangles, count):
    # Choose the best existing vertex for each simplifier result. Preserve
    # the precomputed UV islands and the complete per-vertex morph table.
    if count is None:
        return triangles, np.arange(len(pos))
    low, _, collapses = fast_simplification.simplify(pos.copy(), triangles.astype(np.int32),
                                                    target_count=count, return_collapses=True)
    low, ix, remap = fast_simplification.replay_simplification(
        pos.astype(np.float32), triangles.astype(np.int32), collapses)
    keep = np.flatnonzero(remap >= 0)
    error = np.linalg.norm(low[remap[keep]]-pos[keep], axis=1)
    representatives = np.zeros(len(low), int)
    indices = keep[np.argsort(error)[::-1]]
    representatives[remap[indices]] = indices
    return ix, representatives


def welded(xyz, *attributes):
    # Average seam vertices differing only in scan UV or normal. Otherwise
    # facial layers could split the mesh on the inside edge of the eyelids.
    _, ids, weights = np.unique(xyz.round(3), axis=0, return_inverse=True, return_counts=True)
    ids = ids.reshape(-1)
    for attr in attributes:
        attr[:] = np.stack([np.bincount(ids, column)/weights for column in attr.T], axis=1)[ids]


def encode(data):
    return np.clip(np.rint(data*10.), -127, 127).astype('i1').tobytes()


def main(folder, dest, fetch):
    sources = acquire(folder, fetch)
    base, tex, triangles = load_scan(sources['scan'])
    mh, (eye, iris) = makehuman(sources, base)
    pos, identities, expressions = sculpt(base, tex, mh)
    welded(base, pos, *identities.values(), *expressions.values())
    ao = visibility(pos, triangles)
    assert np.isfinite(pos).all()
    assert len(pos) < 65535
    layers = [*identities.values(), *expressions.values()]
    print('Morph peaks in mm', [round(float(abs(a).max()), 2) for a in layers])
    print('AO percentiles', np.percentile(ao, [5, 50, 95]).round(2))
    info = dict(schema=1, identity=list(identities), expression=list(expressions),
                levels=[], eye=dict(count=len(eye), indices=iris.size))
    buf = bytearray()
    for size in [None, 2900, 760]:
        faces, vertices = compact(pos, triangles, size)
        count, length = len(vertices), faces.size
        assert 0 <= faces.min() < faces.max() < count
        assert len(np.unique(vertices)) == count
        print('Head:', count, 'points,', length//3, 'triangles')
        row = dict(count=count, indices=length, offset=len(buf))
        info['levels'].append(row)
        buf.extend(faces.astype('<u2').tobytes())
        buf.extend(np.rint(pos[vertices]*100).astype('<i2').tobytes())
        buf.extend(np.rint(tex[vertices]*65535).astype('<u2').tobytes())
        buf.extend(np.rint(ao[vertices]*255).astype('u1').tobytes())
        for values in layers:
            buf.extend(encode(values[vertices]))
        buf += b'\0'*(-len(buf) % 4)
    info['eye']['offset'] = len(buf)
    buf.extend(iris.astype('<u2').tobytes())
    buf.extend(np.rint(eye*32767).astype('<i2').tobytes())
    info['ao'] = len(buf)
    buf.extend(occlusion_map(tex, ao))
    head = json.dumps(info, separators=(',', ':')).encode()
    head += b' '*(-len(head) % 4)
    dest.mkdir(parents=True, exist_ok=True)
    (dest/'head.bin').write_bytes(len(head).to_bytes(4, 'little')+head+buf)
    # Keep photo maps verbatim. Material interpretation happens on the GPU.
    (dest/'skin-specular.jpg').write_bytes(sources['spec'].read_bytes())


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('source', type=Path)
    cli.add_argument('--dest', type=Path, default=HERE.parents[1]/'dist/human')
    cli.add_argument('--fetch', action='store_true')
    options = cli.parse_args()
    main(options.source, options.dest, options.fetch)
