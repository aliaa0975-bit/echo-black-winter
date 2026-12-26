"""Bake local poses, distances and mid-support events from licensed human data.

Run with a directory containing the identified CMU/CGspeed BVH files.
The source frame indices below exclude Hahne's extra reference frame.
No motion library or original BVH is included in the executable.
"""
import argparse
import hashlib
import json
from pathlib import Path
import numpy as np
from capture import (HERE, PROJECT, REF, PREFIX, SIDES, N, Take,
                     blur, local, wrap, yaw)
import urllib.request

# For periodic cycles these are right/left/right mid-support frames in the
# recorded take. For transients keep original time, including the recovery.
CUTS = {
    'slow': ('07_04', 22,108,191),
    'walk': ('07_01', 31,97,155),
    'stride': ('08_01', 52,115,176),
    'hike': ('35_01', 116,185,249),
    'heavy': ('17_08', 238,351,451),
    'stalk': ('139_29', 484,570,683),
    'march': ('20_06', 4,76,181),
    'jog': ('02_03', 21,65,113),
    'lope': ('16_35', 61,110,155),
    'run': ('09_01', 49,93,137),
    'rush': ('139_10', 260,286,313),
    'back': ('141_31', 52,84,114),
    'shuffle': ('141_33', 200,243,277),
    'edge': ('139_14', 290,337,370),
    'favour': ('139_19', 182,216,259),
    'turn': ('16_17', 174,239,287),
    'climb': ('113_19', 101,168,228),
    'descend': ('113_19', 452,537,626),
    'crawl': ('111_03', 604,762,945),
    'stand': ('111_28', 232,620),
    'shift': ('139_02', 41,518),
    'rest': ('140_06', 359,850),
    'scan': ('139_01', 604,970),
    'launch': ('127_03', 129,275),
    'stop': ('16_33', 94,271),
    'brake': ('16_57', 16,207),
    'bank': ('127_05', 23,196),
    'duck': ('139_09', 181,521),
    'kneel': ('23_03', 17,229),
    'rise': ('23_03', 466,663),
    'sit': ('113_15', 27,342),
    'standUp': ('113_15', 520,809),
    'recover': ('139_16', 176,522),
    'stumble': ('104_13', 52,200),
    'catch': ('22_12', 2,123),
    'step': ('113_22', 178,432),
    'under': ('127_29', 32,164)
}
FIELDS = ['pelvisY','shiftX','pitch','twist','hipRoll','lean','spine','shoulderRoll',
          'chin','look','ear','shoulderY','balance','height','turn','speed']
for side in ['R','L']:
    FIELDS.extend(side+name for name in
                  ('x','y','z','angle','toe','knee','flare','support','reach','wristY','wristZ','elbow'))
SCALE = 8192
assert len(FIELDS) == 40


def signals(t):
    p = t.p
    facing = t.heading
    smooth = lambda x,duration: blur(x, duration/t.dt, axis=0,mode='nearest')
    shift = local(t.hip-smooth(t.hip,.26),facing)
    centre = local(t.shoulder-t.hip,facing)
    h = local(t.xyz['Head'],facing)
    normal = local(t.xyz['Hips'],facing)
    ear = local(t.xyz['ears'],facing)
    def bank(lo,hi):
        v=p[hi]-p[lo]
        return np.arctan2(v[:,1],np.hypot(v[:,0],v[:,2]))
    tilt = lambda h: -np.arctan2(h[:,1],np.hypot(h[:,0],h[:,2]))
    data = [shift[:,1],shift[:,0],tilt(normal),wrap(t.facing-facing),
            bank('RightUpLeg','LeftUpLeg'),t.pitch,t.face,bank('RightArm','LeftArm'),
            tilt(h),wrap(yaw(h)),np.arcsin(np.clip(ear[:,1],-1,1)),centre[:,1],centre[:,0],t.hip[:,1],
            np.gradient(facing,t.dt),t.speed]
    for i,side in enumerate(SIDES):
        ankle=t.feet[i]
        v=local(ankle-t.hip,facing)
        axis=local(t.toes[i]-ankle,facing)
        lower=p[side+'Leg']-ankle
        upper=p[side+'UpLeg']-p[side+'Leg']
        cosine=(lower*upper).sum(axis=1)/np.linalg.norm(lower,axis=1)/np.linalg.norm(upper,axis=1)
        knee=local(t.knees[i]-t.hip,facing)
        arm=local(p[side+'ForeArm']-p[side+'Arm'],facing)
        hand=local(p[side+'Hand']-t.shoulder,facing)
        speed=np.linalg.norm(np.gradient(smooth(.52*ankle+.48*t.toes[i],.013),t.dt,axis=0),axis=1)
        support=smooth(np.clip(1.06-speed*.92,0,1),.022)
        data.extend([*v.T,tilt(axis),wrap(yaw(axis)),np.arccos(np.clip(cosine,-1,1)),knee[:,0],support,
                     *hand.T,arm[:,2]])
    return smooth(np.stack(data,axis=1),.012)


