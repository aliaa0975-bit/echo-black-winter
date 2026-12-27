// The world has already accepted displacement here. The capture layer
// owns the pose, contact IK the legs and the existing rifle solver the grip.
// Recoil, hits, spoken gestures and aim remain authoritative additive inputs.
function echoLocomotion(G,performance,contact){
 const {sin,cos,abs,min,max}=Math,fade=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
 const respond=(x,y,dt,s)=>mix(x,y,1-Math.exp(-dt*s))
 function init(a){
  const h=a.human
  h.variant=h.identity%4;h.load=(h.style>=4?.79:.34)+.18*h.seed
  h.mass=68+15*h.seed+15*h.load
  h.fatigue=0;h.limp=0;h.caution=.29+.55*h.seed
  h.packRoll=h.packPitch=h.packVX=h.packVZ=0
  contact.reset(a)
 }
 function posture(a,h,f,hiding,dt){
  const desire=h.posture
  const knee=hiding&&desire!=='sit'&&desire!=='crawl'
  const seat=desire==='sit'
  const crawl=desire==='crawl'
  if(knee!==f.down){
   if(knee||f.down)performance.event(h,knee?'kneel':'rise',3,knee?2.32:2.19,.68)
   f.down=knee
  }
  if(seat!==f.sitting){
   if(seat||f.sitting)performance.event(h,seat?'sit':'standUp',3,2.05,.59)
   f.sitting=seat
  }
  f.legBend=clamp((f.legBend||0)+dt*(knee?2.07:-1.97),0,1)
  f.sitTime=clamp((f.sitTime||0)+dt*(seat?1.56:-1.36),0,1)
  f.lowTime=clamp((f.lowTime||0)+dt*(crawl?1.44:-1.38),0,1)
  f.knee=fade(f.legBend,0,1);f.seat=fade(f.sitTime,0,1);f.crawl=fade(f.lowTime,0,1)
  a.duck=max(f.knee,f.seat*.89,f.crawl)
  a.root.scale.y=1
  a.flinch=max(0,a.flinch-dt*4.5)
  if(abs(f.turn)>1.9&&f.speed>1.1&&clock-f.lastAction>.91){
   f.lastAction=clock
   performance.event(h,'bank',1,2.12,.55)
  }
 }
 function suspension(h,f,x,y,dt){
  // Damped torsion at the backpack attachment. Fixed substeps avoid
  // excess energy when WebKit drops frames or returns from a pause.
  let t=min(dt,.096)
  const anchor=clamp(-.011*y-.035*f.load-.026*f.dash,-.147,.027)
  const sway=clamp(.009*x-.016*f.turn,-.107,.107)
  while(t>0){
   const delta=min(.011,t)
   const damping=28-5*h.load,k=259-21*h.load
   h.packVX+=((anchor-h.packPitch)*k-damping*h.packVX)*delta
   h.packVZ+=((sway-h.packRoll)*k-damping*h.packVZ)*delta
   h.packPitch=clamp(h.packPitch+delta*h.packVX,-.168,.064)
   h.packRoll=clamp(h.packRoll+delta*h.packVZ,-.127,.127)
   t-=delta
  }
 }
 const offset=new V(),pivot=new V(),wrist=new V()
 const cheek=new T.Quaternion().setFromEuler(new T.Euler(-.032,.019,.231,'YXZ'))
 const look=new T.Quaternion()
 const carryInverse=new T.Quaternion(),line=new T.Quaternion(),plane=new T.Euler()
 const grade=new V(),fromRoot=new V()
 // Low movement is separate from the firing pose. Keep the stock by the
 // supporting shoulder and align the barrel with the ground ahead.
 function proneCarry(a,gun,w){
  const f=a.human.feet,p=a.position,sy=a.scale.y
  const yaw=a.rotation.y,cs=cos(yaw),sn=sin(yaw)
  const brace=sin(2*Math.PI*f.phase)*f.move
  const base=(G.floor(grade.set(p.x+.46*sn,p.y,p.z+.46*cs))-p.y)/sy
  const front=(G.floor(grade.set(p.x+1.1*sn,p.y,p.z+1.1*cs))-p.y)/sy
  const pitch=-clamp(Math.atan2(front-base,.64),-.43,.43)-.033
  carryInverse.copy(a.root.quaternion).multiply(a.chest.quaternion).invert()
  line.setFromEuler(plane.set(pitch,.49+.06*brace,-.37,'YXZ')).premultiply(carryInverse)
  gun.quaternion.slerp(line,w)
  fromRoot.copy(a.chest.position).applyQuaternion(a.root.quaternion).add(a.root.position)
  pivot.set(-.163+.031*brace,.351+max(-.145,min(.23,base))+.015*brace,.537+.044*brace)
   .sub(fromRoot).applyQuaternion(carryInverse)
  gun.position.lerp(pivot,w)
 }
 function mount(a,gun,mag){
  // Constraint in the original chest space. The receiver and the eye now
  // approach one line from opposite ends. Preserve some recoil in the
  // stock while keeping the cheek above the wood and the helmet clear.
  const h=a.human
  if(h.feet.crawl>.01)proneCarry(a,gun,fade(h.feet.crawl,.04,.76))
  const aim=fade(a.ready,.17,.91)*(1-mag)*(1-fade(a.flinch,.012,.51))*
    fade(clock-a.struckAt,.138,.51)*(1-(a.jump?.reach||0))
  if(aim<.0002)return
  const head=a.head,drive=a.report.shoulder
  offset.set(.052,.116,-.267).applyQuaternion(gun.quaternion)
  pivot.set(-.046,.652,.059).sub(offset).sub(gun.position)
  pivot.x=clamp(pivot.x,-.061,.034)
  pivot.y=clamp(pivot.y,-.112,.041)
  pivot.z=clamp(pivot.z,-.023,.048)
  gun.position.addScaledVector(pivot,aim*(1-.36*drive))
  for(let i=1;i>=0;i--){
   const e=a.elbows[i]
   wrist.copy(a.hands[i].anchor).applyQuaternion(gun.quaternion)
    .add(gun.position).sub(a.arms[i].position)
   const d=wrist.length(),k=(d-e.lowerLength-e.upperLength+.005)/max(.002,d)
   if(k>0)gun.position.addScaledVector(wrist,-aim*min(.16,k))
  }
  offset.add(gun.position)
  offset.x=clamp(offset.x,-.078,.023)
  offset.y=clamp(offset.y+.018*drive,.602,.697)
  offset.z=clamp(offset.z-.012*drive,-.033,.129)
  head.position.lerp(offset,aim)
  look.copy(gun.quaternion).multiply(cheek)
  const angle=look.angleTo(head.quaternion)
  head.quaternion.slerp(look,min(.94,.76/max(.06,angle))*aim)
 }
 const parent=new T.Quaternion(),carryTarget=new T.Quaternion()
 // The slung weight follows the shoulders with a finite response. Filter
 // the orientation in the world, before the existing stock mount and arm
 // constraints. No accumulated change to the gun or to projectile logic.
 function carryLoad(a,f,dt,w,wrists,reach){
  const gun=a.rifle,h=a.human
  if(w<.001){f.cradle=null;return}
  const hand=clamp(wrists,-.096,.096)
  gun.rotateX(w*(.23*hand+.012*h.load-.016*f.load))
  gun.rotateZ(w*(.11*reach-.032*h.load))
  parent.copy(a.quaternion).multiply(a.root.quaternion).multiply(a.chest.quaternion)
  carryTarget.copy(parent).multiply(gun.quaternion)
  if(!f.cradle){f.cradle=carryTarget.clone();return}
  const rate=14.7-4.2*h.load+4.3*f.dash
  f.cradle.slerp(carryTarget,1-Math.exp(-dt*rate))
  const lag=carryTarget.angleTo(f.cradle)
  const amount=w*min(.84,.105/max(.0001,lag))
  gun.quaternion.slerp(parent.invert().multiply(f.cradle),amount)
 }
 function walk(a,dt,travel,dist,hiding){
  // Match the velocity gate. Retain the whole last pose if the clock stalls.
  if(!(dt>0))return
  const h=a.human,f=h.feet
  const p=a.position,root=a.root,chest=a.chest,head=a.head,gun=a.rifle
  posture(a,h,f,hiding,dt)
  G.human.surroundings.assess(a,dt)
  const m=contact.tick(a,dt,travel,dist),mocap=m.body
  const x=m.overlay,k=m.strength
  const dash=f.dash,s=f.move,move=fade(f.speed,.05,1.81)
  a.gait=respond(a.gait,min(1,f.speed/2.6),dt,11)
  h.fatigue=clamp(h.fatigue+dt*(dash*(.048+.011*h.load)+move*.017-(1-move)*.042),0,.96)
  const crouch=f.knee,seat=f.seat,crawl=f.crawl
  const liftGun=a.canEngage&&f.seat<.12&&f.crawl<.12&&!a.patrol&&clock>a.reactAt&&a.visibleTarget&&clock>=a.magTime&&
   !(abs(a.advance)>1.95&&dist>7)&&!hiding&&dist<51&&a.wait<.72&&a.flinch<.3
  a.ready=respond(a.ready,liftGun?1:0,dt,liftGun?10:6)
  const aim=a.ready,weight=1-.81*aim
  a.runBlend=respond(a.runBlend,dash*weight*(1-a.duck),dt,dash>a.runBlend?8:14)
  const run=a.runBlend
  const yaw=a.rotation.y
  const side=f.ax*cos(yaw)-f.az*sin(yaw),forward=f.ax*sin(yaw)+f.az*cos(yaw)
  const travelSide=f.side*s,travelZ=f.forward*s
  const accel=clamp(.011*forward,-.1,.119)
  const lean=clamp(.012*side+.012*f.turn*(.64+move),-.16,.16)
  const breathe=sin(clock*(2.01+.24*h.seed)+4.71*h.seed+2.43*h.fatigue)
  const breath=breathe*(1-.68*aim)*(1+.66*h.fatigue+.37*h.mind.breath)
  // Keep foot contacts exact. The chest and equipment take time to
  // absorb the impulse. Do not pitch the head on the contact frame.
  f.impact=respond(f.impact??0,f.load,dt,18)
  const load=(f.load+(f.impact-f.load)*dash)*(.92+.15*h.load)
  firePosture(a)
  const idle=1-s
  const tilt=f.bearing
  const hip=clamp(mocap[1],-.061,.061)
  const stroll=f.track*(1-dash)*(1-aim)*(1-max(crouch,seat,crawl))
  const shift=hip*(.77+.19*stroll)+.013*travelSide+.011*k*clamp(x[1]*15,-1,1)+.014*idle*sin(clock*1.15+4.7*h.seed)
  const seated=h.environment.seat
  if(seated){h.seatPosition=seated.z;h.seatHeight=seated.y}
  const fore=clamp(-.011*forward,-.042,.046)+(h.seatPosition??-.034)*seat-.053*crouch-.078*crawl
  const base=.862-.017*dash-.011*move-.009*h.load
  const rise=clamp(mocap[0],-.061,.063)*(.53+.39*move-.299*dash)
  let y=base+rise-.014*load-.411*crouch+((h.seatHeight??.499)-base)*seat-.547*crawl
  y+=clamp(x[0],-.09,.08)*k*.41+.0029*breath
  root.position.set(shift*cos(tilt)+fore*sin(tilt),y,fore*cos(tilt)-shift*sin(tilt))
  const roll=clamp(mocap[4]+x[4]*k,-.124,.124)
  const pivot=clamp(mocap[3]+x[3]*k,-.158,.158)
  root.rotation.set(clamp(mocap[2]*.39,-.068,.068),tilt+pivot,roll*.74-.31*lean,'YXZ')
  const spine=clamp(mocap[6]+k*x[6]*.71,-.32,.32)
  const bend=clamp(mocap[5]*.86+k*x[5]*.53,-.148,.226)
  const shoulder=clamp(mocap[7]+x[7]*k*.53,-.174,.174)
  const rider=(.47+.53*weight)*(1-.14*h.load*stroll)
  const chestTilt=.076+.032*h.load+.034*stroll+.11*run+.056*travelZ+.201*crouch+.103*seat+1.11*crawl
  chest.rotation.set(chestTilt+bend+accel+.009*breath+.029*load-.035*aim,
   -.109-.83*tilt+spine*rider-pivot*.79+a.torsoLead,
   shoulder*rider-roll*.73-lean*.76-.024*travelSide+stroll*clamp(mocap[12]*1.45,-.036,.036),'YXZ')
  head.rotation.set(-(.61+.12*stroll)*chestTilt-.73*bend-.56*accel+.04*aim+clamp(mocap[8]*.48+x[8]*k*.37,-.164,.17),
   .109-.17*tilt-spine*rider*.61+a.lookLead+clamp(mocap[9]*weight*.55+x[9]*k*.29,-.24,.24),
   -.48*chest.rotation.z-.29*roll+clamp(mocap[10]*.55,-.12,.12)+.069*aim,'YXZ')
  const firePoint=a.memory
  if(a.visibleTarget&&firePoint)head.rotation.x-=.46*Math.atan2(firePoint.y-p.y-1.56,dist)
  // The hands follow the rifle. Retarget forearm and wrist travel to a
  // lower-amplitude carry motion so neither hand leaves the prop.
  const lift=clamp(mocap[25]-mocap[37],-.29,.29)*s
  const carry=clamp(mocap[26]-mocap[38],-.62,.62)*s
  const low=1-aim
  gun.rotation.set(.146*low+.197*move*low+.14*run+.094*crouch+breath*.017+lift*.145-.68*crawl,
   .264*run-(chest.rotation.y+root.rotation.y)*(.62+.37*aim)+carry*.084*weight,
   -.28*run+carry*.169*weight+.059*spine-.066*travelSide+.009*breath,'YXZ')
  const grip=fade(clock-a.struckAt,.24,.61)*(1-fade(a.flinch,.015,.47))*
   (1-fade(aim,.002,.31))*(1-(a.warm||0))*(1-a.duck)*(1-fade(abs(f.turn),.67,2.62))
  const burden=a.magTime>clock||a.salvo||a.canEngage?0:f.track*grip
  carryLoad(a,f,dt,burden,mocap[25]+mocap[37]+.84,carry)
  // Main game owns all action timing and projectile behaviour.
  braceGuard(a,dt);shoulderGesture(a,dt)
  reflex(a);bracePosture(a,breath)
  hitMotion(a)
  G.posture(a)
  suspension(h,f,side,forward,dt)
  contact.fit(a,dt)
  shoulderRifle(a,breath,load)
  a.body.scale.y=1.9-.75*crouch-.59*seat-.99*crawl
  a.body.position.y=.5*a.body.scale.y
 }
 return {init,walk,suspension,mount}
}
