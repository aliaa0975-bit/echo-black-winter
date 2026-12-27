from field import game,options,HERE
cli=options()
cli.add_argument('--seconds',type=float,default=18)
cli.add_argument('--hz',type=int,default=60)
cli.add_argument('--at',type=float,nargs=2,default=[-31,676])
cli.add_argument('--alert',type=float,default=1.65)
args=cli.parse_args()
with game(args) as g:
 g.eval('window.tracker=('+ (HERE/'gait.js').read_text()+')()')
 d=g.eval("""({pos,hz,n,alert})=>{
   let out={}
   G.travel(...pos);clock+=.6;G.patrolTick(1/hz)
   for(let i=0;i<n;i++){
    if(i===alert)G.fired()
    hp=100;simulate(1/hz)
    for(const a of bots){
     if(!a.human)throw Error('fallback')
     const h=a.human, f=h.feet
     const v=tracker.read(a,i/hz)
     Object.assign(v,{jump:!!a.jump,step:f.step,side:f.side,dash:f.dash,back:f.back,track:f.track,
       pitch:a.root.rotation.x,yaw:a.root.rotation.y,activity:a.activityName,offset:a.ready,
       control:Math.hypot(a.velocity,a.advance),fore:f.forward,rx:a.position.x,rz:a.position.z})
     ;(out[a.guardId]??=[]).push(v)
    }
   }
   return out
 }""",dict(pos=args.at,hz=args.hz,n=round(args.seconds*args.hz),alert=round(args.alert*args.hz)))
 g.save('track.json',d)
 from itertools import groupby
 for k,rows in d.items():
    print(k,len(rows),round(max(v['speed'] for v in rows),2),sum(v['jump'] for v in rows))
    for go,group in groupby(rows,lambda v:v['speed']>2.22):
     if not go:continue
     f=list(group)
     if len(f)<args.hz*.24:continue
     mid=f[len(f)//2]
     print(k,f[0]['t'],f[-1]['t'],len(f),mid['activity'],mid['clip'],*(round(mid[v],2) for v in ['speed','side','fore','heading','rx','rz']))
