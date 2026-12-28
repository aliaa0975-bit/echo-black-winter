"""Retarget measured human motion onto ECHO's 0.365 + 0.407 m legs.

BVH axes in the CMU MotionBuilder conversion: +Y up, +Z forward at bind,
anatomical left +X. Use world joint trajectories, not Euler values copied
between dissimilar bones. No vendor rig, source mesh or first-frame T-pose
is needed by the browser. See THIRD_PARTY_LICENSES.md for use and credit.
"""
from pathlib import Path
import sys, re, math, hashlib
import numpy as np
from scipy.spatial.transform import Rotation
from scipy.ndimage import gaussian_filter1d as blur

HERE = Path(__file__).resolve().parent
PROJECT = HERE.parents[1]
REF = '09a07f54f3bbb58797325f009282d0b2048a2871'
PREFIX = 'https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/'
LEG = .365 + math.hypot(.407, .01)
SIDES = ['Right', 'Left']
N = np.newaxis


def read(path, *, skip_reference=True, joint_names=None):
    raw = path.read_bytes()
    text = raw.decode('ascii').replace('\r', '')
    header, data = text.split('MOTION')
    stack, names, parents, offsets, channels = [], [], {}, {}, {}
    name = None
    for ln in header.splitlines():
        fields = ln.strip().split()
        if not fields:
            continue
        a, *c = fields
        if a in ('ROOT', 'JOINT'):
            name = c[0]
            parents[name] = stack[-1] if stack else None
            names.append(name)
        elif a == 'End':
            name = None
        elif a == '{':
            stack.append(name)
        elif a == '}':
            stack.pop()
        elif a == 'OFFSET' and stack[-1]:
            offsets[stack[-1]] = np.array(c, float)
        elif a == 'CHANNELS':
            channels[stack[-1]] = c[1:]
    total = sum(map(len, channels.values()))
    count = int(re.search(r'Frames:\s*(\d+)', data)[1])
    ft = float(re.search(r'Frame Time:\s*([\d.]+)', data)[1])
    table = np.fromstring(re.split(r'Frame Time:\s*[\d.]+', data)[1], sep=' ')
    assert table.size == count * total and np.isfinite(table).all()
    table = table.reshape(count,total)[int(skip_reference):]
    rot, pos = {}, {}
    cursor = 0
    for node in names:
        group = channels[node]
        block = table[:, cursor:cursor+len(group)]
        cursor += len(group)
        angles = [i for i, k in enumerate(group) if k.endswith('rotation')]
        order = ''.join(group[i][0] for i in angles)
        local = Rotation.from_euler(order, block[:, angles], degrees=True)
        parent = parents[node]
        if not parent:
            assert group[:3] == ['Xposition','Yposition','Zposition']
            pos[node] = block[:, :3].copy()
            rot[node] = local
        else:
            pos[node] = pos[parent] + rot[parent].apply(offsets[node])
            rot[node] = rot[parent] * local
    if joint_names:
        for canonical, captured in joint_names.items():
            pos[canonical] = pos[captured]
            rot[canonical] = rot[captured]
        leg = joint_names.get('LeftLeg','LeftLeg')
        foot = joint_names.get('LeftFoot','LeftFoot')
    else:
        leg, foot = 'LeftLeg', 'LeftFoot'
    scale = LEG / (np.linalg.norm(offsets[leg]) + np.linalg.norm(offsets[foot]))
    for v in {id(value):value for value in pos.values()}.values():
        v *= scale
    assert np.isfinite(scale) and len(names) >= 20
    return pos, rot, ft, scale, hashlib.sha256(raw).hexdigest()


def yaw(v):
    return np.unwrap(np.arctan2(v[:, 0],v[:, 2]))


def local(v, theta):
    x, y, z = v.T
    c, s = np.cos(theta), np.sin(theta)
    return np.stack((x*c-z*s, y, x*s+z*c),axis=1)


def wrap(a):
    return np.arctan2(np.sin(a),np.cos(a))


def side_yaw(v):
    return np.unwrap(np.arctan2(-v[:, 2],v[:, 0]))


class Take:
    def __init__(self, folder, key, *, skip_reference=True, ear_axis=(1,0,0), joint_names=None):
        path = folder / (key + '.bvh')
        p, rot, dt, scale, digest = read(path,skip_reference=skip_reference,joint_names=joint_names)
        self.key, self.p, self.dt, self.scale, self.digest = key, p, dt, scale, digest
        self.fps = round(1/dt)
        self.frames = len(p['Hips'])
        self.t = np.arange(self.frames) * dt
        self.hip = (p['RightUpLeg'] + p['LeftUpLeg']) / 2
        self.feet = np.stack([p[side+'Foot'] for side in SIDES])
        self.toes = np.stack([p[side+'ToeBase'] for side in SIDES])
        self.knees = np.stack([p[side+'Leg'] for side in SIDES])
        self.shoulder = (p['RightArm'] + p['LeftArm']) / 2
        self.facing = side_yaw(p['LeftUpLeg']-p['RightUpLeg'])
        self.heading = blur(self.facing, .206/dt, mode='nearest')
        self.delta = local(np.gradient(blur(self.hip,.079/dt,axis=0),dt,axis=0),self.heading)
        self.speed = np.linalg.norm(self.delta[:,(0,2)],axis=1)
        self.pitch, self.roll, self.face = self.trunk()
        self.xyz = {}  # non-translation rotations kept for neck and shoulder cues
        for bone in ['Head','Neck','Spine1','RightArm','LeftArm','Hips']:
            self.xyz[bone] = rot[bone].apply([0,0,1])
        self.xyz['ears'] = rot['Head'].apply(ear_axis)
        self.contact = []
        for i in range(2):
            ankle = self.feet[i]
            toe = self.toes[i]
            centre = .58*ankle + .42*toe
            vel = np.linalg.norm(np.gradient(blur(centre,.013/dt,axis=0),dt,axis=0),axis=1)
            toe_h = toe[:,1] - np.percentile(toe[:,1], 5)
            level = centre[:,1] - np.percentile(centre[:,1], 5)
            active = (vel < np.clip(.26+.23*self.speed,.31,.93)) & (level < .046) & (toe_h < .039)
            # Treat the middle of the support interval as the contact anchor.
            starts = np.flatnonzero(np.diff(np.r_[0,active.astype(int)])==1)
            ends = np.flatnonzero(np.diff(np.r_[active.astype(int),0])==-1)
            self.contact.append([(int(a),int(b))for a,b in zip(starts,ends) if b-a >= .05/dt])

    def trunk(self):
        delta = local(self.shoulder-self.hip,self.heading)
        tilt = np.arctan2(delta[:,2],delta[:,1])
        sway = np.arctan2(-delta[:,0],np.hypot(delta[:,1],delta[:,2]))
        turn = side_yaw(self.p['LeftArm']-self.p['RightArm'])
        return tilt, sway, wrap(turn-self.heading)

    def summary(self):
        v = self.delta
        fast = np.flatnonzero(self.speed>np.percentile(self.speed,60))
        print('%6s %5d %5.2fs f%+.2f x%+.2f spin%4d hip%.2f..%.2f' %
              (self.key,self.frames,self.frames*self.dt,np.median(v[fast,2]),np.median(v[fast,0]),
               round(np.ptp(self.heading)*57.296),self.hip[:,1].min(),self.hip[:,1].max()),
              ' / '.join(','.join('%d-%d'%pair for pair in s[:5])for s in self.contact))


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    for key in sys.argv[2:] or sorted(p.stem for p in folder.glob('*.bvh')):
        Take(folder,key).summary()
