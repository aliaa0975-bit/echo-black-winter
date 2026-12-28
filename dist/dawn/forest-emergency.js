// The forest review uses the existing well patrol. The same event contract
// can later be installed at a campaign objective instead of a review post.
const EchoForestEmergency=(()=>{
 const phases=['normal','suspicious','alert','emergency','combat','resolution','post']
 const initial=()=>({phase:'normal',elapsed:0,quiet:0})
 const valid=q=>!!q&&phases.includes(q.phase)&&Number.isFinite(q.elapsed)&&q.elapsed>=0&&q.elapsed<=300&&
  Number.isFinite(q.quiet)&&q.quiet>=0&&q.quiet<=30
 const active=phase=>phase==='emergency'||phase==='combat'
 function advance(q,dt,{noticed,reported,contact,cleared,away}){
  const prior=q.phase
  q.elapsed=Math.min(300,q.elapsed+dt)
  q.quiet=contact?0:Math.min(30,q.quiet+dt)
  if(prior==='normal'||prior==='suspicious')q.phase=reported?'alert':noticed?'suspicious':'normal'
  else if(prior==='alert'){
   if(cleared)q.phase='resolution'
   else if(q.elapsed>=.65)q.phase='emergency'
  }else if(prior==='emergency'&&q.elapsed>=4.2)q.phase='combat'
  else if(prior==='combat'&&(cleared||q.elapsed>=6&&(away||q.quiet>=10)))q.phase='resolution'
  else if(prior==='resolution'&&q.elapsed>=4)q.phase='post'
  if(prior===q.phase)return false
  q.elapsed=0
  if(q.phase==='emergency')q.quiet=0
  return true
 }
 // An original dual-rotor siren. Phase integration keeps the spin-up
 // continuous as the motor changes pitch. No external sound is sampled.
 function siren(out,rate){
  let rotor=0,upper=0
  for(let i=0;i<out.length;i++){
   const t=i/rate
   const turn=Math.min(1,t/.96)
   const coast=Math.max(0,(t-3.45)/1.65)
   const drive=turn*turn*(3-2*turn)*(1-.57*coast*coast)
   const envelope=Math.min(1,t/.62)*Math.max(0,1-coast)**1.6
   rotor+=2*Math.PI*(176+344*drive)/rate
   upper+=2*Math.PI*(222+422*drive)/rate
   out[i]=envelope*(.38*Math.sin(rotor)+.17*Math.sin(2*rotor)+.05*Math.sin(3*rotor)+
    .26*Math.sin(upper)+.095*Math.sin(2*upper))*(.94+.06*Math.sin(t*28))
  }
 }
 return {initial,valid,active,advance,siren}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoForestEmergency

function dawnForestEmergency(G){
 const event=EchoForestEmergency
 const post=G.world.camps.find(camp=>camp.q.id==='well')
 if(!post)return
 // Set the horn and its warning lamp on the crate already placed at the post.
 const x=post.x+4.73,z=post.z-3.78,y=G.floor({x,y:0,z})+1.06
 const source=new V(x,y+.52,z)
 const battery=new T.Group()
 battery.name='Forest post siren'
 battery.position.set(x,y,z)
 const paint=new T.MeshStandardMaterial({color:0x424840,roughness:.78,metalness:.26})
 const rim=new T.MeshStandardMaterial({color:0x222723,roughness:.52,metalness:.58})
 const lamp=new T.MeshStandardMaterial({color:0x883527,emissive:0xb33316,emissiveIntensity:.06,roughness:.31})
 function mount(shape,material,x,y,z,angle=0){
  const piece=new T.Mesh(shape,material)
  piece.position.set(x,y,z);piece.rotation.x=angle
  battery.add(piece)
 }
 mount(new T.BoxGeometry(.37,.12,.31),rim,0,.06,0)
 mount(new T.CylinderGeometry(.042,.048,.46,8),paint,0,.28,0)
 const horn=new T.CylinderGeometry(.167,.059,.27,14,1,true)
 const bell=new T.CircleGeometry(.16,14)
 for(const sign of [-1,1]){
  mount(horn,paint,0,.47,sign*.13,sign*Math.PI/2)
  mount(bell,rim,0,.47,sign*.21,sign<0?Math.PI:0)
 }
 mount(new T.SphereGeometry(.063,12,6),lamp,0,.66,0)
 G.world.root.add(battery)
 const distant=[new V(post.x-68,6,post.z-70),new V(post.x+92,8,post.z+28)]
 const mixVector=new V(),orientation=new T.Quaternion()
 let voice=null,buffer=null,bufferContext=null,stateData=null,nextDistant=0,index=0,nextTune=0
 function stop(){
  if(!voice)return
  const previous=voice
  voice=null
  previous.player.stop()
 }
 function play(){
  if(bufferContext!==ctx){
   buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*5.1),ctx.sampleRate)
   event.siren(buffer.getChannelData(0),ctx.sampleRate)
   bufferContext=ctx
  }
  const player=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createPanner()
  const reflection=ctx.createDelay(.4),wet=ctx.createGain()
  eq.type='lowpass';eq.Q.value=.42;gain.gain.value=0
  reflection.delayTime.value=.15;wet.gain.value=.07
  pan.distanceModel='inverse';pan.panningModel='equalpower';pan.refDistance=13;pan.rolloffFactor=.7
  player.buffer=buffer;player.loop=true
  player.connect(eq).connect(pan).connect(gain).connect(master)
  pan.connect(reflection).connect(wet).connect(gain)
  player.onended=()=>{for(const node of [player,eq,pan,reflection,wet,gain])node.disconnect()}
  player.start()
  return {player,eq,pan,gain,reflection,wet}
 }
 function updateAudio(q){
  if(!master||ctx?.state!=='running')return
  const distance=c.position.distanceTo(source)
  const level=G.prefs.siren??.65
  if(event.active(q.phase)&&distance<94&&level>0){
   if(!voice){voice=play();nextTune=0}
   if(clock>=nextTune){
    nextTune=clock+.12
    const blocked=G.world.occluded(c.position,source),indoors=G.shelter(c.position)
    mixVector.copy(source).sub(c.position).applyQuaternion(orientation.copy(c.quaternion).invert())
    const {x,y,z}=mixVector,{pan,gain,eq,reflection,wet}=voice,t=ctx.currentTime
    if(pan.positionX){
     pan.positionX.setTargetAtTime(x,t,.08);pan.positionY.setTargetAtTime(y,t,.08);pan.positionZ.setTargetAtTime(z,t,.08)
    }else pan.setPosition(x,y,z)
    eq.frequency.setTargetAtTime(blocked?870:indoors?1360:2850,t,.13)
    reflection.delayTime.setTargetAtTime(indoors?.064:.158,t,.18)
    wet.gain.setTargetAtTime(indoors?.23:.08,t,.18)
    const duck=clock<voiceUntil?.47:clock-firedAt<.24?.67:1
    gain.gain.setTargetAtTime(.24*level*duck*(blocked?.49:indoors?.66:1),t,.13)
   }
  }else stop()
  if(clock>=nextDistant&&samples&&distance<135){
   const point=distant[index%distant.length]
   const gain=(G.prefs.fx??1)*(activeMix(q.phase)?1.11:1)*(G.shelter(c.position)?.48:1)
   const facing=(point.x-c.position.x)*Math.cos(yaw)-(point.z-c.position.z)*Math.sin(yaw)
   clip(index%2?'distantB':'distantA',gain*(clock<voiceUntil?.022:.058),
    clamp(facing/120,-.82,.82),.96+(index%3)*.033,0,G.shelter(c.position)?690:1480)
   nextDistant=clock+[11.7,19.3,14.1,24.6][index++%4]
  }
 }
 function activeMix(phase){return phase==='alert'||event.active(phase)}
 function update(dt){
  if(stateData!==G.data){
   stop();stateData=G.data;nextDistant=clock+4.6;index=0
   if(!event.valid(stateData.forestEmergency))stateData.forestEmergency=event.initial()
  }
  const q=stateData.forestEmergency
  const distance=c.position.distanceTo(source)
  let contact=false,noticed=false,reported=false
  for(const guard of bots){
   if(guard.hp<=0||guard.station?.id!==post.q.id)continue
   contact ||= guard.visibleTarget
   noticed ||= guard.scanning||guard.investigate>clock
   reported ||= guard.visibleTarget&&guard.announced
  }
  const cleared=G.guardsLeft(post.q)===0
  if(event.advance(q,Math.min(dt,.1),{contact,noticed:distance<58&&noticed,
   reported:distance<64&&reported,cleared,away:distance>83})){
   if(q.phase==='emergency'){
    G.forestEmergencyCall?.(source)
    G.message('إنذار حامية البئر',3)
    G.save()
   }else if(q.phase==='post')G.save()
  }
  battery.visible=distance<152
  lamp.emissiveIntensity=event.active(q.phase)?(G.prefs.noFlash||G.prefs.reduced?.58:.57+.21*Math.sin(clock*4)):.06
  updateAudio(q)
 }
 G.forestEmergency={update,stop,source}
}
