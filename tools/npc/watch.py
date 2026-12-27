"""Observe a natural guard rotation with no ordered movement, aim or stimuli.
The ordinary starting position is far enough back for covert observation.
Use --observer X Z for an alternative player position in the original map.
"""
from field import game,options,HERE
cli=options()
cli.add_argument('--seconds',type=float,default=27)
cli.add_argument('--hz',type=float,default=60)
cli.add_argument('--observer',type=float,nargs=2)
args=cli.parse_args()
with game(args) as g:
    g.eval((HERE/'livefeet.js').read_text())
    g.eval('window.angles=('+ (HERE/'gait.js').read_text()+')()')
    data=g.eval("""({observer,hz,n})=>{
      if(observer){G.travel(...observer);clock+=.6;G.patrolTick(1/hz)}
      const result={observer:c.position.toArray(),clock,rows:{},changes:[]}
      const last={}
      for(let i=0;i<n&&run;i++){
        simulate(1/hz)
        for(const a of bots){
          if(!a.human)throw Error('Fallback '+a.guardId)
          const id=a.guardId,t=i/hz
          const r=angles.read(a,t)
          ;(result.rows[id]??=[]).push(r)
          window.verifySoles(a,t)
          if(last[id]!==r.mode){
            result.changes.push({t:r.t,id,new:r.mode,x:r.px,z:r.pz,dir:r.heading})
            last[id]=r.mode
          }
        }
      }
      return result
    }""",dict(observer=args.observer,hz=args.hz,n=round(args.seconds*args.hz)))
    data.update(soles=g.eval("window.liveSoleResults"),hz=args.hz)
    g.save('watch.json',data)
    for r in data['changes'][:35]:
        print(round(r['t'],2),r['id'],r['new'],round(r['x'],2),round(r['z'],2),round(r['dir'],2))
    for id,rows in data['rows'].items():
        m=data['soles'][id]
        print(id,len(rows),'measured stance pairs',m['pairs'],'moving',m['moving'],
              'max ankle mm',round(m['maxAnkle'],4),'peak speed',max(r['speed'] for r in rows))
        assert not m['invalid'] and m['maxAnkle']<1 and m['minClearance']>-.5 and m['maxClearance']<3
    assert len(data['rows'])>=2
