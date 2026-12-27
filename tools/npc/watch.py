"""Observe a natural guard rotation with no ordered movement, aim or stimuli.
The ordinary starting position is far enough back for covert observation.
Use --observer X Z for an alternative player position in the original map.
"""
import math
from pathlib import Path
from field import game,options,HERE
cli=options()
cli.add_argument('--seconds',type=float,default=27)
cli.add_argument('--hz',type=float,default=60)
cli.add_argument('--observer',type=float,nargs=2)
cli.add_argument('--roll',action='store_true',help='Track heel-to-toe contact on the actual boot hull in addition to flat supports.')
trace=cli.add_mutually_exclusive_group()
trace.add_argument('--stalls',action='store_true',help='Exercise mixed frame rates, a long pause and 100 deliberate zero intervals.')
trace.add_argument('--pts',type=Path,help='Replay intervals from the first CSV column of video presentation timestamps (seconds). No pixels are read.')
cli.add_argument('--lead',type=float,default=19.4,help='Initial seconds at --hz before a --pts replay, to reach the change of watch.')
args=cli.parse_args()
intervals=None
if args.stalls:
    # Construct presentation times, then subtract them as on the real input.
    pts=[0.]
    gaps={81:.5,96:.17,123:.12,200:.25}
    for i in range(300):
        pts.append(pts[-1]+gaps.get(i,1/(60,30,20,120)[i%4]))
        if i%3==1:pts.append(pts[-1])
elif args.pts:
    pts=[float(row.split(',')[0]) for row in args.pts.read_text().splitlines() if row.strip()]
if args.pts or args.stalls:
    assert len(pts)>1 and all(map(math.isfinite,pts))
    intervals=[b-a for a,b in zip(pts,pts[1:])]
    assert min(intervals)>=0 and max(intervals)>0 and args.lead>=0
assert args.hz>=20 and args.seconds>0
with game(args) as g:
    g.eval((HERE/'livefeet.js').read_text())
    g.eval('window.angles=('+ (HERE/'gait.js').read_text()+')()')
    if args.roll:g.eval('window.contactPatch=('+ (HERE/'roll.js').read_text()+')();true')
    data=g.eval("""({observer,hz,n,intervals,lead})=>{
      if(observer){G.travel(...observer);clock+=.6;G.patrolTick(1/hz)}
      const result={observer:c.position.toArray(),clock,rows:{},changes:[]}
      const last={}
      let origin=0
      if(intervals){
        for(;origin<lead&&run;origin++)simulate(1/hz)
        result.timing={warmup:origin/hz,inputFrames:intervals.length,
          min:intervals.reduce((a,b)=>Math.min(a,b)),max:intervals.reduce((a,b)=>Math.max(a,b)),elapsed:0,advanced:0,divided:0,steps:0,
          repeated:intervals.filter(d=>!d).length}
      }
      function step(dt,t){
        simulate(dt)
        for(const a of bots){
          if(!a.human)throw Error('Fallback '+a.guardId)
          const id=a.guardId
          const r=angles.read(a,t)
          if(!Number.isFinite(r.speed+r.head+r.hip+r.RKnee+r.LKnee+r.RAnkle+r.LAnkle))throw Error(id+' bad pose at '+t)
          ;(result.rows[id]??=[]).push(r)
          window.verifySoles(a,t)
          window.contactPatch?.sample(a,t)
          if(last[id]!==r.mode){
            result.changes.push({t:r.t,id,new:r.mode,x:r.px,z:r.pz,dir:r.heading})
            last[id]=r.mode
          }
        }
      }
      if(intervals){
        const d=result.timing
        // Match game.js frame(), including oversized RAF gaps and substeps.
        for(const gap of intervals){
          if(!run)throw Error('Stopped before timing trace ended')
          d.elapsed+=gap
          const dt=gap>.25?.033:gap,m=Math.max(1,Math.ceil(dt/.05))
          if(m>1)d.divided++
          for(let j=0;j<m&&run;j++){
            step(dt/m,d.advanced)
            d.steps++
            d.advanced+=dt/m
          }
        }
        if(!run)throw Error('Stopped inside timing trace')
      }else{
        for(let i=0;i<n&&run;i++)step(1/hz,i/hz)
      }
      return result
    }""",dict(observer=args.observer,hz=args.hz,n=round(args.seconds*args.hz),
              intervals=intervals,lead=round(args.lead*args.hz)))
    data.update(soles=g.eval("window.liveSoleResults"),hz=None if intervals else args.hz)
    if intervals:
        print('Presentation intervals only, not a device benchmark',data['timing'])
        if args.stalls:assert data['timing']['repeated']==100
        assert all(len(rows)==data['timing']['steps'] for rows in data['rows'].values())
    if args.roll:g.save('rolling.json',g.eval('window.contactPatch.measures'))
    g.save('watch.json',data)
    for r in data['changes'][:35]:
        print(round(r['t'],2),r['id'],r['new'],round(r['x'],2),round(r['z'],2),round(r['dir'],2))
    for id,rows in data['rows'].items():
        m=data['soles'][id]
        print(id,len(rows),'measured stance pairs',m['pairs'],'moving',m['moving'],
              'max ankle mm',round(m['maxAnkle'],4),'peak speed',max(r['speed'] for r in rows))
        assert not m['invalid'] and m['maxAnkle']<1 and m['minClearance']>-.5 and m['maxClearance']<3
    assert len(data['rows'])>=2
