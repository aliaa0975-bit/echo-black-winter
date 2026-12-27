"""Compare paired walk captures. Only read samples from the game / its own
rig. Knee residual is relative to each rig's sampled pose at that instant,
not a score for animation quality. Walking speed arguments are m/s.
"""
import argparse,json,statistics as s,math
from pathlib import Path
def rms(v):
    return math.sqrt(s.mean(x*x for x in v))
def metrics(rows,hz):
    def values(k):return [r[k] for r in rows]
    def span(k):
        v=values(k)
        return max(v)-min(v)
    def diff(k):return [abs(b[k]-a[k])*hz for a,b in zip(rows,rows[1:])]
    def audit_foot(leg):
        ang=diff(leg+'Knee')
        def drift(a,b):return math.hypot(b[leg+'DX']-a[leg+'DX'],b[leg+'DZ']-a[leg+'DZ'])*1000
        planted=[drift(a,b) for a,b in zip(rows,rows[1:]) if a[leg+'Flat'] and b[leg+'Flat']]
        return dict(plantPairs=len(planted),maxAnkleMm=max(planted,default=None),
             kneeDeg=max(values(leg+'Knee')),sourceKneeDeg=max(values(leg+'RefKnee')),
             rmsKneeErrorDeg=rms(r[leg+'Knee']-r[leg+'RefKnee'] for r in rows),
             peakKneeDegSec=max(ang),p95KneeDegSec=s.quantiles(ang,n=100,method='inclusive')[94],
             peakCommandedLiftMm=1000*max(values(leg+'Sole')),
             ankleTravelMm=1000*span(leg+'Ankle'),strideRangeMm=1000*span(leg+'Z'))
    assert (rows[-1]['t']-rows[0]['t'])*hz>len(rows)-1.01
    return dict(samples=len(rows),start=rows[0]['t'],end=rows[-1]['t'],hz=hz,clips=sorted(set(values('clip'))),
        meanSpeed=s.mean(values('speed')),speedSD=s.pstdev(values('speed')),
        meanStepRate=s.mean(values('rate')),hipRangeMm=1000*span('hip'),headRangeMm=1000*span('head'),
        peakHeadVelocity=max(diff('head')),lateralTransferMm=1000*span('sway'),
        shoulderRangeDeg=span('chestYaw'),lowCarryRangeDeg=span('carryPitch'),
        right=audit_foot('R'),left=audit_foot('L'))
def strip(folder):
    results={}
    for file in sorted(folder.glob('*.json')):
        d=json.loads(file.read_bytes())
        if not d.get('id') or not d.get('rows') or d['speed']>1.7: continue
        rows=[r for r in d['rows'] if 1.37<r['t']<4.97]
        results[file.stem]=metrics(rows,d['hz'])
    return results
def patrol(source):
    data=json.loads(source.read_bytes())
    events=[r for r in data['changes'] if r['id']=='well-0' and r['new']=='patrol']
    start=next(r['t'] for r in events if 17<r['t']<23)
    rows=[r for r in data['rows']['well-0'] if start+1.1<=r['t']<start+7.05]
    assert all(r['mode']=='patrol' and r['forward']>.91 for r in rows)
    return dict(observation=data['observer'],start=start,forward=metrics(rows,data['hz']),
        changes=data['changes'],soles=data['soles'])
def clean(v):
    if isinstance(v,float):return round(v,4)
    if isinstance(v,dict):return {k:clean(x) for k,x in v.items()}
    if isinstance(v,list):return [clean(x)for x in v]
    return v
if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    for key in ['before','after','watch-before','watch-after','out']:
        cli.add_argument('--'+key,type=Path,required=True)
    a=cli.parse_args()
    before,after=strip(a.before),strip(a.after)
    paths=sorted(before.keys()&after.keys())
    assert len(paths)>=12
    report=dict(notes=[
      'Controlled level walking, both well identities, same requested speeds. Filter excludes launch and stop.',
      'DX and DZ in this portable probe are rounded to 10 micrometres. For submillimetre contacts see the independent full-precision skinned boot probes.',
      'Live well-0 forward travel is measured from 1.1 to 7.05 seconds after the observed change of watch. No remote steering or target pose.',
      'Peak commanded lift is the free sole rise requested by the solver. Final clearance is checked independently in the release contact tests.',
      'The source knee curve reflects the selected blend for each revision, which can change. Compare actual video as well as timing.'],
      controlled={k:dict(V88=before[k],V89=after[k]) for k in paths},
      live=dict(V88=patrol(a.watch_before),V89=patrol(a.watch_after)))
    a.out.write_text(json.dumps(clean(report),indent=2,ensure_ascii=False,allow_nan=False)+'\n')
    print('Controlled pairs',len(paths))
    for label,d in report['live'].items():
        for foot in ['right','left']:
            f=clean(d['forward'][foot])
            print(label,foot,'peak lift',f['peakCommandedLiftMm'],'knee',f['kneeDeg'],'RMS',f['rmsKneeErrorDeg'],'peak deg/s',f['peakKneeDegSec'])
