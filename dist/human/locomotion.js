// The world has already accepted displacement here. The capture layer
// owns the pose, contact IK the legs and the existing rifle solver the grip.
// Recoil, hits, spoken gestures and aim remain authoritative additive inputs.
function echoLocomotion(G,performance,contact){
 const {sin,cos,abs,min,max}=Math,fade=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
 const respond=(x,y,dt,s)=>mix(x,y,1-Math.exp(-dt*s))
 function init(a){
  const h=a.human
  h.variant=h.identity%4;h.load=(a.elite?.79:.34)+.18*h.seed
  h.mass=68+15*h.seed+15*h.load
  h.fatigue=0;h.limp=0;h.caution=.29+.55*h.seed
  h.packRoll=h.packPitch=h.packVX=h.packVZ=0
  h.travelTurn=0
  h.runningTurn={heading:null,rate:0,armed:true,key:null,time:0,duration:1,strength:0,pose:null,twist:0,bank:0,look:0}
  h.stress=h.kickLean=h.kickRoll=h.kickVelocity=h.rollVelocity=0
  h.latency=.058+.088*h.caution
  h.lastWound=h.lastShock=h.lastDodge=-1;h.recoveryAt=-1;h.reactionNo=0
  contact.reset(a)
 }
 // Receive exactly the delayed, uncertain estimate accepted by patrol.
 // Repeated sounds can update search memory without restarting the flinch.
 function hear(a,q){
  const h=a.human
  const strength=q.kind==='step'?.28:q.kind==='report'?.16:.84
  if(clock-h.cueAt<.42&&strength<=h.surprise)return
  h.cueX=q.x;h.cueZ=q.z;h.cueAt=clock;h.surprise=strength
  const angle=Math.atan2(q.x-a.position.x,q.z-a.position.z)-a.rotation.y
  h.cueSide=sin(angle)<0?-1:1
  h.cueLag=h.latency+.042*h.fatigue
 }
 function attention(a,h,dt){
  if(a.visibleTarget||a.scanning||a.flinch>.3||a.hp<=0)h.cueAt=-Infinity
  const age=clock-h.cueAt,lag=h.cueLag||.08
  const weight=age>=0&&age<1.5?(1-fade(age,.45,1.5))*(1-a.ready):0
  let error=0
  if(weight){
   const dx=h.cueX-a.position.x,dz=h.cueZ-a.position.z
   const yaw=Math.atan2(dx,dz)-a.rotation.y-(a.torsoLead||0)-(a.lookLead||0)
   error=Math.atan2(sin(yaw),cos(yaw))
   // Keep the chosen side near the rear-axis discontinuity.
   if(abs(error)>2.92&&h.cueSide)error=h.cueSide*abs(error)
   if(dx*dx+dz*dz<.12)error=0
  }
  const shoulder=weight?clamp(error*.16,-.15,.15)*weight*fade(age,lag,lag+.12):0
  h.cueShoulder=respond(h.cueShoulder||0,shoulder,dt,weight?10:16)
  const neck=weight?clamp(error-h.cueShoulder,-.57,.57)*weight*fade(age,.32*lag,lag+.026):0
  h.orient=respond(h.orient||0,neck,dt,weight?15-3*h.fatigue:14)
  let gaze=clamp(error-h.cueShoulder-h.orient,-.27,.27)*weight
  const glanceAge=clock-a.glanceAt
  if(a.glance&&glanceAge>=0&&glanceAge<.42&&!a.visibleTarget&&a.flinch<.3){
   // The original reflex owns the neck. Lead its glance with the eyes.
   const angle=Math.atan2(a.glance.x-a.position.x,a.glance.z-a.position.z)-a.rotation.y-a.torsoLead-a.lookLead
   gaze=clamp(Math.atan2(sin(angle),cos(angle)),-.23,.23)*(1-fade(glanceAge,.1,.42))
  }
  h.eyeCue=respond(h.eyeCue||0,gaze,dt,39)
  const recoil=weight?h.surprise*fade(age,0,lag)*(1-fade(age,.12,.55))*weight:0
  h.startleWeight=respond(h.startleWeight||0,recoil,dt,17)
 }
 // Only the upper body responds here. Existing collision, damage, foot
 // anchors, and the terminal fall each retain their original authority.
 function reactions(a,h,f,dt){
  if(dt<=0||a.hp<=0)return
  h.stress=max(0,h.stress-dt*(.17-.055*h.fatigue))
  h.limp=max(0,h.limp-dt*(.30-.08*h.fatigue))
  const wound=a.struckAt,shock=a.shockAt,near=a.lastNear
  const delay=h.latency+.048*h.fatigue
  const hit=wound>=0&&wound!==h.lastWound&&clock>=wound+delay*.54&&clock-wound<.47
  const blast=shock>=0&&shock!==h.lastShock&&clock>=shock+delay&&clock-shock<.64
  const dodge=near>=0&&near!==h.lastDodge&&clock>=near+delay&&clock-near<.45
  if(hit||blast||dodge){
   if(hit)h.lastWound=wound
   if(blast)h.lastShock=shock
   if(dodge)h.lastDodge=near
   const leg=hit&&(a.lowStrike||a.zone==='leg')
   const force=hit?(leg?.84:1):blast?clamp(a.blastForce||0,0,1):.31
   if(force>.04){
    const side=hit?(a.struckSide||1):(a.dodge||a.flank||1)
    const weight=force*84/h.mass
    h.kickVelocity=clamp(h.kickVelocity+weight*(leg?2.7:hit&&a.zone==='abdomen'?3.1:-2.25),-4.8,4.8)
    h.rollVelocity=clamp(h.rollVelocity-side*weight*(hit&&a.zone==='shoulder'?3.4:2.4),-4,4)
    h.stress=min(1,h.stress+.62*force)
    if(leg){h.limp=1;h.limpSide=side}
    const moving=f.speed>.85&&a.duck<.48
    const alternate=(h.identity+h.reactionNo++)%2
    const clip=leg&&moving?'stumble':hit?(alternate?'catch':moving?'stumble':'under'):blast&&moving?'catch':'under'
    const priority=hit?6:blast?5:4
    if(performance.event(h,clip,priority,1.33+.23*h.seed-.18*h.fatigue,.22+.42*force)){
     h.reactionClip=clip
     h.recoveryAt=(leg||blast&&force>.54)?clock+h.motion.action.duration:-1
    }
   }
  }
  if(h.recoveryAt>=0&&clock>=h.recoveryAt){
   if(!h.motion.action&&f.speed<1.8&&a.duck<.3&&!a.canEngage)performance.event(h,'recover',2,2.05,.23)
   if(!h.motion.action||clock>h.recoveryAt+.16||h.motion.action.key==='recover')h.recoveryAt=-1
  }
  // Damped angular response scales by carried mass. Substeps bound the
  // integration after a resumed tab or dropped frames.
  let time=min(dt,.12)
  const stiffness=286*84/h.mass,drag=1.65*Math.sqrt(stiffness)
  while(time>0){
   const step=min(.01,time)
   h.kickVelocity-=(stiffness*h.kickLean+drag*h.kickVelocity)*step
   h.rollVelocity-=(stiffness*h.kickRoll+drag*h.rollVelocity)*step
   h.kickLean=clamp(h.kickLean+step*h.kickVelocity,-.12,.12)
   h.kickRoll=clamp(h.kickRoll+step*h.rollVelocity,-.11,.11)
   time-=step
  }
 }
 function posture(a,h,f,hiding,dt){
  const desire=h.posture
  const knee=hiding&&desire!=='sit'&&desire!=='crawl'
  const seat=desire==='sit'
  const crawl=desire==='crawl'
  if(knee!==f.down){
   const change=knee&&f.speed>1.9?'runToCrouch':!knee&&f.requestSpeed>2.35?'crouchToRun':null
   const recorded=h.pilotGait&&change&&performance.clips[change]
   performance.event(h,recorded?change:knee?'kneel':'rise',3,recorded?2.1:knee?2.32:2.19,.68)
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
 function runningTurn(a,h,f,dt,aim){
  if(!h.pilotGait||dt<=0)return
  const turn=h.runningTurn
  turn.strength=0
  if(f.speed<1.85||f.forward<.24){
   turn.heading=null;turn.rate=0;turn.armed=true
  }else{
   const heading=Math.atan2(f.vx,f.vz)
   const change=turn.heading===null?0:heading-turn.heading
   turn.heading=heading
   const rate=Math.atan2(sin(change),cos(change))/dt
   turn.rate=respond(turn.rate,clamp(rate,-6,6),dt,13)
   if(abs(turn.rate)<.32)turn.armed=true
   if(turn.armed&&abs(turn.rate)>=.86&&aim<.35&&a.duck<.22&&a.flinch<=.2){
    const clip=turn.rate>0?'runTurnLeft':'runTurnRight'
    if(performance.clips[clip]){
     turn.key=clip
     turn.pose??=new Float32Array(h.motion.body.length)
     turn.duration=performance.clips[clip].duration/clamp(abs(turn.rate)*.69,1.25,2.5)
     turn.time=0
     turn.armed=false
    }
   }
  }
  if(!turn.key)return
  turn.time+=dt
  const phase=turn.time/turn.duration
  if(phase>=1){turn.key=null;return}
  const speedLoss=-(f.vx*f.ax+f.vz*f.az)/max(.1,f.speed)
  // A separate orientation layer lets the original braking and reaction
  // clips start on time. Suppress the extra turn when those clips take over.
  const actionWeight=1-fade(h.motion.strength,.1,.42)
  turn.strength=.53*fade(phase,0,.13)*(1-fade(phase,.69,1))*fade(f.speed,1.65,2.65)*
   (1-fade(speedLoss,1,5))*(1-aim)*(1-a.duck)*actionWeight
  if(turn.strength>.001)performance.sample(turn.key,phase,turn.pose)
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
 function mount(a,gun,mag){
  // Constraint in the original chest space. The receiver and the eye now
  // approach one line from opposite ends. Preserve some recoil in the
  // stock while keeping the cheek above the wood and the helmet clear.
  const h=a.human
  const aim=fade(a.ready,.17,.91)*(1-mag)*(1-fade(a.flinch,.012,.51))*
    fade(clock-a.struckAt,.138,.51)*(1-(a.jump?.reach||0))
  // Keep both wrists inside the reach of the actual shoulder chains. The
  // stock can travel in chest space before the original elbow IK runs.
  if(h.carryWeight>0&&!mag&&!a.gesture){
   for(let i=1;i>=0;i--){
    const e=a.elbows[i]
    wrist.copy(a.hands[i].anchor).applyQuaternion(gun.quaternion)
     .add(gun.position).sub(a.arms[i].position)
    const reach=wrist.length()
    const excess=reach-e.lowerLength-e.upperLength+.014
    if(excess>0)gun.position.addScaledVector(wrist,-h.carryWeight*min(.075,excess)/reach)
   }
  }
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
 function walk(a,dt,travel,dist,hiding){
  const h=a.human,f=h.feet
  const p=a.position,root=a.root,chest=a.chest,head=a.head,gun=a.rifle
  p.y=G.floor(p)
  reactions(a,h,f,dt)
  posture(a,h,f,hiding,dt)
  const m=contact.tick(a,dt,travel,dist),mocap=m.body
  const x=m.overlay,k=m.strength
  const dash=f.dash,s=f.move,move=fade(f.speed,.05,1.81)
  a.gait=respond(a.gait,min(1,f.speed/2.6),dt,11)
  h.fatigue=clamp(h.fatigue+dt*(dash*(.048+.011*h.load)+move*.017-(1-move)*.042),0,.96)
  const crouch=f.knee,seat=f.seat,crawl=f.crawl
  const liftGun=a.canEngage&&!a.patrol&&clock>a.reactAt&&a.visibleTarget&&clock>=a.magTime&&
   !(abs(a.advance)>1.95&&dist>7)&&!hiding&&dist<51&&a.wait<.72&&a.flinch<.3
  a.ready=respond(a.ready,liftGun?1:0,dt,liftGun?10:6)
  attention(a,h,dt)
  const aim=a.ready,weight=1-.81*aim
  runningTurn(a,h,f,dt,aim)
  const captured=h.runningTurn
  // A reverse cut can start before the opposing turn ends. Blend the
  // actual weighted offsets, including the tail of a cancelled turn.
  const response=aim>.35||a.flinch>.2?40:22
  const capturedTwist=captured.twist=respond(captured.twist,captured.strength*clamp(captured.pose?.[6]||0,-.29,.29),dt,response)
  const capturedBank=captured.bank=respond(captured.bank,captured.strength*clamp(captured.pose?.[7]||0,-.23,.23),dt,response)
  const capturedLook=captured.look=respond(captured.look,captured.strength*clamp(captured.pose?.[9]||0,-.26,.26),dt,response)
  a.runBlend=respond(a.runBlend,dash*weight*(1-a.duck),dt,dash>a.runBlend?8:14)
  const run=a.runBlend
  const yaw=a.rotation.y
  const side=f.ax*cos(yaw)-f.az*sin(yaw),forward=f.ax*sin(yaw)+f.az*cos(yaw)
  const travelSide=f.side*s,travelZ=f.forward*s
  const accel=clamp(.011*forward,-.1,.119)
  const lean=clamp(.012*side+.012*f.turn*(.64+move),-.16,.16)
  const breathe=sin(clock*(2.01+.24*h.seed)+4.71*h.seed+2.43*h.fatigue)
  const breath=breathe*(1-.68*aim)*(1+.66*h.fatigue+.28*h.stress)
  const load=f.load*(.92+.15*h.load)
  firePosture(a)
  const idle=1-s
  const tilt=f.bearing
  const hip=clamp(mocap[1],-.061,.061)
  const shift=hip*.77+.013*travelSide+.011*k*clamp(x[1]*15,-1,1)+.014*idle*sin(clock*1.15+4.7*h.seed)
  const fore=clamp(-.011*forward,-.042,.046)-.034*seat-.053*crouch-.078*crawl
  // Keep running compression in the legs instead of lifting the torso
  // through every airborne phase. Allow a little more flex uphill.
  const incline=fade(f.slope,.035,.20)
  const runCompression=h.pilotGait?.042+.027*incline:.061+.045*incline
  const base=.862-runCompression*dash-.011*move-.009*h.load
  // The capture's vertical pelvis cycle assumes its original stride.
  // On backward support the in-game ankle reach already drives compression.
  // Blend the raw vertical travel down as the new clip and that solve engage.
  f.backRunWeight=respond(f.backRunWeight,m.b==='backRun'||m.b==='backRunOpen'?m.mix:0,dt,12)
  const rise=clamp(mocap[0],-.061,.063)*(.53+.39*move)*(1-.39*dash)*(1-.62*f.backRunWeight)
  let y=base+rise-.014*load-.385*crouch-.363*seat-.484*crawl
  y+=clamp(x[0],-.09,.08)*k*.41+.0029*breath
  root.position.set(shift*cos(tilt)+fore*sin(tilt),y,fore*cos(tilt)-shift*sin(tilt))
  const roll=clamp(mocap[4]+x[4]*k,-.124,.124)
  // The recorded pelvis twist changes reference when forward locomotion
  // hands over to a side step. Keep rotational inertia through that seam.
  const yawTarget=clamp(mocap[3]+x[3]*k,-.158,.158)
  f.hipTwist=respond(f.hipTwist??yawTarget,yawTarget,dt,32)
  const pivot=h.pilotGait?mix(yawTarget,f.hipTwist,dash):yawTarget
  root.rotation.set(clamp(mocap[2]*.39,-.068,.068),tilt+pivot,roll*.74-.31*lean,'YXZ')
  const spine=clamp(mocap[6]+k*x[6]*.71,-.32,.32)
  const bend=clamp(mocap[5]*.86+k*x[5]*.53,-.148,.226)
  const shoulder=clamp(mocap[7]+x[7]*k*.53,-.174,.174)
  const rider=.47+.53*weight
  // When sprinting to a new position, the pelvis has already followed the
  // resolved path. Let the loaded chest follow it through the turn. At
  // firing speed the original counter-twist keeps the rifle on target.
  const carrying=h.pilotGait?fade(f.speed,1.08,2.52)*(1-aim)*(1-a.duck):0
  h.travelTurn=respond(h.travelTurn,.66*tilt*carrying,dt,9)
  const chestTilt=.076+.032*h.load+.157*run+.056*travelZ+.201*crouch+.103*seat+.948*crawl
  let leanPitch=chestTilt+bend+accel+.009*breath+.029*load-.035*aim+.024*h.fatigue*run
  if(h.pilotGait){
   // Transfer weight into the pelvis and ankles. Forward lean from the
   // capture, the acceleration impulse and the rifle carry can otherwise
   // all peak together, producing a visible nod on each step.
   const runWeight=fade(f.speed,1.55,2.45)*(1-a.duck)
   const pitchLimit=.30+.11*fade(f.speed,3.3,4.3)
   leanPitch+=(clamp(leanPitch,-.12,pitchLimit)-leanPitch)*runWeight
  }
  chest.rotation.set(leanPitch+.055*h.startleWeight+h.kickLean,
   -.109-.83*tilt+spine*rider-pivot*.79+a.torsoLead+h.cueShoulder+h.travelTurn+capturedTwist,
   shoulder*rider-roll*.73-lean*.76-.024*travelSide+h.kickRoll+capturedBank,'YXZ')
  head.rotation.set(-.61*chestTilt-.73*bend-.56*accel+.04*aim+clamp(mocap[8]*.48+x[8]*k*.37,-.164,.17),
   .109-.17*tilt-spine*rider*.61+a.lookLead+h.orient-.54*h.travelTurn+capturedLook+clamp(mocap[9]*weight*.55+x[9]*k*.29,-.24,.24),
   -.48*chest.rotation.z-.29*roll+clamp(mocap[10]*.55,-.12,.12)+.069*aim,'YXZ')
  const firePoint=a.visibleTarget?c.position:a.memory
  if(a.visibleTarget&&firePoint)head.rotation.x-=.46*Math.atan2(firePoint.y-p.y-1.56,dist)
  // The hands follow the rifle. Retarget forearm and wrist travel to a
  // lower-amplitude carry motion so neither hand leaves the prop.
  const lift=clamp(mocap[25]-mocap[37],-.29,.29)*s
  const carry=clamp(mocap[26]-mocap[38],-.62,.62)*s
  const low=1-aim
  // The torso already pitches into the run. Counter part of that rotation
  // with the forearms so the loaded rifle stays across the chest. Give up
  // the adjustment on aim, injury, low stances and reload.
  h.carryWeight=h.pilotGait&&clock>=a.magTime?fade(f.speed,1.32,2.6)*
   (1-fade(aim,0,.42))*(1-a.duck)*(1-fade(a.flinch,.02,.4)):0
  const support=h.carryWeight*clamp(.135+.78*leanPitch,.12,.445)
  gun.rotation.set(.146*low+.197*move*low+.14*run-support+.094*crouch+breath*.017+lift*.145-.68*crawl,
   .264*run-(chest.rotation.y+root.rotation.y)*(.62+.37*aim)+carry*.084*weight,
   -.28*run+carry*.169*weight+.059*spine-.066*travelSide+.009*breath,'YXZ')
  // Main game owns all action timing and projectile behaviour.
  braceGuard(a,dt);shoulderGesture(a,dt)
  reflex(a);bracePosture(a,breath)
  hitMotion(a)
  G.posture(a)
  suspension(h,f,side-14*h.kickRoll,forward+14*h.kickLean,dt)
  contact.fit(a,dt)
  shoulderRifle(a,breath,load)
  a.body.scale.y=1.9-.75*crouch-.59*seat-.99*crawl
  a.body.position.y=.5*a.body.scale.y
 }
 return {init,walk,suspension,mount,hear}
}
