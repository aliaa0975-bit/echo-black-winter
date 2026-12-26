"""Skinned garment, face, pack and weapon clearance in the actual forest.
The inspector requests poses from the existing guards and camera. It uses
a real prop only when the original map provides an appropriate sitting edge.
"""
from field import game,options,HERE
cli=options()
cli.add_argument('--ids',nargs='+',default=['well-0','well-1'])
cli.add_argument('--hz',type=int,default=30)
cli.add_argument('--step',type=float,default=.19)
cli.add_argument('--snap',action='store_true')
args=cli.parse_args()
with game(args) as g:
    scene=g.eval("""()=>{
      G.travel(-31,680);clock+=.6;G.patrolTick(.016)
      const W=G.world
      const seats=[]
      for(const b of solid){
        const v=b.position,size=b.scale
        if(!v||!size||b.dead||b.fragile||!b.coverKind||size.x<.57||size.z<.42)continue
        if(Math.abs(v.x+31)>58||Math.abs(v.z-680)>58)continue
        const x=v.x,z=v.z+size.z/2+.37
        const y=G.floor({x,y:v.y,z})
        const height=v.y+size.y*.5-y
        if(height>.355&&height<.515&&W.clear(x,z,y,.33)&&W.clear(x+1.79,z+.345,y,.134))seats.push({x,y,z,height,kind:b.coverKind})
      }
      window.positionPostureProbe=(id,seat)=>{
        const a=bots.find(b=>b.guardId===id)
        if(!a.human)throw Error('Missing actual guard '+id)
        const p=a.position
        p.set(-33.2,0,670.2)
        p.y=G.floor(p)
        a.motionFrame=null;a.rotation.y=0
        const e=a.human.environment
        e.seat=null;e.restAt=clock-1
        if(seat){
          p.set(seat.x,seat.y,seat.z)
          if(a.social)a.social.peer=null
          Object.assign(a,{alert:false,scanning:false,activityName:'watch',moveGoal:null,warm:0,investigate:0,magTime:0})
          G.human.surroundings.decide(a,1/30)
          if(!e.seat)throw Error('Prop not selected')
          window.ledges=e.seat
        }
        return [a.guardId,a.human.style,a.human.model,p.toArray(),W.clear(p.x,p.z,p.y,.36)]
      }
      seats.sort((a,b)=>Math.hypot(a.x+31,a.z-680)-Math.hypot(b.x+31,b.z-680))
      return {seats:seats.slice(0,4),guards:bots.map(a=>a.guardId)}
    }""")
    print(scene,flush=True)
    output=dict(scene=scene,checks=[],captures=[])
    code=(HERE/'postures.js').read_text().replace('const at=a.position',"if(seat)seat=window.ledges;const at=a.position")
    for index,ident in enumerate(args.ids):
        for pose in ['kneel','crawl']+(['sit'] if scene['seats'] else []):
            seat=scene['seats'][index%len(scene['seats'])] if pose=='sit' else None
            def run(seconds,snap=False):
                position=g.eval('p=>window.positionPostureProbe(...p)',[ident,seat])
                assert position[-1],position
                return g.eval(code,dict(id=ident,posture=pose,hz=args.hz,frames=round(seconds*args.hz),seat=seat,snap=snap,interval=args.step))
            d=run(5)
            output['checks'].append(d)
            print(ident,pose,d['minGap'],d['travel'],
                {k:min(r[k] for r in d['rows']) for k in ('body','face','pack','rifle')},flush=True)
            if args.snap:
                d=run(2.31,True)
                output['captures'].append(d)
                g.shoot(ident+'-'+pose)
                if pose=='crawl':
                    g.eval("""id=>{
                     const p=bots.find(b=>b.guardId===id).position
                     c.position.set(p.x-.83,p.y+.914,p.z+1.91);c.lookAt(p.x,p.y+.34,p.z+.21)
                     c.updateMatrixWorld(true)
                    }""",ident)
                    g.shoot(ident+'-low')
            g.save('postures.json',output)
    if scene['seats'] and len(args.ids)>1:
        unique=g.eval("""()=>{const choices=bots.map(a=>a.human.environment.seat?.object).filter(Boolean)
                              return choices.length===new Set(choices).size}""")
        assert unique,'Two guards occupied the same seat'
    for d in output['checks']:
        assert d['minGap']>-.0005,(d['id'],d['posture'],d['minGap'])
