"""Paired well-0 walk, run, brake and rest on an unobstructed 10.9% ECHO slope.

Each frame uses the actual character, skinned geometry, terrain and collisions
inside the existing forest. This isolates locomotion from combat choices.
Figures in mm or ms. Sampling rate is a simulation input, never a device FPS.
"""
from field import game, options, HERE
import statistics
import math

def describe(v):
    if not v:
        return None
    assert all(math.isfinite(x) for x in v)
    return dict(n=len(v), mean=round(statistics.fmean(v), 3), low=round(min(v), 3),
                p95=round(sorted(v)[int(.95*(len(v)-1))], 3), peak=round(max(v), 3))

def summary(d):
    out={}
    for group,lo,hi in [('walk',.6,1.95),('accelerate',1.95,2.55),('run',2.55,4.35),('brake',4.35,5.2),('rest',5.2,6)]:
        frames=[f for f in d['frames'] if lo<=f['t']<hi]
        feet=[b for f in frames for b in f['feet']]
        def oscillation(part):
            y=[1000*f[part][1] for f in frames]
            n=int(.36*d['hz'])
            return round(max(max(y[i:i+n])-min(y[i:i+n]) for i in range(len(y))),3)
        def deltas(part):
            return describe([abs(f[part][1]-g[part][1])*1000 for f,g in zip(frames,frames[1:])])
        flight=[min(b['gap'] for b in f['feet']) for f in frames]
        chain=longest=0
        for gap in flight:
            chain = chain+1 if gap>8 else 0
            longest=max(longest,chain)
        out[group]=dict(clips=sorted(set(f['clip'] for f in frames)),
            unsupportedMs=round(1000*longest/d['hz'],2),inAirPct=round(100*sum(g>8 for g in flight)/len(flight),2),
            clearance=describe(flight),support=describe([f['gap'] for f in feet if not f['swing']]),
            swing=describe([f['gap'] for f in feet if f['swing']]),
            roll=describe([f['roll'] for f in feet if f['roll'] is not None]),
            slide=describe([f['slide'] for f in feet if f['slide'] is not None]),
            ankle=describe([f['ankle'] for f in feet if f['ankle'] is not None]),
            hipSpan=oscillation('root'),headSpan=oscillation('head'),hipDelta=deltas('root'),headDelta=deltas('head'))
    return out

if __name__=='__main__':
    cli=options()
    cli.add_argument('--hz',type=int,default=60)
    cli.add_argument('--views',nargs='+',default=['side','front'])
    cli.add_argument('--times',type=float,nargs='*',default=[1.05,1.28,2.15,2.6,2.73,2.87,3.02,4.6,5.5])
    cli.add_argument('--guard',default='well-0')
    cli.add_argument('--range',type=float,default=3.45)
    cli.add_argument('--backward',action='store_true',help='Walk backward, run backward, then settle')
    cli.add_argument('--reference-backward',action='store_true',
                     help='Use backward path and verify the original clip remains selected')
    cli.add_argument('--turn',action='store_true',help='Bend the running path and straighten before braking')
    cli.add_argument('--turn-right',action='store_true',help='Mirror the forward bend and test the other direction')
    cli.add_argument('--cut',action='store_true',help='Run lateral, diagonal and then cut to the other side')
    cli.add_argument('--pace',type=float,default=3.12,help='Requested running speed in metres per second')
    cli.add_argument('--start-running',action='store_true',help='Run directly from rest at the start of the measured acceleration')
    args=cli.parse_args()
    turn=-1 if args.turn_right else 1 if args.turn else 0
    if args.turn and args.turn_right:
        cli.error('Choose one running turn direction per run')
    if (turn or args.cut) and (args.backward or args.reference_backward) or turn and args.cut:
        cli.error('Choose a single running path')
    args.backward=args.backward or args.reference_backward
    with game(args) as g:
        cfg=dict(x=-52 if args.turn or args.cut else -48,z=699.5 if args.backward else 689.5,side=1,hz=args.hz,id=args.guard,
                 range=args.range,backward=args.backward,turn=turn,cut=args.cut,pace=args.pace,startRunning=args.start_running)
        print(g.eval((HERE/'track.js').read_text(),cfg),flush=True)
        for k in sorted(set(round(t*args.hz) for t in args.times)):
            for view in args.views:
                g.eval('([n,view])=>ridgeTick(n,view)',[k,view])
                d=g.shoot(f'{view}-{k:04d}')
                print(k,view,round(d['readback']),flush=True)
        g.eval('n=>ridgeTick(n,"side")',round(args.hz*6))
        data=g.eval('ridgeData()')
        g.save('track.json',data)
        stats=summary(data)
        g.save('summary.json',stats)
        for group,o in stats.items():
            print(group,[o[k] for k in ('hipSpan','headSpan','inAirPct','unsupportedMs','slide','roll')],flush=True)
        assert all(f['clear'] for f in data['frames'])
        assert data['frames'][-1]['standing']
        if args.backward:
            assert args.start_running or data['frames'][-1]['p'][2]<691.0
            chosen={f['clip'] for f in data['frames'] if f['speed']>2.54}
            captures={'backRun','backRunOpen'}
            assert ('back' in chosen and not captures & chosen) if args.reference_backward else captures & chosen
        elif args.cut:
            running=[f for f in data['frames'] if 2.5<=f['t']<=4.25]
            clips={f['clip'] for f in running}
            assert {'sideRunLeft','sideRunRight'} <= clips
            assert {'runAccad','runOpen','jogNeutral','jogLoaded'} & clips
            assert min(f['speed'] for f in running)>2
            assert data['frames'][-1]['p'][2]>data['z']+6
        elif turn:
            assert turn*(data['frames'][-1]['p'][0]-data['x'])>2
            assert all(f['speed']>2 for f in data['frames'] if 2.6<=f['t']<=4.2)
            assert data['frames'][-1]['p'][2]>data['z']+6
        else:
            assert args.start_running or data['frames'][-1]['p'][2]>698.0
        assert not g.errors,g.errors[:2]