def retarget(t,frames):
    loop=len(frames)==3
    start,end=frames[0],frames[-1]
    assert 0 <= start < end < t.frames
    duration = (end-start)*t.dt
    count = 48 if loop else min(152,max(30,round(duration*32)))
    u = np.linspace(0,1,count+1)
    idx = np.interp(u,[0,.5,1] if loop else [0,1],frames)
    data = signals(t)
    full = np.array([np.interp(idx,np.arange(len(values)),values) for values in data.T]).T
    # Preserve the measured movement relative to that actor's rest bias.
    # Hardware and props do not use the mocap skeleton's rest rotations.
    for col in [0,1,2,3,4,5,6,7,8,9,10,11,12]:
        full[:,col] -= np.mean(full[:,col]) if loop else np.median(full[:4,col])
    if loop:
        # The value and slope of a periodic sample must agree across the
        # seam. Fade the small end mismatch only over the outer 15 percent.
        seam=np.clip((np.abs(u-.5)-.35)/.15,0,1)
        seam=seam**2*(3-2*seam)
        full += (.5*np.sign(.5-u)*seam)[:,N]*(full[-1]-full[0])[N,:]
        full = blur(full[:-1],.82,axis=0,mode='wrap')
    path=np.r_[0,np.cumsum(np.linalg.norm(np.diff(t.hip[start:end+1,::2],axis=0),axis=1))]
    travel=np.interp(idx-start,np.arange(len(path)),path)
    if not loop:
        full = full[:-1]
    assert np.isfinite(full).all() and len(full)==count
    info=dict(source=t.key,frames=frames,loop=loop,duration=round(duration,5),
              count=count,metres=round(travel[-1],4),
              half=round(travel[len(travel)//2],4),rate=t.fps)
    return info,np.rint(np.clip(full,-3.999,3.999)*SCALE).astype('<i2').tobytes()


def bake(folder,out):
    parts=[]
    offsets=0
    records={}
    sources={}
    for name,(key,*frames) in CUTS.items():
        t=Take(folder,key)
        if key not in sources:
            sources[key]=t.digest
        info,samples=retarget(t,frames)
        parts.append(samples)
        records[name]={**info,'offset':offsets}
        offsets+=len(samples)//2
    body=b''.join(parts)
    head=json.dumps(dict(schema=1,scale=SCALE,fields=FIELDS,clips=records),
                    ensure_ascii=True,separators=(',',':')).encode()
    head+=b' '*(-len(head)%4)
    out.parent.mkdir(exist_ok=True,parents=True)
    out.write_bytes(len(head).to_bytes(4,'little')+head+body)
    print(f'{len(records)} clips, {len(sources)} original takes, {out.stat().st_size} bytes')
    return sources


def path_for(key):
    return f'data/{int(key.split("_")[0]):03}/{key}.bvh'


if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('folder',type=Path)
    cli.add_argument('--dest',type=Path,default=PROJECT/'dist/human/motion.bin')
    cli.add_argument('--fetch',action='store_true')
    cli.add_argument('--record',action='store_true')
    args=cli.parse_args()
    manifest=HERE/'cmu-sources.json'
    expected={} if args.record else json.loads(manifest.read_text())
    if args.fetch:
        args.folder.mkdir(exist_ok=True,parents=True)
        for key,digest in expected.items():
            path=args.folder/(key+'.bvh')
            if path.exists():
                assert hashlib.sha256(path.read_bytes()).hexdigest()==digest
                continue
            for revision in [REF,'master']:
                try:
                    with urllib.request.urlopen(PREFIX+revision+'/'+path_for(key),timeout=40) as stream:
                        raw=stream.read()
                    if hashlib.sha256(raw).hexdigest()==digest:
                        path.write_bytes(raw)
                        break
                except OSError:
                    continue
            else:
                raise SystemExit('CMU BVH unavailable or different: '+key)
    if not args.record:
        for key,digest in expected.items():
            if hashlib.sha256((args.folder/(key+'.bvh')).read_bytes()).hexdigest()!=digest:
                raise SystemExit('Unverified source: '+key)
    actual=bake(args.folder,args.dest)
    if args.record:
        manifest.write_text(json.dumps(actual,indent=2,sort_keys=True)+'\n')
    else:
        assert actual==expected
