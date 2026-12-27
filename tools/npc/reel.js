({mode,fps,period,side,distance,focus,centre=.936,eye=1.091})=>{
 const rotation=mode==='rotation',coverRun=mode==='coverRun',dt=1/(fps*period)
 const at=rotation?[c.position.x,c.position.z]:mode==='patrol'?[-41,678]:[-31,676]
 const asXYZ=p=>p.toArray().map(n=>+n.toFixed(3))
 if(!rotation){G.travel(...at);clock+=.6;G.patrolTick(dt)}
 const player=c.position.clone(),q=c.quaternion.clone(),fov=c.fov
 const get=id=>bots.find(b=>b.guardId==='well-'+id)
 if(!get(0)?.human||!get(1)?.human)throw Error('No forest patrol for camera verification')
 let x=0,z=0,y=0
 function restore(){
  c.position.copy(player);c.quaternion.copy(q)
  c.fov=fov;c.updateProjectionMatrix();c.updateMatrixWorld(true)
 }
 function point(eye,aim,lens){
  c.position.copy(eye)
  c.fov=lens;c.updateProjectionMatrix();c.lookAt(aim)
  c.updateMatrixWorld(true)
 }
 function lookPair(t){
  const a=get(0).position,b=get(1).position
  const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
  const radius=4.26+.55*Math.sin(t*.32)
  const view=-.13+.082*t
  point(new V(x+radius*Math.sin(view),1.19+.052*t,z+radius*Math.cos(view)),new V(x,.99,z),39)
 }
 function view(t,index,d,angle,lens,mid,up){
  const a=get(index),p=a.position
  const ease=coverRun?.495:rotation?.285:.115
  x+=(p.x-x)*ease;z+=(p.z-z)*ease;y+=(p.y-y)*ease
  point(new V(x+d*Math.sin(angle),y+up,z+d*Math.cos(angle)),new V(x,y+mid,z),lens)
 }
 let previous=-1
 window.fieldTake=(j,take)=>{
  restore()
  const a=get(0),b=get(1),t=j/fps
  if(!rotation&&!coverRun&&mode!=='patrol'&&mode!=='pair'){
   if(j===45)G.noise(a.position.clone().add(new V(.41,1.16,2.2)),'step',10.2)
   if(j===103)G.fired()
   if(j===212)blastReflex(a,a.position.clone().add(new V(-1.25,.73,.18)),1.47)
   if(j===262)wound(a,1,c.position,a.position.clone().add(new V(-.16,.37,0)),'leg',-1)
  }
  for(let i=0;i<period;i++){
   // The player makes one sound. The live patrol owns every decision.
   if(coverRun&&j*period+i===Math.round(1.65/dt))G.fired()
   if(!rotation)hp=100
   simulate(dt)
  }
  player.copy(c.position);q.copy(c.quaternion)
  let gun=mode==='rifle'
  const shot=rotation||coverRun?5:mode==='pair'?0:mode==='patrol'?1:j<82?0:j<179?1:j<252?2:j<298?3:4
  const id=rotation||coverRun?focus:shot===3?1:0,pose=get(id).position
  if(shot!==previous){
   x=pose.x;z=pose.z;y=pose.y;previous=shot
  }
  if(gun){
   const cp=get(0).position.clone().lerp(get(1).position,.5)
   cp.y+=1
   point(player,cp,56)
  }else if(shot===5)view(t,id,distance,side,42,centre,eye)
  else if(shot===0)lookPair(t)
  else if(shot===1)view(t,id,3.22,.54+.056*(t-4),42,.95,1.26)
  else if(shot===2)view(t,id,3.32,-.64+.039*(t-7),41,.97,1.14)
  else if(shot===3)view(t,id,3.39,.26+.086*(t-10),41,.91,1.02)
  else view(t,id,2.43,.41+.025*(t-12),42,1.18,1.4)
  const row={t,gun,shot,run,valid:true,eye:asXYZ(c.position),actors:[]}
  for(const a of [get(0),get(1)]){
   const h=a.human
   const head=a.head.getWorldPosition(new V())
   const seen=!G.world.occluded(c.position,head)
   if(!Number.isFinite(a.position.x+a.position.y+a.position.z+head.x+head.y+head.z+h.feet.speed))row.valid=false
   row.actors.push({id:a.guardId,xyz:asXYZ(a.position),head:asXYZ(head),angle:a.rotation.y,
    state:a.activityName,clip:h.clip,speed:h.feet.speed,visible:seen,aim:a.ready,reply:h.mind.reply?.kind,
    ...(coverRun?{jump:!!a.jump,hip:a.root.position.y,feet:a.legs.map(l=>({support:l.step.grip,knee:l.knee.rotation.x}))}:{})})
  }
  if(!take)restore()
  return row
 }
 return {mode,seedPosition:at,ids:bots.map(b=>b.guardId)}
}
