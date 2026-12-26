// Affect and memory for one forest guard. The patrol submits observations;
// this controller has no reference to a player, camera, aim ray or weapon.
function echoPresence(G,motion){
 const {abs,min,max,sin,cos,atan2,hypot,exp}=Math
 const fade=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
 const noise=(a,i)=>EchoGround.hash(a.human.identity+31*a.watch,Math.round(7043*a.human.seed),317+i)
 const wrap=x=>atan2(sin(x),cos(x))
 function init(a){
  const h=a.human
  const confidence=.28+.55*noise(a,1),attention=.78+.36*noise(a,2)
  const practice=a.elite?.96:.31+.58*noise(a,3)
  const doubt=.07+.19*noise(a,4)+.09*(1-confidence)
  const recall=10.7+3.84*noise(a,5)+2*practice+(a.reinf?5.4:0)
  h.profile={confidence,attention,practice,doubt,recall,hearing:.88+.24*noise(a,6)}
  h.caution=.22+.61*(1-confidence)+.15*noise(a,8)
  h.mind={stress:0,alarm:0,breath:0,focus:0,flinch:0,uncertain:0,
   tilt:0,twist:0,head:0,search:0,resolve:confidence,leadX:0,leadZ:0,
   notes:[],reactions:0,stimuli:0,last:-20,noticed:-20,until:-20,
   stamps:Object.create(null),pending:null,reply:null,nextRisk:0,braced:false}
  a.manner={...a.manner,hesitate:doubt,attention:.12+.17*(1-practice)+.073*noise(a,7),
   walk:clamp(a.manner.walk*(1.07-.096*h.load),.86,1.11)}
  if(a.reinf)observe(a,'order',a.memory)
 }
 // At most four private, expiring snapshots. Shared reports do not grant
 // vision. Extrapolation only uses earlier recognised, unobstructed samples.
 function observe(a,kind,point){
  const h=a.human,m=h.mind,p=h.profile,notes=m.notes
  let item=notes[0]
  const same=item&&item.kind===kind&&clock-item.at<(kind==='sight'?.67:1.19)
  if(!same){
   item={kind,point:new V(),at:clock,until:clock,velocity:new V()}
   if(notes.length===4)notes.pop()
   notes.unshift(item)
   m.stimuli++
  }else if(kind==='sight'&&clock-item.at>.035){
   const d=clock-item.at
   item.velocity.x=mix(item.velocity.x,clamp((point.x-item.point.x)/d,-4.5,4.5),.42)
   item.velocity.z=mix(item.velocity.z,clamp((point.z-item.point.z)/d,-4.5,4.5),.42)
  }
  const seconds=kind==='step'?5+1.8*p.attention:kind==='door'?8.2:kind==='report'?p.recall*.87:p.recall
  item.until=clock+seconds;item.at=clock;item.point.copy(point)
  m.until=item.until
  if(kind!=='sight'){
   const theta=atan2(point.x-a.position.x,point.z-a.position.z)
   m.focus=clamp(wrap(theta-a.rotation.y),-1.23,1.23)
   m.noticed=clock
  }
 }
 function forget(a){
  const m=a.human.mind
  m.notes.length=0;m.leadX=m.leadZ=m.focus=0;m.until=-20
  a.lastFocus=a.search=null;a.lost=false;a.heardKind=''
  a.memory.copy(a.position)
 }
 function attention(a){
  const {profile:p,mind:m,fatigue:t}=a.human
  const divided=(!a.alert&&(a.social?.peer||a.activityName==='warm'))?.89:1
  return clamp(p.attention*(1-.21*t-.19*m.uncertain-.15*m.alarm)*divided,.52,1.22)
 }
 function hearing(a){
  const h=a.human
  return h.profile.hearing*(1-.23*h.mind.alarm-.11*h.fatigue)
 }
 function delay(a){
  const {profile:p,mind:m,fatigue:t}=a.human
  return .025+p.doubt*.55+.091*t+.053*m.stress
 }
 function search(a,index){
  const h=a.human,m=h.mind,item=m.notes[0]
  if(!item||clock>item.until)return null
  const elapsed=clock-item.at
  const widen=clamp(.58+.31*elapsed+1.44*m.uncertain,1,5.6)
  const radius=index?min(8.2,widen+1.15+noise(a,index+44)*2.35):.73+.62*widen
  const angle=index*2.4+1.71*a.watch+noise(a,12)*2.14+.52*m.focus
  // Sometimes re-check a different, still valid location after a false lead.
  const older=index===2?m.notes.find((r,i)=>i>0&&r.until>clock&&r.point.distanceTo(item.point)<9):null
  const origin=older||item
  const estimate=origin.kind==='sight'?min(.69,elapsed)*(.41+.57*h.profile.practice):0
  return {x:origin.point.x+origin.velocity.x*estimate+radius*cos(angle),
    z:origin.point.z+origin.velocity.z*estimate+radius*sin(angle)}
 }
 function register(a,kind,stamp,side,power,priority){
  const {profile:p,mind:m}=a.human
  if(!Number.isFinite(stamp)||stamp<0||stamp>clock||clock-stamp>1.09||m.stamps[kind]===stamp)return
  m.stamps[kind]=stamp
  if(m.pending&&priority<m.pending.priority)return
  // Existing direct hit impulse remains immediate. Regaining balance or
  // ducking after a noise takes longer and depends on posture and load.
  const lag=(kind==='hit'?.038:.072)+noise(a,101+m.reactions)*.084+
   .05*(1-p.practice)+.039*a.human.fatigue+.04*a.duck
  m.pending={kind,stamp,at:stamp+lag,priority,power,side:side||a.flank||1}
 }
 function respond(a,e){
  const h=a.human,m=h.mind,p=h.profile,f=h.feet
  const k=e.kind,load=clamp(e.power*(1-.27*a.duck+.18*h.fatigue),.12,1)
  const bias=noise(a,201+m.reactions++)
  const strong=k==='blast'||k==='hit',stagger=strong&&f.speed>.77&&a.duck<.4
  let key,rate
  if(stagger||k==='hit'&&a.lowStrike){key=bias<.68?'stumble':'catch';rate=1.63}
  else if(k==='blast'||k==='pass'){key=a.duck>.42?'under':bias>.55?'duck':'catch';rate=key==='duck'?3.07:1.81}
  else if(k==='hit'){key=a.zone==='abdomen'?'under':'catch';rate=1.87}
  else if(k==='sight'){
   // A guard checking a corner twice does not repeat the first startle.
   const bracing=a.duck>.38||m.stress>.64
   const options=f.speed>.69?['brake','bank']:bracing?['under','shift']:['scan','shift']
   key=options[bias>.53?1:0]
   if(key===m.lastLook)key=options[1-options.indexOf(key)]
   m.lastLook=key
   rate=2.18+.54*p.practice+.32*bias
  }
  else if(k==='loss'){key='recover';rate=2.08}
  else{key=bias>.54?'scan':'shift';rate=2.37}
  const strength=min(.94,load*(1.04-.19*p.practice)+.07)
  if(motion.event(h,key,e.priority,rate,strength)){
   m.reply={kind:k,clip:key,at:clock,side:e.side,power:load,lag:clock-e.stamp}
   if(stagger||key==='stumble')m.recovery=clock+.42+.16*h.fatigue
  }
  m.alarm=max(m.alarm,load)
  m.stress=min(1,m.stress+.39*load)
  m.last=clock
  if(strong)m.uncertain=clamp(m.uncertain+.34*load,0,1)
 }
 function think(a,dt){
  const h=a.human,m=h.mind,p=h.profile,f=h.feet
  for(let i=m.notes.length-1;i>=0;--i)if(clock>=m.notes[i].until)m.notes.splice(i,1)
  const pressure=(a.under>clock?.41:0)+(a.alert?.24:0)+.19*a.wounded+.23*(1-a.morale)
  const habit=.91+.4*p.practice
  m.alarm*=exp(-dt*habit*2.8)
  const want=clamp(pressure+.3*m.alarm,0,1)
  m.stress=mix(m.stress,want,1-exp(-dt*(m.stress<want?3.9:.39*habit)))
  m.uncertain=mix(m.uncertain,a.scanning?.58:!a.visibleTarget&&m.notes.length?.28:0,1-exp(-2.1*dt))
  m.resolve=clamp(.39*p.confidence+.59*a.morale+.19*p.practice-.39*m.stress-.21*h.fatigue-.17*m.uncertain,.08,1)
  h.limp=mix(h.limp,a.wounded,1-exp(-dt*4.1))
  register(a,'sound',m.noticed,Math.sign(m.focus),a.heardKind==='step'?.26:.39,2)
  register(a,'sight',a.contactPoseAt,Math.sign(a.turnError),.44,3)
  register(a,'loss',a.glanceAt,a.flank,.59,4)
  register(a,'pass',a.lastNear,a.dodge,.57,5)
  register(a,'blast',a.shockAt,a.dodge,a.blastForce??.8,6)
  register(a,'hit',a.struckAt,a.struckSide,.94,7)
  if(m.pending&&clock>=m.pending.at){respond(a,m.pending);m.pending=null}
  if(clock>=m.recovery){
   if(motion.event(h,'recover',5,2.86,.52+.19*h.fatigue)||clock-m.recovery>.47)m.recovery=undefined
  }
  if(!a.alert&&clock>a.investigate&&m.until>0&&clock>=m.until)forget(a)
  const hint=m.reply,elapsed=hint?clock-hint.at:10
  const influence=elapsed<1.32?fade(elapsed,0,.14)*(1-fade(elapsed,.18,.83))*(hint?.power||0):0
  const r=influence*(hint?.side||0)
  m.tilt=mix(m.tilt,r,1-exp(-17*dt))
  m.twist=mix(m.twist,r*(1-.7*a.ready),1-exp(-12*dt))
  m.head=mix(m.head,m.focus*(1-fade(clock-m.noticed,.14,.94))*(1-.88*a.ready),1-exp(-14*dt))
  m.breath=mix(m.breath,.73*m.stress+.56*h.fatigue,1-exp(-2.38*dt))
  // Freeze briefly on an ambiguous cue. Stress affects decisions at
  // deliberate intervals instead of injecting fresh noise on each frame.
  if(clock>m.nextRisk){
   m.nextRisk=clock+1.7+noise(a,416+m.stimuli)*1.27
   m.braced=m.stress>.48&&m.resolve<.54&&f.speed<1.77
  }
 }
 function posture(a,v,d){
  const h=a.human,m=h.mind,f=h.feet
  const idle=1-f.move,held=1-.88*a.ready
  const voice=clock<a.speaking||a.social?.peer
  const torso=held*(voice?.53:.21+.16*idle)
  const eyes=held*(voice?.73:.47)
  // Base gait and pelvis are owned by capture + contact. Keep a fraction
  // of the original speech, attention and upper-body additive gestures.
  a.chest.rotation.x+=torso*v[5]+.11*d[5]+.046*m.stress+.036*h.fatigue
  a.chest.rotation.y+=torso*v[6]+.13*d[6]+.093*m.head-.056*m.twist
  a.chest.rotation.z+=torso*v[7]+.16*d[7]-.077*m.tilt
  a.head.rotation.x+=eyes*v[8]+.16*d[8]+.065*m.alarm+.049*h.fatigue
  a.head.rotation.y+=eyes*v[9]+.17*d[9]+.49*m.head-.087*m.twist
  a.head.rotation.z+=eyes*v[10]+.2*d[10]+.066*m.tilt
  if(a.period)a.period.performanceStress=m.stress
 }
 return {init,observe,forget,attention,hearing,delay,search,think,posture}
}
