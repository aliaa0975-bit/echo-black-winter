// ECHO virtual-character performance controller. It consumes the existing
// game state and measured movement. It never obtains a player position or
// changes decisions, damage, hit accuracy, awareness or mission rules.
// All outputs are animation/ground locomotion and bounded positional foley.
const DawnCharacterRig=(()=>{
 const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
 const mix=(a,b,t)=>a+(b-a)*t
 const damp=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt))
 const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}
 const finite=v=>Number.isFinite(v)?v:0
 const zeros=()=>new Float64Array(11)
 function create(seed,voice=0){
  const s=clamp(finite(seed)),style=(Math.floor(s*127)+voice)%5
  return {seed:s,style,mass:.94+s*.18,tempo:.92+s*.16,posture:(style-2)*.012,
   time:0,x:0,z:0,ax:0,az:0,speed:0,effort:0,breath:0,groundLag:0,
   mode:'idle',state:'idle',previous:'idle',changed:0,transition:1,events:0,
   weights:new Float64Array([1,0,0,0]),target:new Float64Array(4),
   pose:zeros(),intentPose:zeros(),eventPose:zeros(),side:0,reverse:0,turn:0,
   low:0,carry:0,shield:0,impact:0,gear:0,phase:s*Math.PI*2+voice*.71,
   event:null,lastEvent:'',eventStart:0,contacts:0,lastFoley:-100,lastBreath:-100,
   lod:0,detailAge:0,detailFrames:0,propBlock:0}
 }
 // Rotation and translation are separate. The command is supplied by the
 // existing game navigation; the actor's measured velocity is authoritative.
 function steer(m,vx,vz,x,z,dt){
  dt=clamp(finite(dt),0,.1);vx=finite(vx);vz=finite(vz);x=finite(x);z=finite(z)
  const desired=Math.hypot(vx,vz),speed=Math.hypot(x,z)
  const alignment=desired*speed>.01?(vx*x+vz*z)/(desired*speed):1
  // Quicker settling than acceleration; a true reversal passes through zero.
  const rate=(desired<speed||alignment<.1?10.6:7.4)/m.mass
  let dx=(vx-x)*(1-Math.exp(-rate*dt)),dz=(vz-z)*(1-Math.exp(-rate*dt))
  const max=(desired<speed?12.2:8.6)*dt/m.mass,h=Math.hypot(dx,dz)
  if(h>max&&h>0){dx*=max/h;dz*=max/h}
  const nx=x+dx,nz=z+dz
  m.ax=damp(m.ax,dt?dx/dt:0,10,dt);m.az=damp(m.az,dt?dz/dt:0,10,dt)
  m.x=nx;m.z=nz
  return [Math.abs(nx)<.012&&Math.abs(vx)<.012?0:nx,Math.abs(nz)<.012&&Math.abs(vz)<.012?0:nz]
 }
 function stateOf(input,evt=null){
  if(input.dead)return 'fall'
  if((evt?.kind??input.eventKind)==='hurt'&&(evt?.age??input.eventAge)<.24)return 'impact'
  if((evt?.kind??input.eventKind)==='shock'&&(evt?.age??input.eventAge)<.4)return 'startle'
  if(input.reload)return 'reload'
  if(input.state==='recover')return 'recover'
  if(input.low)return 'low'
  if(['notice','recognize','listen'].includes(input.state))return 'notice'
  if(input.state==='chat')return 'dialogue'
  if(input.speed>.18)return 'move'
  if(input.ready>.43)return 'engage'
  if(['search','sweep','check'].includes(input.state))return 'observe'
  return 'idle'
 }
 function eventCurve(m,evt){
  const out=m.eventPose;out.fill(0)
  if(!evt)return
  const {age,kind,zone,side,force}=evt,s=side||1
  const onset=ease(0,.085,age)*(1-ease(.12,.48,age)),recovery=ease(.09,.29,age)*(1-ease(.36,.88,age))
  const b=force*(.64+.08*m.style)
  if(kind==='hurt'){
   const lower=zone==='leg',arm=zone==='arm'||zone==='shoulder',body=zone==='abdomen'
   out[0]=-s*.025*recovery*b;out[1]=-(lower?.038:.014)*recovery*b
   out[2]=-.022*onset*b;out[4]=-s*.036*recovery*b
   out[5]=(body?.14:lower?.09:-.07)*onset*b
   out[6]=s*(arm?.12:.055)*onset*b;out[7]=-s*.095*recovery*b
   out[8]=.09*recovery*b;out[9]=-s*.05*onset*b
  }else if(kind==='shock'||kind==='near'){
   out[1]=-.035*recovery*b;out[5]=.14*onset*b
   out[6]=s*.055*recovery*b;out[7]=-s*.064*onset*b
   out[8]=.11*onset*b;out[10]=s*.04*recovery*b
  }else{
   out[8]=-.055*onset*b;out[9]=s*.13*onset*b;out[5]=.036*recovery*b
  }
 }
 function step(m,input,dt){
  dt=clamp(finite(dt),0,.12);m.time+=dt
  const speed=Math.max(0,finite(input.speed)),yaw=finite(input.yaw),cs=Math.cos(yaw),sn=Math.sin(yaw)
  const side=finite(input.side),forward=finite(input.forward)
  m.speed=damp(m.speed,speed,12,dt)
  const low=clamp(input.lowWeight??Number(!!input.low)),ready=clamp(finite(input.ready))
  m.low=damp(m.low,low,7,dt)
  m.side=damp(m.side,clamp(side/2.5,-1,1),9,dt)
  m.reverse=damp(m.reverse,clamp(-forward/2.25),9,dt)
  m.turn=damp(m.turn,clamp(finite(input.turn)/3.5,-1,1),10,dt)
  const locomotion=ease(.08,.65,m.speed),run=ease(1.75,3.15,m.speed),jog=ease(.95,1.9,m.speed)
  m.target[0]=1-locomotion;m.target[1]=locomotion*(1-jog);m.target[2]=locomotion*jog*(1-run);m.target[3]=locomotion*jog*run
  for(let i=0;i<4;i++)m.weights[i]=damp(m.weights[i],m.target[i],9,dt)
  m.mode=['idle','walk','jog','run'][m.weights.indexOf(Math.max(...m.weights))]
  m.effort=damp(m.effort,clamp(speed/3.1),speed>1?1.45:.72,dt)
  m.breath=damp(m.breath,.16+.76*m.effort+.08*low,2.6,dt)
  m.carry=damp(m.carry,clamp((1-ready)*(.35+.51*run)+.17*low),7,dt)
  m.gear=damp(m.gear,clamp(run+.32*Math.abs(m.side)+.14*Math.abs(m.turn)),5,dt)
  const stamp=input.eventStamp,key=String(input.eventKind)+':'+String(stamp)
  if(Number.isFinite(stamp)&&input.eventAge>=0&&input.eventAge<.65&&key!==m.lastEvent){
   m.lastEvent=key;m.events++;m.eventStart=m.time-input.eventAge
   m.event={kind:input.eventKind,zone:input.zone,side:input.eventSide||1,force:clamp(input.eventForce??.75,.2,1)}
  }
  const age=m.time-m.eventStart
  if(m.event&&age>1.04)m.event=null
  const evt=m.event;if(evt)evt.age=age
  const state=stateOf(input,evt)
  if(state!==m.state){m.previous=m.state;m.state=state;m.changed=m.time}
  m.transition=ease(0,.27,m.time-m.changed)
  eventCurve(m,evt)
  m.impact=evt?clamp(1-age/.89)*evt.force:0
  m.shield=damp(m.shield,evt&&(evt.kind==='shock'||evt.kind==='near')&&!input.reload&&ready<.18&&!input.engaging?ease(0,.12,age)*(1-ease(.34,.85,age))*evt.force:0,13,dt)
  // Continuous layered torso dynamics follow the foot plant sequence.
  // No independent foot cycle is introduced. Root correction is small
  // enough for the existing IK to keep the support feet grounded.
  const stride=finite(input.stride),load=clamp(finite(input.load))
  const left=clamp(finite(input.leftSupport)),right=clamp(finite(input.rightSupport))
  const support=(right-left)*.5
  const accForward=clamp((m.ax*sn+m.az*cs)/8.6,-1,1)
  const accSide=clamp((m.ax*cs-m.az*sn)/8.6,-1,1)
  const breath=Math.sin(m.time*(1.8+m.effort*2.1)*m.tempo+m.phase)*m.breath
  const walkWeight=m.weights[1],fast=m.weights[2]+m.weights[3],dash=m.weights[3]
  const pulse=Math.sin(stride-.58),roll=Math.cos(stride)*(.38*walkWeight+.75*fast)
  const out=m.intentPose
  out[0]=(.013*support+.014*accSide+.011*roll)*(1-.68*ready)
  out[1]=-.008*load-.009*dash+.005*breath
  out[2]=.010*accForward+.006*support
  out[3]=.027*pulse*(walkWeight+fast)-.022*m.turn
  out[4]=-.034*m.side-.028*accSide-.022*roll
  out[5]=.028*walkWeight+.07*dash+.064*accForward+.021*breath-.018*m.reverse+m.posture
  out[6]=-.043*pulse*(walkWeight+fast)+.035*m.turn
  out[7]=.039*accSide+.028*roll+.015*m.side
  out[8]=-.036*dash-.033*accForward-.026*breath
  out[9]=.045*m.turn-.025*pulse*fast
  out[10]=-.025*roll-.032*accSide
  const dampen=1-.49*ready
  for(let i=0;i<11;i++){
   const wanted=out[i]*(i<5?1-.42*ready:dampen)+m.eventPose[i]
   m.pose[i]=damp(m.pose[i],wanted,m.event?16:10,dt)
  }
  m.lod=input.distance>38?2:input.distance>12?1:0
  // LOD throttles nonessential facial detail only; locomotion, contacts,
  // physics, state transitions and audio remain on every simulation tick.
  m.detailAge+=dt
  const detail=m.detailFresh=m.detailAge>=(m.lod===2?.18:m.lod===1?.08:0)
  if(detail){m.detailAge=0;m.detailFrames++}
  return m.pose
 }
 function propClearance(m,blocked,dt){
  m.propBlock=damp(m.propBlock,Number(!!blocked),blocked?18:11,clamp(finite(dt),0,.12))
  return m.propBlock
 }
 function contact(m,time,run,dist){
  m.contacts++
  const gear=dist<12&&run>.32&&time-m.lastFoley>.56
  const breath=dist<9&&m.effort>.63&&time-m.lastBreath>3.8+m.seed
  if(gear)m.lastFoley=time
  if(breath)m.lastBreath=time
  return {gear,breath}
 }
 return {create,steer,step,contact,stateOf,propClearance}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DawnCharacterRig
