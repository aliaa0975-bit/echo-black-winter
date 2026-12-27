"""Analyse the actual boot hull and the controller independently.
Only complete interior intervals count for duration. No GPU rate inferred.
"""
import itertools,json,math,statistics as stat,sys
from pathlib import Path

def summarize(data):
    hz=data['hz']
    rows=[r for r in data['rows'] if 1.37<r['t']<4.97]
    assert len(rows)>64 and not any(r['jump'] for r in rows)
    def values(k):return [r[k] for r in rows]
    def span(k):return (max(values(k))-min(values(k)))*1000
    def diffs(v):return [(b-a)*hz for a,b in zip(v,v[1:])]
    def peak(k):return max(map(abs,diffs(values(k))))
    def rms(v):return math.sqrt(stat.fmean(x*x for x in v))
    def intervals(fn):
        groups=[(k,len(list(g))) for k,g in itertools.groupby(rows,fn)]
        complete=[1000*n/hz for k,n in groups[1:-1] if k]
        return dict(n=len(complete),mean=stat.fmean(complete) if complete else 0,max=max(complete,default=0))
    airborne=lambda r:not (r['RSupport'] or r['LSupport'])
    clear=lambda r:min(r['RGap'],r['LGap'])
    result=dict(id=data['id'],target=data['speed'],speed=stat.fmean(values('speed')),hz=hz,
      clips=sorted(set(values('clip'))),steps=60*stat.fmean(values('rate')),frames=len(rows),
      air=intervals(airborne),stance=intervals(lambda r:not airborne(r)),clear5=intervals(lambda r:clear(r)>5),
      flaggedPercent=100*stat.fmean(map(airborne,rows)),liftFloor=max(map(clear,rows)),minimum=min(map(clear,rows)),
      headSpan=span('head'),hipSpan=span('hip'),headVelocity=peak('head'),hipVelocity=peak('hip'),
      headAcceleration=rms(diffs(diffs(values('head')))),hipAcceleration=rms(diffs(diffs(values('hip')))),
      kneeVelocity=max(peak(leg+'Knee') for leg in 'RL'),ankleVelocity=max(peak(leg+'Ankle') for leg in 'RL'),
      kneeResidual=rms(r[j+'Knee']-r[j+'RefKnee'] for j in 'RL' for r in rows),
      kneeAcceleration=rms(x for j in 'RL' for x in diffs(diffs(values(j+'Knee')))),
      bootAcceleration=rms(x for j in 'RL' for x in diffs(diffs(values(j+'DZ')))),
      kneeMin=min(min(values(j+'Knee')) for j in 'RL'),kneeMax=max(max(values(j+'Knee')) for j in 'RL'))
    for key,contact in [('landing',1),('release',0)]:
        pairs=[(a,b,j) for j in 'RL' for a,b in zip(rows,rows[1:]) if b[j+'Support']==contact and a[j+'Support']!=contact]
        assert pairs
        result[key]=dict(knee=stat.fmean(b[j+'Knee'] for a,b,j in pairs),
            source=stat.fmean(b[j+'RefKnee'] for a,b,j in pairs),peak=max(abs(a[j+'Knee']-b[j+'Knee'])*hz for a,b,j in pairs),
            pitch=stat.fmean(b[j+'Pitch'] for a,b,j in pairs),
            position=stat.fmean(b[j+'Z'] for a,b,j in pairs),reference=stat.fmean(b[j+'RefZ'] for a,b,j in pairs))
    return result
def read(folder):
    return [summarize(json.loads(f.read_bytes())) for f in sorted(Path(folder).glob('well-*.json'))]
def display(d):
    print(d['id'][-1],d['target'],*(round(d[k]['mean']) for k in ('air','clear5')),
          *(round(d[k],1) for k in ('liftFloor','hipSpan','headSpan','headVelocity','headAcceleration','kneeResidual')),
          *(round(d[k]) for k in ('kneeVelocity','kneeAcceleration','bootAcceleration')),
          *(round(d[k]['knee']) for k in ('landing','release')))
if __name__=='__main__':
    for folder in sys.argv[1:]:
        print(Path(folder).name,'id speed air clear5 raised hip head headV headA kneeRms kneeV kneeA bootZ_A flexIn flexOut')
        for row in read(folder):display(row)
