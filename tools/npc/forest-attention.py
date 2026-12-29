"""Replay a delayed noise in the V87 forest and measure the two original guards."""
from field import game, options

LISTEN = """kind=>{
 G.travel(-31,680)
 G.patrolTick(.016);clock+=.5;G.patrolTick(.016)
 const guards=['well-0','well-1'].map(id=>bots.find(b=>b.guardId===id))
 const dt=1/60, start=clock
 // Keep the observer out of sight. The real hearing, LOS, turn, rig and
 // collision code run throughout. The sound is independent of the observer.
 c.position.set(-31,G.floor({x:-31,z:637})+1.62,637)
 const src=guards[0].position.clone().add(new V(5,1.4,2))
 const records=guards.map((a,i)=>{
  Object.assign(a,{visibleTarget:false,scanning:false,alert:false,lastSight:-20,
   lastReport:-20,listenAt:-10,turnRate:0,lookLead:0,torsoLead:0,ready:0,
   flinch:0,investigate:0,restAt:0,canEngage:false,inbox:null})
  a.rotation.y=Math.atan2(src.x-a.position.x,src.z-a.position.z)+(i?1.6:-1.6)
  G.human.resetMotion(a)
  return {guard:a.guardId,initial:a.rotation.y,visible:0,peakBrace:0,peakNeck:0,peakShoulder:0,
   drift:0,final:0,events:[],fired:0}
 })
 G.noise(src,kind,45)
 guards.forEach((a,i)=>{
  const q=a.inbox
  if(!q)throw Error('no '+kind+' received by '+a.guardId)
  Object.assign(records[i],{estimate:[q.x,q.z],scheduled:q.at-start})
 })
 src.x+=20
 for(let frame=1;frame<=135;frame++){
  clock+=dt
  if(frame===34)c.position.x+=9
  guards.forEach((a,i)=>{if(a.lastReport<start)records[i].beforeTurn=a.rotation.y})
  updateBots(dt)
  guards.forEach((a,i)=>{
   const h=a.human,row=records[i]
   if(a.visibleTarget)row.visible++
   if(a.flash.visible||a.canEngage)row.fired++
   if(a.lastReport<start)return
   row.received??=clock-start
   if(h.cueAt>=start){
    row.drift=Math.max(row.drift,Math.hypot(h.cueX-row.estimate[0],h.cueZ-row.estimate[1]))
   }
   const eyes=h.eyeCue||0,neck=h.orient||0,shoulders=h.cueShoulder||0
   for(const [k,v] of [['eyes',eyes],['neck',neck],['shoulders',shoulders],['hips',a.rotation.y-row.beforeTurn]]){
    if(Math.abs(v)>.002&&row[k]==null)row[k]=frame
   }
   row.peakBrace=Math.max(row.peakBrace,h.startleWeight||0)
   row.peakNeck=Math.max(row.peakNeck,Math.abs(neck))
   row.peakShoulder=Math.max(row.peakShoulder,Math.abs(shoulders))
   if(row.events.at(-1)!==a.activityName)row.events.push(a.activityName)
   row.final=Math.abs(eyes)+Math.abs(neck)+Math.abs(shoulders)
  })
 }
 // A lost target during a recovery can leave the facing request empty.
 // Test that case independently of the scripted stimulus.
 const a=guards[0]
 Object.assign(a,{face:null,visibleTarget:false,turnRate:0})
 a.rotation.y=0
 for(let i=0;i<25;i++)trackTarget(a,dt)
 const blindTurn=a.rotation.y
 // Face an unoccupied point behind a real forest obstruction. Force
 // repeated perception scans, without changing LOS or concealment tests.
 const eye=a.position.clone().add(new V(0,1.55,0))
 let behind=null
 for(let d=5;d<20&&!behind;d+=.75){
  for(let i=0;i<48;i++){
   const yaw=i*Math.PI/24,x=eye.x+Math.sin(yaw)*d,z=eye.z+Math.cos(yaw)*d
   const y=G.floor({x,y:0,z})
   const point=new V(x,y+1.62,z)
   if(G.world.clear(x,z,y,.32)&&G.world.occluded(eye,point)){
    behind={yaw,d,x,y,z,seen:0,shots:0}
    c.position.copy(point);break
   }
  }
 }
 if(behind){
  a.rotation.y=behind.yaw
  Object.assign(a,{duck:0,certainty:0,torsoLead:0,lookLead:0,lastSight:-20})
  for(let i=0;i<30;i++){
   clock+=.12;a.scanAt=0;G.patrol(a,.12)
   if(a.visibleTarget||a.scanning)behind.seen++
   if(a.canEngage)behind.shots++
  }
 }
 return {kind,records,blindTurn,behind,gl:r.getContext().getError()}
}"""

WITNESS = """()=>{
 const [a,b]=['well-0','well-1'].map(id=>bots.find(v=>v.guardId===id))
 a.position.set(-48,0,689.5);b.position.set(-48,0,693.5)
 for(const guard of [a,b])guard.position.y=G.floor(guard.position)
 const view=new V()
 function face(direction){
  a.head.getWorldDirection(view)
  a.rotation.y+=direction-Math.atan2(view.x,view.z)
  a.updateMatrixWorld(true);b.updateMatrixWorld(true)
 }
 const memory=a.memory.clone()
 face(Math.PI)
 seeBuddyFall(b)
 const rear=b.witness===a
 b.witness=null
 face(0)
 const previous=a.human.stress
 seeBuddyFall(b)
 const front=b.witness===a
 const glance=a.glance?.clone()
 b.position.x-=4
 return {rear,front,stress:a.human.stress-previous,glanceDelay:a.glanceAt-clock,
  memory:a.memory.distanceTo(memory),drift:glance?.distanceTo(a.glance)}
}"""

if __name__ == '__main__':
    cli=options()
    cli.add_argument('--baseline',action='store_true')
    cli.add_argument('--kind',choices=['step','shot','alarm'],default='shot')
    args=cli.parse_args()
    with game(args) as g:
        result=g.eval(LISTEN,args.kind)
        result['witness']=g.eval(WITNESS)
        print(result,flush=True)
        g.save('listening.json',result)
        if not args.baseline:
            assert result['blindTurn']==0 and result['gl']==0 and not g.errors
            assert result['behind'] and result['behind']['seen']==result['behind']['shots']==0
            w=result['witness']
            assert not w['rear'] and w['front'] and w['stress']>0 and w['glanceDelay']>0
            assert w['drift']==w['memory']==0
            for r in result['records']:
                assert r['received']>=r['scheduled'] and r['visible']==r['fired']==r['drift']==0
                assert r['eyes']<r['neck']<r['hips'] and r['shoulders']>=r['neck']
                assert r['peakNeck']>.1 and r['peakBrace']>.06 and r['final']<.001
