"""Compare two runs of ridge.py --cut and the normal forest encounter."""
import argparse
from pathlib import Path
import math
import statistics
import json


def load(folder,filename):
    return json.loads((folder/filename).read_text())


def peak_yaw(frames,key,hz):
    angles=[r['yaw'][key] for r in frames]
    speed=[math.remainder(b-a,2*math.pi)*hz for a,b in zip(angles,angles[1:])]
    return dict(speedRadPerSec=round(max(map(abs,speed)),3),
                accelerationRadPerSec2=round(max(abs(b-a)*hz for a,b in zip(speed,speed[1:])),3))


def analyze(ridge):
    data=load(ridge,'track.json')
    frames=data['frames']
    running=[r for r in frames if 2.55<=r['t']<4.35]
    phase=load(ridge,'summary.json')
    scores=[]
    for r in frames:
        q=r['transition']
        if q['index']>len(scores):
            scores.append(dict(t=round(r['t'],3),offsetSamples=round(48*q['offset']),
                               cost=round(q['score'],4),unshifted=round(q['reference'],4)))
    return dict(guard=data['id'],hz=data['hz'],peakSpeed=round(max(r['speed'] for r in frames),3),
                yaw={k:peak_yaw(frames,k,data['hz']) for k in ['pelvis','chest','head']},
                medianCarryDownDegrees=round(math.degrees(statistics.median(r['carry']['pitch'] for r in running)),2),
                excessWristReachMm=round(max(0,max(max(r['carry']['reach']) for r in running))*1000,2),
                runClips=phase['run']['clips'],searches=scores,
                phases={k:dict(hipSpanMm=v['hipSpan'],headSpanMm=v['headSpan'],maxFlightMs=v['unsupportedMs'],
                               minSupportGapMm=v['support']['low'],peakFlatSlipMmPerFrame=v['slide']['peak'])
                        for k,v in phase.items()})


def capture(folder):
    data=load(folder,'encounter.json')
    browser=load(folder,'browser.json')
    assert not browser['errors'] and data['gl']==0
    shots=data.pop('shots')
    assert shots and all(x[2] and x[3] for x in shots)
    data.update(shots=len(shots),firstShotSeconds=round(shots[0][1],3),
                shotsWithoutSight=0,engine=browser['browser'],renderer=browser['renderer'],
                viewport=[browser['width'],browser['height']],gpuTimer=browser['gpuTimer'],
                characterLoadMs=browser['characters'],heapAfterGC=browser['after']['usedSize'],
                draws=[v['render']['calls'] for v in browser['frames']])
    return data


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ['prior','post','second','oldEncounter','newEncounter','fire','output']:
        parser.add_argument(name,type=Path)
    args=parser.parse_args()
    x,y=(load(folder,'track.json') for folder in (args.prior,args.post))
    assert all(x[k]==y[k] for k in ('id','hz','x','z','side','range','pointCounts'))
    assert len(x['frames'])==len(y['frames'])
    distance=max(math.dist(a['p'],b['p']) for a,b in zip(x['frames'],y['frames']))
    assert distance<.001
    old,new=analyze(args.prior),analyze(args.post)
    assert new['yaw']['chest']['accelerationRadPerSec2']<old['yaw']['chest']['accelerationRadPerSec2']
    assert new['excessWristReachMm']<=old['excessWristReachMm']
    assert new['phases']['run']['peakFlatSlipMmPerFrame']<=old['phases']['run']['peakFlatSlipMmPerFrame']+.01
    result=dict(method='Fixed-step 60 Hz forest simulation. 0.36 s sliding height window. Frame deltas of world yaw. JS step time excludes drawing. No hardware FPS measurement.',
                ridge=dict(maxWorldPathDifferenceM=distance,V109=old,V110=new,otherGuard=analyze(args.second)),
                liveForest=dict(V109=capture(args.oldEncounter),V110=capture(args.newEncounter)),
                touch=load(args.fire,'guard-fire.json'))
    args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
