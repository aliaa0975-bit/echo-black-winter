"""Summarise matched V89/V90 samples. Input files stay outside the web build.
The side-view patrol comparison intentionally uses the same pre-trench map
for both builds. The pilot and final forest runs are documented separately.
"""
import argparse,itertools,json,statistics
from pathlib import Path
from run_metrics import read

cli=argparse.ArgumentParser(description=__doc__)
for key in ('before','after'):
    cli.add_argument('--'+key,required=True,type=Path,nargs=3,metavar=('STRIPS','ROLL','COVER'))
cli.add_argument('--out',required=True,type=Path)
args=cli.parse_args()
mean=statistics.fmean

def rounded(o):
    if isinstance(o,list):return [rounded(x) for x in o]
    if isinstance(o,dict):return {k:rounded(v) for k,v in o.items()}
    return round(o,5) if isinstance(o,float) else o

def stats(values):
    s=sorted(values)
    return dict(mean=mean(s),min=s[0],p95=s[int(.95*(len(s)-1))],max=s[-1])

def part(rows):
    data=dict(paths=len(rows),frames=sum(x['frames'] for x in rows))
    for k in ['air','clear5','stance']:
        data[k+'Ms']=stats(x[k]['mean'] for x in rows)
    for k in ['speed','steps','flaggedPercent','liftFloor','minimum','headSpan','hipSpan','headVelocity','hipVelocity',
              'headAcceleration','hipAcceleration','kneeVelocity','kneeResidual','kneeAcceleration','bootAcceleration']:
        data[k]=stats(x[k] for x in rows)
    return data

def tread(rows):
    out={'tests':len(rows),'speeds':sorted(set(x['speed'] for x in rows)),'rates':sorted(set(x['hz'] for x in rows))}
    for key in ['supportPath','sample','flat','heel','toe']:
        n=sum(x[key]['n'] for x in rows)
        out[key]={'n':n,'meanMm':sum(x[key]['mean']*x[key]['n'] for x in rows)/n,
                  'maxMm':max(x[key]['max'] for x in rows)}
    return out

def cover(rows):
    groups=[(k,len(list(g))) for k,g in itertools.groupby(rows,lambda r:not (r['LSupport'] or r['RSupport']))]
    gaps=[n*1000/60 for airborne,n in groups[1:-1] if airborne]
    def peak(key):
        return max(abs(b[key]-a[key])*60 for a,b in zip(rows,rows[1:]))
    def span(key):
        v=[r[key] for r in rows]
        return (max(v)-min(v))*1000
    return dict(samples=len(rows),speed=mean(r['speed'] for r in rows),airMs=stats(gaps),completeFlightIntervals=len(gaps),
                headSpan=span('head'),hipSpan=span('hip'),headVelocity=peak('head'),hipVelocity=peak('hip'),
                kneeVelocity=[peak(k+'Knee') for k in 'RL'],jumps=sum(r['jump'] for r in rows),
                clips=sorted(set(r['clip'] for r in rows)),states=sorted(set(r['activity'] for r in rows)))

def key(x):return (x['id'],x['hz'],x['speed'],x.get('side',''))
out={
 'experiment':'The two well sentries, fixed-speed strips and one independently acting patrol. Coordinates are measured on the body rig.',
 'units':{'hz':'simulation updates per second, independent of device output','speed':'m/s','steps':'steps per minute',
  'airMs':'mean of complete intervals with neither boot on support, in ms per trial',
  'clear5Ms':'same time measure with the closest skinned sole more than 5 mm above level ground',
  'liftFloor':'largest distance of the nearer boot above the ground in mm, per trial','minimum':'least gap in mm',
  'headSpan':'vertical range in mm','hipSpan':'vertical range in mm','kneeResidual':'angle RMS relative to retargeted capture in degrees',
  'kneeVelocity':'peak absolute degrees/s','headVelocity':'peak absolute m/s','hipVelocity':'peak absolute m/s',
  'kneeAcceleration':'RMS degrees/s²','headAcceleration':'RMS m/s²','hipAcceleration':'RMS m/s²','bootAcceleration':'longitudinal RMS m/s²',
  'flaggedPercent':'share of samples without support','supportPath':'cumulative nearest tread motion over one complete stance, mm',
  'sample':'horizontal motion of the same nearest tread vertex across adjacent supports, mm'},
 'strip':'5 s commanded gait, report 1.37 < t < 4.97. 7 speeds at or above 2.61 m/s for run, 3 blend speeds below. Each test contributes once.',
 'patrol':'Unchanged V89 forest, original well-1. Observe from -31,676. Fire cue at 1.65 s. Simulate at 60 Hz. Compare 4.25 <= t < 7.8 s, HP held for recording. No guard steering. See cover-run.py.',
 'limits':'Sampled rates, flat ground for strips, not proof of absence of visual slip on a device. The packaged forest has additional scenery and can produce different patrol decisions.'}
axes=[];tracks=[]
for name,(strip,roll,run) in [('V89',args.before),('V90',args.after)]:
    tests=read(strip)
    boots=json.loads(roll.read_bytes())
    trial=[r for r in json.loads(run.read_bytes())['well-1'] if 4.25<=r['t']<7.8]
    axes.append((sorted((x['id'],x['target'],x['hz']) for x in tests),sorted(map(key,boots))))
    tracks.append([(r['t'],r['rx'],r['rz']) for r in trial])
    assert len(tests)==100 and len(boots)==112 and len(trial)==213
    out[name]=dict(run=part([x for x in tests if x['target']>=2.61]),blend=part([x for x in tests if x['target']<2.61]),
        byRate={str(rate):part([x for x in tests if x['hz']==rate and x['target']>=2.61]) for rate in [20,30,60,100,120]},
        bySpeed={str(speed):part([x for x in tests if x['target']==speed]) for speed in sorted(set(x['target'] for x in tests))},
        walking=tread(boots),patrol=cover(trial))
    print(name,rounded(out[name]['patrol']),flush=True)
assert axes[0]==axes[1] and tracks[0]==tracks[1],'Mismatched recordings'
out['identicalPatrolXZ']=True
args.out.write_text(json.dumps(rounded(out),indent=2,ensure_ascii=False)+'\n')
