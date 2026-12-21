// Rolling, memory-only transform samples. Never run combat backwards, persist
// scene objects, or allocate a second WebGL context to inspect a photograph.
function fieldCapture(G){
 const cam=new T.PerspectiveCamera(60,1,.04,110),samples=[],controls=new Set()
 const aQ=new T.Quaternion(),bQ=new T.Quaternion(),delta=new V()
 let next=0,live=null,drag=null,age=0,paused=false,pan=0,tilt=0,fov=58,light=1
 const actors=()=>[...bots,...fallen,...G.extras()]
 const time=()=>samples.length>1?samples.at(-1).t-samples[0].t:0
 const L=(a,b)=>G.text(a,b)
 function reset(){samples.length=0;next=0}
 function record(type,id){
  if(!run||G.training.on||G.photograph)return
  const log=G.state.recording
  log.unshift({type,id,at:Math.floor(G.state.played),site:G.state.field.region})
  if(log.length>66)log.length=66
 }
 // Landed, settled bodies keep the same skeleton pose. Reuse their pose
 // across samples so a second near a cleared street costs only one copy.
 const still=new WeakMap()
 function scene(full=false){
  const transforms=new Map()
  const add=o=>{
   if(!o||transforms.has(o))return
   transforms.set(o,[o.position.x,o.position.y,o.position.z,o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w])
  }
  for(const a of actors()){
   add(a);add(a.rifle);add(a.head);add(a.root)
   if(!full&&a.landed&&!a.drop){
    let cached=still.get(a)
    if(!cached){
     cached=[]
     for(const bone of a.skin.skeleton.bones){add(bone);cached.push([bone,transforms.get(bone)])}
     still.set(a,cached)
    }else for(const [bone,v] of cached)if(!transforms.has(bone))transforms.set(bone,v)
   }else for(const bone of a.skin.skeleton.bones)add(bone)
  }
  for(const [kind] of G.horizon.things)add(G.horizon.get(kind))
  return {t:clock,transforms,pos:c.position.clone(),rot:c.quaternion.clone(),sun:sun.intensity,sky:skylight.intensity}
 }
 function tick(){
  if(G.training.on||clock<next)return
  next=clock+(G.low?.167:.1)
  samples.push(scene())
  while(samples.length>1&&samples[0].t<clock-12)samples.shift()
 }
 function poseAt(a,b,k){
  cam.position.lerpVectors(a.pos,b.pos,k)
  cam.quaternion.slerpQuaternions(a.rot,b.rot,k)
  for(const [o,original] of live.transforms){
   const x=a.transforms.get(o)||b.transforms.get(o)||original,y=b.transforms.get(o)||x
   o.position.set(x[0]+(y[0]-x[0])*k,x[1]+(y[1]-x[1])*k,x[2]+(y[2]-x[2])*k)
   o.quaternion.slerpQuaternions(aQ.fromArray(x,3),bQ.fromArray(y,3),k)
  }
 }
 function start(replay=false){
  if(!run||G.failure||live)return
  if(replay&&time()<.1){G.ui.alert(L('تحرّك في الميدان قبل الإعادة','Move in the field to record a replay'));return}
  live=scene(true);paused=false;age=0;fov=c.fov;pan=tilt=0;light=1;drag=null;controls.clear()
  cam.position.copy(live.pos);cam.quaternion.copy(live.rot)
  cam.rotation.order='YXZ'
  G.show('photo')
  record('photo')
  G.photograph=true;G.replaying=replay
  G.ui.photo(replay,time())
 }
 function stop(returnToMenu=true){
  if(!live)return
  poseAt(live,live,0)
  sun.intensity=live.sun;skylight.intensity=live.sky
  live=null;G.replaying=G.photograph=false;drag=null;controls.clear()
  G.land.visibility(c.position,true);animateActors()
  if(returnToMenu)G.back()
 }
 function key(e,up=false){
  if(e.code==='Escape'&&!up){stop();return}
  if(e.code==='Space'&&!up&&!e.repeat)paused=!paused
  if(up)controls.delete(e.code)
  else controls.add(e.code)
 }
 function toggle(){
  if(age>=time()){age=0;paused=false}else paused=!paused
 }
 function bind(panel){
  panel.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};panel.setPointerCapture(e.pointerId)}
  panel.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=(e.clientX-drag.x)*.004,dy=(e.clientY-drag.y)*.004
   if(G.replaying){pan-=dx;tilt=clamp(tilt-dy,-1.4,1.4)}
   else {cam.rotation.y-=dx;cam.rotation.x=clamp(cam.rotation.x-dy,-1.48,1.48)}
   drag.x=e.clientX;drag.y=e.clientY
  }
  panel.onpointerup=panel.onpointercancel=()=>{drag=null}
 }
 function frame(dt){
  if(!live)return
  if(G.replaying){
   if(!paused)age=Math.min(time(),age+dt)
   if(age===time())paused=true
   const t=age+samples[0].t
   let i=samples.findIndex(o=>o.t>=t)
   if(i===-1)i=samples.length-1
   const a=samples[Math.max(0,i-1)],b=samples[i]
   poseAt(a,b,clamp((t-a.t)/Math.max(.001,b.t-a.t),0,1))
   cam.rotation.y+=pan;cam.rotation.x+=tilt
   G.ui.scrub(age,paused)
  }else{
   const axis=(a,b)=>Number(controls.has(a))-Number(controls.has(b))
   const x=axis('KeyD','KeyA'),z=axis('KeyS','KeyW'),y=axis('KeyE','KeyQ')
   if(x||z||y)move(x*dt*3,y*dt*3,z*dt*3)
  }
  cam.aspect=c.aspect;cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  sun.intensity=live.sun*light;skylight.intensity=live.sky*light
  G.land.visibility(cam.position,false,cam)
  animateActors(cam);G.drawLook?.(0);r.render(s,cam);G.restoreLook?.()
 }
 function move(x,y,z){
  const v=cam.position.clone()
  cam.translateX(x);cam.translateZ(z);cam.position.y+=y
  delta.subVectors(cam.position,live.pos)
  if(delta.lengthSq()>49||cam.position.y<G.floor(cam.position)+.23||!G.line(v,cam.position,false,.03))cam.position.copy(v)
 }
 function save(){
  frame(0)
  r.domElement.toBlob(blob=>{
   if(blob)G.download(blob,'ECHO-'+G.state.field.region+'-'+Date.now()+'.jpg')
  },'image/jpeg',.94)
 }
 G.capture={reset,tick,record,start,stop,frame,key,bind,toggle,move,save,
  set zoom(v){fov=clamp(v,25,97)},set light(v){light=clamp(v,.33,2.8)},
  set seek(v){age=clamp(v,0,time());paused=true},get length(){return time()}}
}
