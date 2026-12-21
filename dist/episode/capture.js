// Frame memory belongs to this tab. Saves contain event labels and world
// positions only, never live nodes, player images or video. The scrubber
// uses a second camera, interpolated poses and a frozen environment.
function havenCapture(G){
 const R=HavenRules,A=ColdAtlas
 const frames=[],keys=new Set(),objects=new WeakMap()
 const lens=new T.PerspectiveCamera(56,c.aspect,.07,180)
 const euler=new T.Euler(0,0,0,'YXZ'),rot=new T.Quaternion(),v=new V()
 const offset=new V(),origin=new V()
 const controls={fov:56,light:1,tilt:0,horizontal:0,vertical:0,speed:1,position:0}
 const getActors=()=>[...new Set([...bots,...fallen,...G.extras()])]
 let sample=0,snapshot=null,reading=null,focusId=0,hold=false,span=0,age=0,dirty=false,previousPage=null
 let scratch=[],extras=[],activeSet=null,latest=-1,original=null
 const names={
  wounded:['إصابة مورغان','Morgan wounded'],fire:['إطلاق','Shot'],contact:['اشتباك','Contact'],objective:['هدف','Objective'],
  sentry:['الحارس','Sentry'],hit:['إصابة','Hit'],picture:['صورة ميدانية','Field photograph']
 }
 function record(type,id=''){
  if(!G.active||G.photograph||G.film?.active||G.training?.on)return
  const st=G.state,pt=c.position
  let last=st.recording.at(-1)
  if(last&&type===last.type&&clock-latest<.96&&type!=='objective')return
  latest=clock
  let row={type,id,at:Math.floor(R.active(st)),lane:st.lane,x:+pt.x.toFixed(1),z:+pt.z.toFixed(1)}
  st.recording.push(row)
  if(st.recording.length>52)st.recording.shift()
  if(type==='objective'||type==='picture'){
   st.replays.push({...row})
   if(st.replays.length>72)st.replays.shift()
  }
 }
 function actorBones(a){
  if(!objects.has(a))objects.set(a,[a,...a.skin.skeleton.bones,a.rifle,a.actionHandle,a.boxMag])
  return objects.get(a)
 }
 function dataFor(a,exact){
  let nodes=actorBones(a),data=exact?new Float64Array(nodes.length*10):new Float32Array(nodes.length*10)
  for(let i=0;i<nodes.length;i++){
   const o=nodes[i],at=i*10
   o.position.toArray(data,at);o.quaternion.toArray(data,at+3);o.scale.toArray(data,at+7)
  }
  return {a,data,flash:a.flash.visible,collected:a.collected,unarmed:a.unarmed,visible:a.visible}
 }
 function storeFrame(exact=false){
  const list=new Map()
  for(let a of getActors()){
   if(!a.skin||!exact&&a.position.distanceToSquared(c.position)>44*44)continue
   list.set(a,dataFor(a,exact))
  }
  return {at:clock,eye:c.position.clone(),quaternion:c.quaternion.clone(),fov:c.fov,list}
 }
 function setPose(row,next,t){
  const {data:q,a}=row,nodes=actorBones(a),b=next?.data
  for(let i=0;i<nodes.length;i++){
   const o=nodes[i],at=i*10
   o.position.fromArray(q,at);o.quaternion.fromArray(q,at+3);o.scale.fromArray(q,at+7)
   if(b&&t>0){
    o.position.lerp(v.fromArray(b,at),t)
    o.quaternion.slerp(rot.fromArray(b,at+3),t)
    o.scale.lerp(v.fromArray(b,at+7),t)
   }
  }
  a.flash.visible=row.flash;a.collected=row.collected;a.unarmed=row.unarmed;a.visible=row.visible
  a.updateMatrixWorld(true)
 }
 function tick(dt){
  if(clock<sample&&sample-clock<.35)return
  sample=clock+(G.low?.147:.106)
  frames.push(storeFrame())
  while(frames.length>126||frames[0]?.at<clock-12.13)frames.shift()
 }
 function clearExtras(){
  for(let m of extras){s.remove(m);m.skin.skeleton.dispose()}
  extras=[];activeSet=null
 }
 function resetView(){
  controls.horizontal=controls.vertical=controls.tilt=0
  controls.light=1;controls.fov=G.fieldOfView(c.aspect)
  offset.set(0,0,0);keys.clear()
  dirty=true
 }
 function stop(){
  if(!G.photograph&&!snapshot)return
  G.photograph=false;G.replaying=false;activeSet=null
  clearExtras()
  if(snapshot){
   c.position.copy(snapshot.eye);c.quaternion.copy(snapshot.quaternion);c.fov=snapshot.fov
   c.updateProjectionMatrix();c.updateMatrixWorld(true)
   for(let row of snapshot.list.values())setPose(row,null,0)
   sun.intensity=original.sun;skylight.intensity=original.sky
   wildSky.position.copy(c.position)
   G.land.visibility(c.position,true)
   animateActors()
  }
  snapshot=null;reading=null;original=null;hold=false;keys.clear()
 }
 function reset(){
  stop()
  latest=sample=-10;frames.length=0
 }
 function start(replay=false){
  if(!run||G.failure||G.film.active||G.photograph||replay&&frames.length<3||G.overlay==='puzzle')return false
  previousPage=G.overlay
  G.show('photo',replay)
  G.photograph=true
  snapshot=storeFrame(true)
  original={sun:sun.intensity,sky:skylight.intensity}
  G.replaying=!!replay
  span=replay?frames.at(-1).at-frames[0].at:0
  age=0;hold=false;controls.position=0;controls.speed=1
  resetView();G.ui.photography?.()
  return true
 }
 function adjust(name,val){
  if(name in controls&&Number.isFinite(+val)){
   controls[name]=+val
   if(name==='position'){age=span*clamp(val,0,1);hold=true}
  }
  dirty=true
 }
 function aim(dx,dy){
  controls.horizontal-=dx*.0041
  controls.vertical=clamp(controls.vertical-dy*.00357,-1.4,1.4);dirty=true
 }
 function key(e,up=false){
  e.preventDefault?.()
  if(up){keys.delete(e.code);return}
  if(e.code==='Escape'&&!e.repeat){G.back();return}
  if(e.code==='Space'&&!e.repeat){G.replaying?pause():download();return}
  keys.add(e.code)
 }
 function move(key,down){
  if(down)keys.add(key)
  else keys.delete(key)
 }
 function pause(){
  hold=!hold
  if(!hold&&age>=span-.01)age=0
  G.ui.photoTime?.(controls.position,hold)
 }
 function frame(dt){
  if(!G.photograph||!snapshot||document.hidden)return
  let elapsed=clamp(dt,0,.12)
  if(G.replaying&&!hold){age=Math.min(span,age+elapsed*controls.speed);if(age>=span)hold=true;dirty=true}
  if(!dirty&&!keys.size&&lens.aspect===c.aspect)return
  dirty=false
  let current=snapshot,next=null,t=0
  if(G.replaying){
   let target=age+frames[0].at
   let i=frames.findIndex(f=>f.at>=target)
   if(i<0)i=frames.length-1
   next=frames[i];current=frames[Math.max(0,i-1)]
   t=clamp((target-current.at)/Math.max(.001,next.at-current.at),0,1)
   controls.position=span?age/span:0
   G.ui.photoTime?.(controls.position,hold)
  }
  origin.copy(current.eye);lens.quaternion.copy(current.quaternion)
  if(next){origin.lerp(next.eye,t);lens.quaternion.slerp(next.quaternion,t)}
  euler.setFromQuaternion(lens.quaternion,'YXZ')
  euler.y+=controls.horizontal;euler.x=clamp(euler.x+controls.vertical,-1.52,1.52);euler.z=controls.tilt
  lens.quaternion.setFromEuler(euler)
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  if(keys.size){
   v.set(axis('KeyD','KeyA'),0,axis('KeyS','KeyW')).applyQuaternion(lens.quaternion)
   v.y+=axis('KeyE','KeyQ')
   offset.addScaledVector(v,elapsed*(keys.has('ShiftLeft')?5:2.14)).clampLength(10)
  }
  lens.position.copy(origin).add(offset)
  lens.position.y=clamp(lens.position.y,G.floor(lens.position)+.14,11.5)
  lens.aspect=c.aspect;lens.fov=controls.fov;lens.updateProjectionMatrix();lens.updateMatrixWorld(true)
  reading={current,next,t};renderEcho()
 }
 G.renderWorld=()=>{
  if(!G.photograph||!reading)return false
  const {current,next,t}=reading
  // Use the legacy culling helper with the temporary view. Restore every
  // gameplay bone and both light levels before returning from this call.
  try{
   if(G.replaying){
    activeSet=current.list
    for(let [a,row] of current.list){
     if(!snapshot.list.has(a)&&!a.parent){s.add(a);extras.push(a)}
     setPose(row,next?.list.get(a),t)
    }
   }
   sun.intensity=original.sun*controls.light
   skylight.intensity=original.sky*controls.light
   c.position.copy(lens.position);c.quaternion.copy(lens.quaternion);c.fov=lens.fov;c.updateMatrixWorld(true)
   wildSky.position.copy(lens.position);G.land.visibility(c.position,true)
   animateActors()
   r.render(s,lens)
  }finally{
   clearExtras()
   for(let row of snapshot.list.values())setPose(row,null,0)
   sun.intensity=original.sun;skylight.intensity=original.sky
   c.position.copy(snapshot.eye);c.quaternion.copy(snapshot.quaternion);c.fov=snapshot.fov;c.updateMatrixWorld(true)
  }
  return true
 }
 function download(){
  if(!G.photograph)return
  dirty=true;frame(0)
  const stamp=new Date().toISOString().replace(/[T:.]/g,'-').slice(0,19)
  if(!r.domElement.toBlob)return
  r.domElement.toBlob(blob=>{
   if(blob)G.download(blob,'ECHO-'+stamp+'.png')
   else G.ui.alert(G.text('تعذّر حفظ الصورة','Frame capture failed'))
  },'image/png')
  const s=G.state
  if(!G.training.on&&s.replays.length<72)s.replays.push({type:'picture',lane:s.lane,at:Math.floor(R.active(s)),x:+snapshot.eye.x.toFixed(1),z:+snapshot.eye.z.toFixed(1)})
 }
 G.capture={names,record,tick,reset,start,stop,frame,adjust,aim,move,key,pause,controls,resetView,download,
  get age(){return age},get span(){return span},get length(){return frames.length},get hold(){return hold},get extras(){return extras},
  suppress(a){return activeSet&&!activeSet.has(a)}}
}
