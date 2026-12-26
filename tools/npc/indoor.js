// In-forest controlled routes with the original colliders, no navigation
// or floor stubs. The house, hinge and 18 real stair treads are from V87.
({id,dt})=>{
 const W=G.world,env=G.human.surroundings,err=[],check=(v,n)=>{if(!v&&!err.includes(n))err.push(n)}
 const n=t=>Math.round(t/dt)
 G.travel(-31,680);clock+=.5;G.patrolTick(dt)
 const a=bots.find(v=>v.guardId===id)
 if(!a?.human)throw Error('Sentry not found')
 G.travel(-72,670)
 const door=[...G.props.nearby.values()].find(e=>e.d.type==='door'&&e.d.x===-72&&!e.d.open)
 if(!door)throw Error('Original closed door missing')
 const stair=G.props.stairwells.find(e=>e.x===-72)
 if(!stair)throw Error('Original stairs missing')
 const h=a.human,e=h.environment,base=a.position,p=c.position
 const clips=new Set(),states=new Set(),event=[]
 let bad=0,least=5,peakSpeed=0,previous=0,view=0,grasp=2,previousState=null,openAt=-1,t0
 const v=new V(),handle=new V(),lastFeet=[]
 function place(x,z,yaw,y=0){
  base.set(x,y,z);base.y=G.floor(base)
  Object.assign(a,{vector:[0,0],face:null,takeKnee:false,visibleTarget:false,canEngage:false,alert:false,flinch:0,
    recoverAt:0,pressTo:0,turnRate:0,lookLead:0,torsoLead:0,advance:0,velocity:0,patrol:true,
    hop:null,seek:0,magTime:0,activityName:'patrol',stanceAt:0})
  a.rotation.y=yaw
  a.moveGoal=null
  G.human.resetMotion(a)
  previous=null
  t0=clock
 }
 function run(x,z,seconds,speed=1.21,stop=.112){
  let ok=false
  for(let k=0;k<n(seconds);k++){
   clock+=dt
   const d=Math.hypot(base.x-x,base.z-z)
   a.moveGoal=d>stop?[x,z,Math.min(speed,Math.max(.23,d*2.51))]:null
   a.activityName=a.moveGoal?'patrol':'watch'
   a.face=null;a.takeKnee=false
   env.decide(a,dt)
   a.vector=patrolVelocity(a)
   trackTarget(a,dt);walk(a,dt);G.afterGuard(a,dt)
   G.props.update(dt);a.updateMatrixWorld(true)
   if(e.reach>.94&&!door.target){
    handle.set(door.d.x+.383*door.d.w,door.d.y-.07,door.d.z+.10)
    grasp=Math.min(grasp,handle.distanceTo(a.hands[1].getWorldPosition(v)))
   }
   if(door.target&&openAt<0)openAt=clock-t0
   if(!W.clear(base.x,base.z,base.y,.288))bad++
   const y=a.head.getWorldPosition(v).y
   if(previous!=null)peakSpeed=Math.max(peakSpeed,Math.abs(previous-y)/dt)
   previous=y
   check(Number.isFinite(y+base.x+base.z+a.ready),'invalid rig')
   for(const l of a.legs){
    if(l.step.swing||Math.abs(l.step.tilt)>.02)continue
    const hull=h.soles[(l.j+1)/2]
    for(const q of hull){
     v.set(q[0]-.105*l.j,q[1]-.128,q[2]-.01).applyMatrix4(l.boot.matrixWorld)
     const level=G.floor({x:v.x,y:base.y,z:v.z})
     if(Math.abs(level-base.y)<.56)least=Math.min(least,v.y-level)
    }
   }
   clips.add(h.clip);states.add(a.activityName)
   if(previousState!==a.activityName){
    if(event.length<14)event.push([+(clock-t0).toFixed(2),a.activityName,+base.x.toFixed(2),+base.z.toFixed(2)])
    previousState=a.activityName
   }
   if(!a.moveGoal&&d<stop+.03&&h.feet.speed<.015&&h.feet.settled&&!e.door){ok=true;break}
  }
  return {ok,end:base.toArray(),gap:Math.hypot(base.x-x,base.z-z)}
 }
 const x=door.d.x,z=door.d.z
 p.set(x-2.07,1.58,z+2.43)
 place(x+.441,z+2.6,Math.PI)
 const through=run(x+.26,z-1.49,9.2)
 check(through.ok&&through.end[2]<z-.75,'Door traversal')
 check(door.u>.84&&openAt>.28,'Hinge did not open')
 check(grasp<.12,'Hand latch gap')
 const X=stair.x+stair.left+stair.width*.5,Y=stair.z+stair.bottom,Z=stair.z+stair.top
 p.set(stair.x+.81,1.5,stair.z)
 place(X,Y+.47,Math.PI)
 const up=run(X,Z-.12,12,.97)
 check(up.ok&&up.end[1]>3.12,'Stairs ascent')
 const down=run(X,Y+.48,13,.94)
 check(down.ok&&down.end[1]<.2,'Stairs descent')
 check(bad===0,'Body overlap')
 check(least>-.012,'Tread penetration')
 return {err,door:door.u,grasp,through,openAt,up,down,states:[...states],clips:[...clips],bad,
  least,peakSpeed,event,stairs:stair.count,id,dt}
}
