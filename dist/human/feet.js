// Capture-synchronised foot contacts. Distances are in world metres up
// to the two-bone solve. No frame delta is ever added to a planted foot.
function echoContacts(G,performance){
 const {sin,cos,hypot,abs,min,max,sqrt,atan2,atan}=Math
 const fade=T.MathUtils.smoothstep,mix=T.MathUtils.lerp
 const angle=u=>atan2(sin(u),cos(u))
 const above={x:0,y:0,z:0}
 function floor(x,z,y){
  above.x=x;above.z=z;above.y=y
  return G.floor(above)
 }
 function plan(a){
  const h=a.human,p=a.position,yaw=a.rotation.y
  const f=h.feet=a.paceState={
   x:p.x,y:p.y,z:p.z,yaw,lastYaw:yaw,first:0,next:0,tick:0,phase:0,beat:0,step:0,rate:1.86,
   moving:false,settled:true,move:0,dash:0,flight:0,bearing:0,load:0,width:.123,
   turning:false,turn:0,adjusting:false,speed:0,side:0,forward:0,back:false,track:0,length:1,
   slope:0,cross:0,rise:0,vx:0,vz:0,ax:0,az:0,lift:0,knee:0,seat:0,crawl:0,
   stop:true,intent:false,prep:0,cradle:null,reset:false,rest:0,lastStep:-5,carry:0,land:0,
   lastAction:-5,footfalls:0,bodyY:.848,bodyWorld:p.y+.848*a.scale.y,rebound:0,stepUp:0,air:false,clock:0
  }
  for(const leg of a.legs){
   const j=leg.j,x=j*f.width*a.scale.x,z=-j*.048
   const q=leg.step={j,profile:treadProfile(h.soles),x:p.x+cos(yaw)*x+sin(yaw)*z,z:p.z+cos(yaw)*z-sin(yaw)*x,
    yaw:yaw+j*.075,at:-10,span:1,phase:1,swing:false,roll:0,tilt:0,weight:1,drive:0,
    rise:0,angle:j*.075,ground:0,landing:0,lastRoll:0,pressure:0,pitch:0,bank:0,
    floorKey:false,cached:false,grip:true,anchor:null,rollBy:0,plantTime:clock,
    ankle:new V(),Q:new T.Quaternion(),last:new V(),ease:0}
   leg.planted=q
  }
  return f
 }
 function reset(a){
  performance.init(a.human)
  return plan(a)
 }
 function velocity(a,dt,x,z,duck){
  // A repeated display timestamp carries no displacement or loading time.
  if(!(dt>0))return
  const h=a.human
  let f=h.feet
  if(!f||f.air||a.paceState!==f||hypot(a.position.x-f.x,a.position.z-f.z)>.62)f=reset(a)
  // The planner owns the route and mean speed. The recorded pelvis
  // supplies the small within-step acceleration as weight passes the
  // supporting foot. Ignore noise on stops, impacts and sharp turns.
  const cycle=h.motion
  if(f.track>.05&&f.intent&&a.patrol&&!a.alert&&!a.takeKnee&&cycle.metres>0){
   const measured=cycle.cycle[15]/max(.1,cycle.meanSpeed)
   const scale=1+f.track*(1-f.dash)*clamp((measured-1)*.54,-.074,.074)
   x*=scale;z*=scale
  }
  const casual=a.patrol&&!a.alert&&(a.activityName==='patrol'||a.activityName==='return')&&a.under<clock
  if(casual&&a.moveGoal){
   // Look and turn before striding away from the fire. Keep the order
   // active through the turn, without side-stepping the entire route.
   const align=(x*sin(a.rotation.y)+z*cos(a.rotation.y))/max(.001,hypot(x,z))
   const follow=.18+.82*fade(align,-.24,.87)
   x*=follow;z*=follow
  }
  const want=hypot(x,z)
  const request=want>.105&&!a.high
  if(!request)x=z=0
  // Weight transfer starts before travel. A short phase is retained when
  // reversing to prevent a sequence of tiny stops between adjacent goals.
  if(request&&!f.intent){
   if(f.speed<.19&&(f.settled||f.adjusting)){
    // When a radio call interrupts a settling step, take the
    // transfer of weight on the other boot before accelerating.
    const free=f.adjusting?a.legs[f.first].step:null
    const loading=free?.swing?(1-free.phase)*free.span/max(2.4,f.rate):0
    f.prep=.075+.042*h.load+.72*loading+(casual?.035:0)
    if(f.crawl<.2)performance.event(h,'launch',1,2.06,.73)
   }else f.prep=0
  }
  if(f.intent&&!request){
   f.prep=0
   if(f.speed>.49)performance.event(h,f.speed>2.25?'brake':'stop',1,1.89,.91)
  }
  f.intent=request;f.stop=!request
  f.requestSpeed=want;f.requestSide=x*cos(a.rotation.y)-z*sin(a.rotation.y)
  const factor=h.mass/84
  const accelerating=want>f.speed&&x*a.velocity+z*a.advance>=0
  let limit=(accelerating?7.8:10.8)/factor
  if(casual&&want<1.89&&f.speed<1.81)limit=(accelerating?2.52+.49*h.seed:3.91)/factor
  if(!request&&a.patrol&&!a.alert&&f.speed<1.75&&!a.takeKnee)limit=(3.53+.77*h.seed)/factor
  if(f.crawl>.1||f.knee>.67||f.seat>.3)limit*=.65
  if(f.prep>0){
   const pending=max(0,dt-f.prep)
   limit*=pending/dt
   f.prep-=dt
  }
  // Conserve momentum across turns and match the actor's individual load.
  const maxSpeed=(f.crawl>.24?.51:duck&&want<1.8?.88:4.34)*(1-.105*h.fatigue)
  if(want>maxSpeed){x*=maxSpeed/want;z*=maxSpeed/want}
  const dx=x-a.velocity,dz=z-a.advance,d=hypot(dx,dz)
  const t=min(1,limit*dt/max(.00001,d))
  a.velocity+=t*dx;a.advance+=t*dz
  if(!request&&hypot(a.velocity,a.advance)<.036)a.velocity=a.advance=0
 }
 function begin(a,f,i,at,finish=false){
  const q=a.legs[i].step
  if(q.swing)return
  q.swing=true;q.grip=false;q.at=at;q.phase=0
  q.fx=q.x;q.fz=q.z;q.start=q.yaw;q.fromRoll=q.tilt
  q.bias=clamp(q.bendError??0,-.72,0)
  q.unload=0
  if(!finish&&!f.stop&&q.rollEnd>0&&q.tilt>.01&&f.track>.24){
   q.fromRoll=mix(q.tilt,q.rollEnd,fade(q.tilt,0,.093))
   q.unload=f.track*(1+.46*f.dash)
  }
  q.rollEnd=0
  q.toX=q.x;q.toZ=q.z;q.toYaw=q.yaw
  q.highest=0;q.landing=0;q.placing=true;q.finish=finish;q.follow=0
  const travel=fade(f.speed,.18,1.05)
  // At take-off the measured speed may be low although the next
  // touchdown will already be a run. Predict its support time.
  const nextSpeed=clamp(f.requestSpeed,f.speed-2.1,f.speed+2.42)
  const flight=fade(nextSpeed,1.62,2.41)
  // A leg repeats every two steps. Give the other leg time to take
  // the load before releasing this one. A longer stride needs more
  // flight to stay within the measured length of this character's legs.
  const length=f.speed/(f.rate*a.scale.x)
  const air=.239+.109*fade(length,.89,1.104)
  q.span=finish?.73:mix(.78,.917,travel)+air*mix(f.dash,flight,.91)
  if(at===0&&!finish)q.span=.93+.086*flight
  q.trackY=q.g0=q.supportY??floor(q.x,q.z,a.position.y)
  q.drive=finish?.24:max(.16,min(1,f.speed/1.8+.09))
  q.run=f.dash;q.cached=false
  f.lastStep=clock;f.step++
  a.legs[i].planted=null
 }
 // Find a full tread before putting weight on it. Shift only the
 // prospective landing, never a planted boot. Works on either descent or
 // ascent, including contacts made when facing diagonally across a stair.
 function tread(home,x,z,heading){
  const sn=sin(heading),cs=cos(heading),ground=floor(x,z,home.y)
  const front=floor(x+.221*sn,z+.221*cs,home.y)
  const back=floor(x-.107*sn,z-.107*cs,home.y)
  if(abs(front-ground)<.108&&abs(back-ground)<.108)return 0
  let best=Infinity,offset=0
  for(let i=-9;i<=9;i++){
   const d=i*.021,t=floor(x+d*sn,z+d*cs,home.y)
   const high=floor(x+(d+.221)*sn,z+(d+.221)*cs,home.y)
   const low=floor(x+(d-.109)*sn,z+(d-.109)*cs,home.y)
   const score=abs(d)+.53*abs(ground-t)+2.44*(abs(high-t)+abs(low-t))
   if(score<best){best=score;offset=d}
  }
  return offset
 }
 function predict(a,f,q,dt,u){
  const p=a.position,j=q.j
  const seconds=max(0,(q.span*(1-u))/f.rate)
  // Keep the leading ankle underneath the arriving body at speed.
  const anticipate=(.479-.266*f.dash)/f.rate
  const left=clamp(seconds+anticipate,.02,.79)
  const progress=f.stop||q.finish?0:1
  const forward=f.forward,side=f.side
  // Look ahead at the pelvis only during transfer. Hold the end of the
  // curve fixed from heel strike to toe release, even on a moving turn.
  const turn=clamp(f.turn*(seconds+.068),-.52,.52)
  const facing=a.rotation.y+(q.finish?0:f.bearing*(f.stop?1-fade(1-f.speed,0,1):1))+turn
  const c=cos(facing),s=sin(facing)
  let x=j*f.width*a.scale.x,z=-j*.045*(1-f.move)
  const exiting=f.intent&&!f.down&&!f.sitting&&a.human.posture!=='crawl'
  const low=exiting?clamp(1-2.6*left,0,1):1
  const kneeling=max(f.knee*low,a.takeKnee&&a.human.posture!=='crawl'?.88:0)
  z+=kneeling*(j>0?.199:-.421)
  z+=f.seat*low*(a.human.seatPosition!=null?.064:.235)
  // Bring both boots behind the hips before moving on the forearms.
  const trail=max(f.crawl*(exiting?max(.16,1-1.87*left):1),a.human.posture==='crawl'?fade(f.crawl,0,.41):0)
  z-=.637*trail
  x+=j*.096*trail
  const excess=max(0,(left-.22)*.63)
  const push=q.at===0&&f.tick<1.14?max(excess,.092):excess
  const vx=f.vx+clamp(f.ax*push,-.73,.73)
  const vz=f.vz+clamp(f.az*push,-.73,.73)
  // Laterally shuffling legs use a stagger so the moving boot can pass.
  const wide=fade(abs(side),.45,.97)*(1-f.dash*.78)
  z+=j*wide*.048
  let px=p.x+x*c+z*s+vx*left*progress,pz=p.z-x*s+z*c+vz*left*progress
  const reach=max(.25,seconds*f.speed+.39+.315*trail)
  const diff=hypot(px-p.x,pz-p.z)
  if(diff>reach){
   px=p.x+(px-p.x)*reach/diff;pz=p.z+(pz-p.z)*reach/diff
  }
  if(f.stop&&!q.finish){
   const brake=min(.27,f.speed*f.speed*.048)
   px+=f.vx*brake/max(.1,f.speed);pz+=f.vz*brake/max(.1,f.speed)
  }
  const yaw=facing+j*(.061+.032*(1-f.move))+.053*side
  const stair=tread(p,px,pz,yaw)
  px+=sin(yaw)*stair;pz+=cos(yaw)*stair
  if(q.placing){
   q.toX=px;q.toZ=pz;q.toYaw=nearAngle(q.start,yaw);q.placing=false
  }else{
   const tune=1-Math.exp(-dt*(16+8*u))
   const distance=hypot(px-q.toX,pz-q.toZ)
   const weight=min(tune,(7.45-6.32*u)*dt/max(.00001,distance))
   q.toX+=(px-q.toX)*weight;q.toZ+=(pz-q.toZ)*weight
   q.toYaw+=clamp(angle(yaw-q.toYaw)*tune,-dt*3.84,dt*3.84)
  }
  // Constrain the last part of the landing ellipse in world space.
  // The target is still unplanted, so this doesn't drag a supporting shoe.
  if(!q.finish&&u>.6){
   const cx=p.x+x*c+z*s,cz=p.z-x*s+z*c
   const dx=q.toX-cx,dz=q.toZ-cz
   const limit=.301-.153*abs(f.slope)+seconds*f.speed+.05*min(1,abs(stair)*14)
   const d=hypot(dx,dz)
   if(d>limit){
    const k=fade(u,.60,.958)*(1-limit/d)
    q.toX-=k*dx;q.toZ-=k*dz
   }
  }
  const y=floor(q.toX,q.toZ,p.y)
  q.landing=clamp(y-q.g0,-.42,.42)
  q.trackY=q.g0+q.landing*fade(u,.06,.92)
  if(u<.74){
   const curb=floor((q.fx+q.toX)*.5,(q.fz+q.toZ)*.5,p.y)
   q.highest=max(q.highest,clamp(curb-max(y,q.g0),0,.254))
  }
 }
 function settle(a,f){
  const p=a.position,yaw=a.rotation.y
  let score=.132,take=-1
  for(let i=0;i<2;i++){
   const q=a.legs[i].step,j=q.j
   let x=cos(yaw)*(q.x-p.x)-sin(yaw)*(q.z-p.z)
   let z=sin(yaw)*(q.x-p.x)+cos(yaw)*(q.z-p.z)
   const desired=-j*.045+(j>0?.199:-.421)*f.knee+(a.human.seatPosition!=null?.064:.235)*f.seat-.637*f.crawl
   const cx=j*(f.width*a.scale.x+.096*f.crawl),cs=cos(yaw),sn=sin(yaw)
   const stair=tread(p,p.x+cx*cs+desired*sn,p.z-cx*sn+desired*cs,yaw+j*.08)
   const diff=hypot(x-cx,z-desired-stair)
   const penalty=.235*abs(angle(q.yaw-yaw-.08*j))
   if(max(penalty,diff)>score){score=max(diff,penalty);take=i}
  }
  return take
 }
 function advance(a,dt,travel){
  const p=a.position,h=a.human,f=h.feet,yaw=a.rotation.y
  const s=travel/max(1e-6,dt),old=f.speed
  const vx=(p.x-f.x)/dt,vz=(p.z-f.z)/dt
  const curve=1-Math.exp(-dt*10.2)
  f.ax=mix(f.ax,clamp((vx-f.vx)/dt,-9,9),curve)
  f.az=mix(f.az,clamp((vz-f.vz)/dt,-9,9),curve)
  f.turn=mix(f.turn,clamp(angle(yaw-f.yaw)/dt,-4.33,4.33),curve)
  f.x=p.x;f.z=p.z;f.y=p.y;f.yaw=yaw;f.vx=vx;f.vz=vz
  f.clock+=dt;f.speed=s
  const moving=s>.042
  const side=moving?(vx*cos(yaw)-vz*sin(yaw))/s:0
  const forward=moving?(vx*sin(yaw)+vz*cos(yaw))/s:0
  f.side=mix(f.side,side,curve);f.forward=mix(f.forward,forward,curve)
  f.turning=abs(f.turn)>.32
  if(forward<-.33)f.back=true
  if(forward>.29||!moving)f.back=false
  const raw=(f.back?-1:1)*atan2(side,abs(forward))
  const steering=clamp(raw*.921,-1.17,1.17)*fade(s,.13,1.45)
  f.bearing+=clamp(angle(steering-f.bearing)*curve,-3.24*dt,3.24*dt)
  // Acceleration can take one extra small frame to cross the motion
  // threshold after weight transfer. Keep the current supporting side.
  const t=f.turning||moving||f.prep>0||(f.intent&&f.moving&&f.tick<.48)
  f.move=mix(f.move,t?min(1,max(s/.74,abs(f.turn)/2.55)):0,curve)
  f.dash=mix(f.dash,fade(s,1.69,2.36)*(1-.29*max(0,-f.forward)),curve)
  f.width=mix(f.width,.129-.044*f.move-.021*f.dash+.087*abs(f.side)*f.move+.031*f.knee,curve)
  const ahead=floor(p.x+vx*.206,p.z+vz*.206,p.y)
  f.slope=mix(f.slope,clamp((ahead-p.y)/max(.115,.206*s),-.55,.55),curve)
  f.rise=ahead-p.y
  const m=performance.choose(h,a)
  // Retain the recorded ankle path while moving forward. Cross-steps,
  // large heading changes and low poses need their own landing solution.
  const forwardWeight=fade(f.forward,.54,.94)*fade(s,.28,.81)
   *(1-fade(abs(f.turn),.72,2.62))*(1-fade(max(f.knee,f.seat,f.crawl),.02,.38))
  f.track=mix(f.track,forwardWeight,1-Math.exp(-dt*13))
  // Measured travel and duration predict compatible stride and cadence.
  const stride=clamp(.5*m.metres*a.scale.y,.379,1.246)
  const native=2/m.duration
  const desired=.51*native+.49*s/stride
  const rate=clamp(desired,1.32+.53*fade(s,.85,1.36),2.22+1.15*fade(s,1.1,2.81))
  // Cap distance per step, not the AI speed or collision displacement.
  const guarded=max(rate,s/(.683+.371*f.dash))
  const turnRate=min(3.36,1.81+.53*abs(f.turn))
  const pickup=t&&f.tick<1.91?2.36+.875*fade(f.requestSpeed,.5,2.8):0
  const cadence=max(guarded,f.turning?turnRate:0,pickup)
  f.rate=clamp(mix(f.rate,cadence,1-Math.exp(-dt*15)),max(1.32,s/1.188),3.76)
  f.length=mix(f.length,clamp(s/(stride*f.rate),.75,1.13),curve)
  f.flight=0;f.load*=Math.exp(-dt*16)
  if(f.settled&&t){
   f.first=abs(f.requestSide)>.31?(f.requestSide>0?1:0):f.turning?(f.turn>0?1:0):h.seed>.5?1:0
   f.tick=0;f.settled=false;f.moving=true;f.adjusting=false
   f.next=0
   f.rate=max(f.rate,2.42+.73*fade(f.requestSpeed,.56,2.91))
   for(let i=0;i<2;i++){
    const q=a.legs[i].step
    q.at=i===f.first?-2:-1;q.finish=false
   }
  }
  if(!f.settled){
   if(t){
    // A new request can arrive midway through a stop or settling step.
    // Finish the in-flight boot, then pick its partner at the next beat.
    if(f.adjusting){
     const q=a.legs[f.first].step
     f.adjusting=false;f.next=1
     if(q.swing&&q.finish){
      // Retain the boot's phase, position and roll. This foot now
      // carries the first stride and must lead a moving pelvis.
      q.finish=false
      q.span=mix(.94,1.16,fade(f.requestSpeed,1.34,3.21))
      q.at=f.tick-q.phase*q.span
     }
     a.legs[1-f.first].step.at=-1
     a.legs[1-f.first].step.finish=false
    }
    f.moving=true
   }else if(f.moving){
    f.moving=false;f.stop=true
   }
   // Once blocked, complete the moving foot. No stationary treadmill loop.
   const delta=dt*(t?f.rate:max(2.82,f.rate))
   f.tick+=delta
   if(t&&!f.adjusting&&f.tick>=f.next){
    const i=(f.next+f.first)%2
    begin(a,f,i,f.next)
    f.next++
   }
   f.beat=f.tick%1
   // Select the captured knee and shoulder sample at toe-off. The
   // interval to the next heel is shorter in a jog than in a walk.
   f.phase=((f.tick+f.first)*.5+.266-.048*f.dash)%1
  }
  a.stride=(f.tick+f.first)*Math.PI
  return performance.play(h,a,dt)
 }
 function transfer(a,m,q,dt,i,dist){
  const h=a.human,f=h.feet,side=16+12*i,pose=m.cycle
  const run=f.dash
  if(q.swing){
   const u=clamp((f.tick-q.at)/q.span,0,1)
   q.phase=u
   predict(a,f,q,dt,u)
   // Blend the capture's ankle trajectory with new start/end constraints.
   // Support-relative Z and heel elevation come from different recordings
   // for a jog, a guarded shuffle and a reverse step.
   const blend=fade(u,0,1),air=sin(Math.PI*u),swell=air*air
   const progress=pose[side+2]*m.direction
   const timing=clamp((progress+.025)*.196,-.079,.05)
   const delta=timing*swell*(1-abs(f.side)*.89)*f.move
   const warp=clamp(blend+delta,0,1)
   const v=pose[side]-q.j*.075
   const open=q.j*(.016+.052*abs(f.side))+.24*clamp(v,-.068,.068)
   q.yaw=mix(q.start,q.toYaw,blend)
   q.x=mix(q.fx,q.toX,warp)+swell*open*cos(q.yaw)
   q.z=mix(q.fz,q.toZ,warp)-swell*open*sin(q.yaw)
   const lift=clamp(pose[side+1]+pose[13]-.067,0,.443)
   const curl=clamp(pose[side+3]-.376,-.64,1.25)
   const scale=f.track*(q.finish?0:1)
   const free=(.46+.39*run)*curl*(.28+.72*abs(f.forward))*f.move
   const toe=mix(free,clamp(curl*(.785+.08*run),-.26,.87),scale)
   q.tilt=q.fromRoll*(1-fade(u,0,.33))+toe*fade(u,0,.26)*(1-fade(u,.64,.98))
   // A guard driving off low support lands flatter than one braking
   // in a walk. Anticipate the next half beat of forward acceleration.
   const coming=fade(f.speed+.13*max(0,f.forward*(f.ax*sin(f.yaw)+f.az*cos(f.yaw))),1.58,2.64)
   const heel=clamp(-(.079+.102*scale)*f.forward,-.198,.065)*f.move*(1-max(run,coming)*(1-.17*scale))
   q.tilt+=heel*fade(u,.74,.97)
   const roll=scale*(1-run*.14)
   if(roll>.001){
    // Continue the angular velocity of the toe rocker into swing.
    // A flat derivative here locks a straight knee for one frame.
    const off=q.fromRoll+q.unload*min(.186,u)*1.62
    const swept=mix(off,toe,fade(u,.024,.2))
    const received=mix(swept,heel,fade(u,.637,.952))
    q.tilt=mix(q.tilt,received,roll)
   }
   q.rollBy=(1-fade(u,.02,.32))*q.lastRoll+fade(u,.74,.974)
   // A retargeted ankle does not describe a symmetric arc. Let it
   // trail the knee, pass the stance leg and extend before heel strike.
   // The metatarsal pivot is applied later in align(), only once.
   if(scale>.001){
    const sn=sin(q.yaw),cs=cos(q.yaw),home=a.position
    const z=(q.x-home.x)*sn+(q.z-home.z)*cs
    const measure=pose[side+2]*a.scale.x*f.length
    const advance=measure-z-rocker(q,a.scale.x)-.011*run*fade(u,.64,.91)+.01*run*(1-fade(u,.04,.43))
    const track=scale*fade(u,0,.29-.067*run)*(1-fade(u,.66+.18*run,.994))
    const correction=track*clamp(advance,-.19,.19)
    q.x+=correction*sn;q.z+=correction*cs
   }
   q.rise=(.029+.021*run)*air + max(0,lift*.91-.109*abs(sin(q.tilt)))*air
   q.rise*=.56+.44*f.move
   q.rise+=swell*((1-scale)*.016+q.highest+.54*abs(q.landing))
   q.rise+=swell*f.stepUp
   // The sole-to-ankle lever already lifts the heel during toe-off.
   // Record desired ankle height, not an additional vertical offset.
   q.follow=scale
   q.airY=lift*a.scale.y*(.91-.128*run)*(1-.112*run*fade(u,.46,.77))
   q.heightGain=fade(u,0,.22-.018*run)*(1-fade(u,.69,1))
   q.minRise=(.016+.011*run)*air
   q.extraRise=swell*(q.highest+.54*abs(q.landing)+f.stepUp)
   q.weight=0;q.grip=false
   if(u>=1){
    // The heel often reached the ground between two display samples.
    // Carry that part of the step into loading, also on a slow device.
    const overlap=clamp((f.tick-q.at-q.span)/f.rate,0,dt)
    q.x=q.toX;q.z=q.toZ;q.yaw=q.toYaw
    q.rise=0;q.follow=0;q.plantTime=clock-overlap;q.swing=false;q.grip=true
    q.tilt=heel*(1-fade(overlap,0,.061+.05*f.track*(1-run)))
    q.landing=heel;q.weight=1;q.lastRoll=1;q.rollBy=1
    f.load=min(1,f.load+.32+.65*run)
    f.land=q.j;f.footfalls++
    footfall(a,a.legs[i],dist)
   }
  }else{
   const remain=q.at+2-f.tick
   const peel=f.track*(1-run)*clamp(f.forward,0,1)
   const time=.253+.107*peel+.189*run+.011*peel*fade(f.speed,1.13,1.43)
   const u=f.moving&&q.at>=-1&&!q.finish?clamp(1-remain/time,0,1):0
   const force=u*u*(3-2*u-(peel*1.31+1.34*run)*(1-u))
   q.tilt=(q.landing||0)*(1-fade(clock-q.plantTime,0,.061+.05*f.track*(1-run)))
   q.rollEnd=(.393+.414*run+.096*peel)*clamp(f.forward,-.61,1)
   q.tilt+=force*q.rollEnd
   q.rollBy=q.lastRoll=1
   q.weight=1-.69*force
   q.rise=0;q.grip=true
  }
  // Ease off the generic rocker on gentle walks when the captured
  // heel is still low. Follow each side of the take independently.
  if(f.track>.01&&q.tilt>0&&(!q.swing||q.phase<.235)&&!q.finish){
   const gait=f.track*(1-run)*fade(f.speed,.43,.85)*(1-fade(f.speed,1.07,1.42))
   const level=(1-fade(abs(f.slope),.035,.18))*(1-fade(abs(f.turn),.24,1.13))
   const phase=q.swing?1-fade(q.phase,.045,.235):1
   const heel=(max(0,pose[side+3]-.376)*.89+.021)*fade(q.tilt,0,.17)
   const weight=.44*gait*level*phase*fade(f.tick,1.76,3.6)
   q.tilt+=weight*(min(q.tilt,heel)-q.tilt)
  }
 }
 const angles=new T.Euler(),basis=new T.Matrix4(),point=new V()
 const across=new V()
 // Eight perimeter witnesses certify a locally planar footprint. Body
 // centres on the flat parade grounds and sloping triangles then need
 // no extra terrain lookups for each hull vertex. At a ridge or step
 // we fall back to the actual sole, including tread channels.
 const witnesses=[-1,0,1,0,0,-1,0,1,-1,-1,1,1,-1,1,1,-1]
 function isFlatPatch(x,z,y,level,gx,gz){
  for(let k=0;k<witnesses.length;k+=2){
   const u=.272*witnesses[k],v=.272*witnesses[k+1]
   if(abs(floor(x+u,z+v,y)-level-gx*u-gz*v)>.00027)return false
  }
  return true
 }
 function support(a,q,i,x,z,r,sx,sy,sn,cs,rise,bank,len,far){
  const home=a.position,base=floor(x,z,home.y)
  const gx=(sn*rise+cs*bank)/(2*len),gz=(cs*rise-sn*bank)/(2*len)
  const A=r[1]*sy,B=r[5]*sy,C=r[9]*sy
  const j=q.j
  let low=-Infinity,level=base
  if(isFlatPatch(x,z,home.y,base,gx,gz)){
   const points=a.human.soles[i]
   const X=(gx*r[0]+gz*r[2])*sx-A
   const Y=(gx*r[4]+gz*r[6])*sx-B
   const Z=(gx*r[8]+gz*r[10])*sx-C
   for(let k=0;k<points.length;k++){
    const t=points[k]
    low=max(low,X*t[0]+Y*t[1]+Z*t[2])
   }
   low+=base-X*.105*j-Y*.128-Z*.01
  }else{
   const points=a.human.outsole
   const narrow=far&&q.swing&&q.rise>.12
   const stride=narrow?12:3
   for(let k=0;k<points.length;k+=stride){
    const u=points[k]*j,v=points[k+1],w=points[k+2]
    const X=x+(r[0]*u+r[4]*v+r[8]*w)*sx
    const Z=z+(r[2]*u+r[6]*v+r[10]*w)*sx
    let ground=floor(X,Z,home.y)
    if(ground-base>.302)ground=base
    const bottom=ground-(A*u+B*v+C*w)
    if(bottom>low){low=bottom;level=ground}
   }
  }
  q.supportY=level;q.floorY=base;q.bottom=low+.0012
 }
 const thigh=.365,calf=hypot(.407,.01),span=thigh+calf,offset=atan2(.01,.407)
 // Arc length is the integral of the distance from the ankle to the
 // ground. As a shoe rolls, the supporting vertex moves from heel to
 // metatarsal to toe. Use its real profile instead of one fixed lever.
 // The two mirrored hulls have the same profile along the shoe.
 const profileBySole=new WeakMap()
 const footTurn=new T.Matrix4(),cant=new T.Quaternion(),hingeAxis=new V(1,0,0)
 function treadProfile(soles){
  if(profileBySole.has(soles))return profileBySole.get(soles)
  const height=new Float32Array(165),arc=new Float32Array(165)
  for(let k=0;k<height.length;k++){
   const turn=(k-59)*.01,s=sin(turn),c=cos(turn)
   let radius=0
   for(const p of soles[0])radius=max(radius,(p[2]-.01)*s-(p[1]-.128)*c)
   height[k]=radius
   if(k)arc[k]=arc[k-1]+.005*(height[k]+height[k-1])
  }
  const curve={height,arc}
  profileBySole.set(soles,curve)
  return curve
 }
 // Use one eased turn for both orientation and displacement. A settled
 // foot must not scrub back and forth when the raw tilt crosses zero.
 function footAngle(q){
  const raw=clamp(q.tilt,-.57,1.034)
  const x=abs(raw)
  if(q.rollBy<=0)return raw
  const u=.02/max(x,.02)
  const k=1-u*u
  const rotation=x*k*sqrt(k)
  return mix(raw,raw<0?-rotation:rotation,q.rollBy)
 }
 function rocker(q,sx){
  if(!q.rollBy){q.across=0;return 0}
  const angle=footAngle(q),u=angle*100+59,i=Math.floor(u),t=u-i
  const {arc,height}=q.profile
  const advance=mix(arc[i],arc[i+1],t)-arc[59]
  const climb=mix(height[i],height[i+1],t)-height[59]
  // First rotate about the shoe's local axis, then resolve the
  // displacement along and across the bank of the ground.
  q.across=-sin(q.bank)*climb*q.rollBy*sx
  return (cos(q.pitch)*advance+sin(q.pitch)*cos(q.bank)*climb)*q.rollBy*sx
 }
 function align(a,f,q,i,adjustedX,adjustedZ){
  const sx=a.scale.x,sy=a.scale.y,j=q.j,home=a.position
  const locked=q.grip&&abs(q.tilt)<1e-6
  const facing=q.yaw,cs=cos(facing),sn=sin(facing)
  const correction=adjustedX!==undefined
  let x=correction?adjustedX:q.x,z=correction?adjustedZ:q.z
  const cache=locked&&q.cached&&q.sampleX===x&&q.sampleZ===z&&q.footYaw===facing&&
   abs(q.floorY-floor(x,z,home.y))<.00001
  if(!cache){
   const len=.086
   let rise=floor(x+sn*len,z+cs*len,home.y)-floor(x-sn*len,z-cs*len,home.y)
   let bank=floor(x+cs*len,z-sn*len,home.y)-floor(x-cs*len,z+sn*len,home.y)
   if(abs(rise)>.114)rise=0
   if(abs(bank)>.096)bank=0
   const pitch=-atan(rise*sx/(2*len*sy))
   const roll=atan(bank*sx*cos(pitch)/(2*len*sy))
   q.pitch=pitch;q.bank=roll
   // A rolling foot pivots on the heel or metatarsals instead of rotating
   // through the floor about the ankle. The anchor itself never moves.
   // A tread ending under the toe cannot carry a full push. Compare
   // each sample against the local plane. A continuous incline still
   // permits a roll, a curved patch less so, a step edge none at all.
   if(q.grip&&abs(q.tilt)>.00001){
    const centre=floor(x,z,home.y)
    const front=floor(x+.236*sn,z+.236*cs,home.y)-centre
    const rear=floor(x-.14*sn,z-.14*cs,home.y)-centre
    const side=.088
    const inner=floor(x+side*cs,z-side*sn,home.y)-centre
    const outer=floor(x-side*cs,z+side*sn,home.y)-centre
    const curl=max(abs(front-.236*rise/(2*len)),abs(rear+.14*rise/(2*len)),abs(inner+outer))
    const edge=front>.093||rear>.093||q.tilt>0&&front<-.093||q.tilt<0&&rear<-.093
    const unload=edge?0:1-.94*fade(curl,.001,.012)
    q.tilt*=unload
    if(q.rollEnd)q.rollEnd*=unload
   }
   const pivot=rocker(q,sx)
   if(!correction){x+=sn*pivot+cs*q.across;z+=cs*pivot-sn*q.across}
   const swing=sin(q.phase*Math.PI)
   const turn=footAngle(q)
   const vert=roll*(1-.43*swing)
   const slope=pitch*(1-.42*swing)
   const r=basis.makeRotationFromEuler(angles.set(slope,facing,vert,'YXZ')).elements
   if(turn)basis.multiply(footTurn.makeRotationX(turn))
   q.inclined=slope;q.turn=turn
   const far=home.distanceToSquared(c.position)>900
   support(a,q,i,x,z,r,sx,sy,sn,cs,rise,bank,len,far)
   q.angleX=slope+turn;q.angleZ=vert;q.cached=locked
   q.sampleX=x;q.sampleZ=z;q.footYaw=facing
  }else{x=q.sampleX;z=q.sampleZ}
  q.ground=q.floorY-home.y
  const dx=x-home.x,dz=z-home.z
  const cy=cos(a.rotation.y),ss=sin(a.rotation.y)
  q.localX=(cy*dx-ss*dz)/sx;q.localZ=(ss*dx+cy*dz)/sx
  q.angle=angle(q.yaw-a.rotation.y)
  q.Q.setFromEuler(angles.set(q.inclined,q.angle,q.angleZ,'YXZ'))
  if(q.turn)q.Q.multiply(cant.setFromAxisAngle(hingeAxis,q.turn))
  q.incline=-q.pitch
  // Interpolate the foot's travel over a riser. Adding an already
  // elevated swing path on top of a newly sampled stair produces a pop.
  if(q.swing&&q.follow>.001&&!correction){
   const lifted=max(0,q.bottom-q.supportY-.128*sy)
   q.rise=mix(q.rise,q.minRise+max(0,q.airY-lifted-q.minRise)*q.heightGain+q.extraRise,q.follow)
  }
  const clearance=q.swing?max(0,q.rise+clamp(q.trackY-q.supportY,-.26,.26)):0
  q.high=(q.bottom-home.y+clearance)/sy
  q.ankle.set(q.localX,q.high,q.localZ)
 }
 function tick(a,dt,travel,dist){
  const h=a.human,f=h.feet,m=advance(a,dt,travel)
  for(let i=0;i<2;i++)transfer(a,m,a.legs[i].step,dt,i,dist)
  const first=a.legs[0].step,second=a.legs[1].step
  if(f.crawl>.005){
   // Keep the ball of the foot behind the knee. Rotate about the
   // metatarsals on support, lift and roll the toes during transfer.
   for(const q of [first,second]){
    q.tilt=mix(q.tilt,.815-.25*sin(Math.PI*q.phase),f.crawl)
    q.rollBy=mix(q.rollBy,1,f.crawl)
   }
  }
  if(first.swing&&second.swing)f.flight=clamp(min(first.rise,second.rise)/.046,0,1)
  if(!first.swing&&!second.swing){
   if(!f.moving||f.adjusting){
    f.adjusting=false;f.settled=true
    const i=settle(a,f)
    if(i>=0&&clock-f.lastStep>.183&&!f.turning&&f.speed<.12){
     f.settled=false;f.adjusting=true;f.first=i;f.next=1
     f.tick=0;f.rate=2.86
     begin(a,f,i,0,true)
    }
   }
  }
  if(f.settled){
   f.rest+=dt
   if(f.rest>.26)f.move=0
  }else f.rest=0
  for(let i=0;i<2;i++)align(a,f,a.legs[i].step,i)
  return m
 }
 const inv=new T.Quaternion(),legAxis=new V(),hinge=new V(),down=new V(),matrix=new T.Matrix4()
 const local=new V(),footQ=new T.Quaternion(),legOffsets=[new V(),new V()]
 const upLeg=new V(),arcUp=new V(),outward=new V(),padCentre=new V()
 // Intersect the sphere of possible knee positions with the ground plane.
 // If the proposed knee pad goes below grade, roll the knee outward along
 // the two-bone solution circle without changing shin length or heel.
 function padLimit(a,hip,axis,bend,j){
  const root=a.root,p=a.position
  const up=upLeg.set(0,1,0).applyQuaternion(inv)
  const centre=padCentre.copy(hip.position).addScaledVector(axis,thigh*bend)
  const radius=thigh*sqrt(max(0,1-bend*bend))
  if(radius<.002)return
  const sy=a.scale.y,cs=cos(a.rotation.y),sn=sin(a.rotation.y)
  const base=root.position.y+centre.dot(up)
  const normal=arcUp.copy(up).addScaledVector(axis,-up.dot(axis))
  const size=normal.length()
  if(size<.031)return
  normal.multiplyScalar(1/size)
  outward.crossVectors(normal,axis)
  if((outward.x*cos(root.rotation.y)+outward.z*sin(root.rotation.y))*j<0)outward.negate()
  for(let it=0;it<2;it++){
   const v=local.copy(centre).addScaledVector(hinge,radius).applyQuaternion(root.quaternion).add(root.position)
   const px=p.x+a.scale.x*(cs*v.x+sn*v.z),pz=p.z+a.scale.x*(cs*v.z-sn*v.x)
   const level=(floor(px,pz,p.y)-p.y)/sy+.122
   if(v.y>=level-.0005)return
   const vertical=clamp((level-base)/(size*radius),-.9999,.9999)
   hinge.copy(normal).multiplyScalar(vertical).addScaledVector(outward,sqrt(max(0,1-vertical*vertical)))
  }
 }
 function solve(a,l,q,i,f,m){
  const {hip,knee,boot}=l
  const root=a.root,j=l.j
  const delta=local.copy(q.ankle).sub(root.position).applyQuaternion(inv).sub(hip.position)
  const d=clamp(delta.length(),.148,span-.0001)
  const axis=down.copy(delta).normalize()
  // Knee poles follow the motion-capture knee plane while the heel stays
  // constrained. The upper and lower bone lengths are never rescaled.
  const support=m.cycle[22+12*i]
  const pole=root.rotation.y+clamp(angle(q.angle-root.rotation.y),-.63,.63)*.35+
   j*(.063+.064*f.knee)+clamp((support-.102*j)*1.12,-.104,.104)*f.move
  hinge.set(sin(pole),0,cos(pole)).applyQuaternion(inv)
  const side=across.crossVectors(hinge,axis)
  if(side.lengthSq()<1e-6)side.set(1,0,0)
  side.normalize()
  hinge.crossVectors(axis,side).normalize()
  const bend=clamp((thigh*thigh+d*d-calf*calf)/(2*thigh*d),-1,1)
  if(f.crawl>.003||f.knee>.16||f.seat>.31){
   padLimit(a,hip,axis,bend,j)
   side.crossVectors(hinge,axis).normalize()
  }
  legAxis.copy(axis).multiplyScalar(-bend).addScaledVector(hinge,-sqrt(1-bend*bend))
  hinge.crossVectors(side,legAxis)
  hip.quaternion.setFromRotationMatrix(matrix.makeBasis(side,legAxis,hinge)).normalize()
  knee.rotation.set(Math.acos(clamp((d*d-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1))+offset,0,0)
  boot.quaternion.copy(root.quaternion).multiply(hip.quaternion).multiply(knee.quaternion).invert().multiply(q.Q)
  if(q.grip)q.bendError=knee.rotation.x-offset-m.cycle[21+12*i]
  l.planted=q.grip?q:null
  l.sole=q.rise+q.ground+.0012
  const pad=a.footShade[i]
  pad.position.set(q.localX+.046*sin(q.angle),q.ground/a.scale.y+.013,q.localZ+.046*cos(q.angle))
  const dim=1-.73*fade(q.rise,.024,.21)
  pad.scale.set(.322*dim,.541*dim,1)
  pad.rotation.set(-Math.PI*.5,0,q.angle)
  pad.quaternion.premultiply(footQ.setFromEuler(angles.set(q.pitch,q.angle,q.bank,'YXZ')))
 }
 function fit(a,dt){
  const h=a.human,f=h.feet,root=a.root
  const p=root.position
  let ceiling=.97
  for(let i=0;i<2;i++){
   const l=a.legs[i],q=l.step
   const r=legOffsets[i].copy(l.hip.position).applyQuaternion(root.quaternion)
   const dx=q.localX-r.x-p.x,dz=q.localZ-r.z-p.z
   const horizontal=hypot(dx,dz)
   // Pull the hip towards an overloaded stance. An airborne foot can
   // shorten its reach. Never recenter a loaded foot to solve the reach.
   if(horizontal>.45&&q.grip){
    const w=min(.09,(horizontal-.45)*.62)/horizontal
    p.x+=dx*w;p.z+=dz*w
   }
  }
  for(let i=0;i<2;i++){
   const q=a.legs[i].step,r=legOffsets[i]
   const dx=q.localX-r.x-p.x,dz=q.localZ-r.z-p.z
   const planar=dx*dx+dz*dz
   const limit=sqrt(max(.038,(span-.004)**2-planar))
   if(q.grip)ceiling=min(ceiling,q.high-r.y+limit)
  }
  // Damped pelvis travel prevents a change of support from snapping the
  // spine upward. The lower contact always has authority over extension.
  const sy=a.scale.y,altitude=a.position.y
  // Smooth the centre of gravity in world space. The physics root may
  // cross a stair edge in one tick. Its vertical jump is not a hip jump.
  const previous=(f.bodyWorld-altitude)/sy
  let target=min(p.y,ceiling)
  if(f.track>.01){
   // Match the knee angle of the weight-bearing captured leg. Near
   // double support, bias the transfer towards the new heel. The solved
   // stance remains anchored even when the pelvis cannot reach that pose.
   let weight=0,sum=0
   for(let i=0;i<2;i++){
    const q=a.legs[i].step,r=legOffsets[i]
    if(!q.grip)continue
    const row=16+12*i,cycle=h.motion.cycle
    const s=max(.03,cycle[row+7])*q.weight
    const bend=clamp(cycle[row+5],.21,1.65)
    const reachSq=thigh*thigh+calf*calf+2*thigh*calf*cos(bend)
    const dx=q.localX-r.x-p.x,dz=q.localZ-r.z-p.z
    const height=q.high-r.y+sqrt(max(.16,reachSq-dx*dx-dz*dz))
    sum+=s*height;weight+=s
   }
   if(weight>0)target+=clamp(sum/weight-target,-.021,.064)*f.track*(.81-.53*f.dash)*fade(weight,.05,.48)
  }
  for(let i=0;i<2;i++){
   const q=a.legs[i].step,r=legOffsets[i]
   if(!q.swing||q.phase<.53||q.toX==null)continue
   const t=(1-q.phase)*q.span/f.rate
   const vx=a.position.x+f.vx*t,vz=a.position.z+f.vz*t
   const dx=q.toX-vx,dz=q.toZ-vz,cs=cos(a.rotation.y),sn=sin(a.rotation.y)
   const x=(cs*dx-sn*dz)/a.scale.x-r.x-p.x,z=(cs*dz+sn*dx)/a.scale.z-r.z-p.z
   const base=(floor(q.toX,q.toZ,altitude)-altitude)/sy
   const cap=base+.128-r.y+sqrt(max(.19,(span-.008)**2-x*x-z*z))
   target=mix(target,min(target,cap),fade(q.phase,.55,.95))
  }
  const gain=1-Math.exp(-dt*(f.knee>.08||f.seat>.05||f.crawl>.05?27:21))
  const lowering=f.down||f.sitting||f.crawl>.004?1.86:1.34
  const rising=f.knee>.03||f.seat>.03||f.crawl>.05?1.63:1.05
  const uphill=clamp(f.slope*f.speed,-.97,.97)
  f.bodyY=min(ceiling,previous+clamp((target-previous)*gain,(-lowering+min(0,uphill))*dt,(rising+max(0,uphill))*dt))
  p.y=max(.243,f.bodyY)
  f.bodyWorld=altitude+p.y*sy
  inv.copy(root.quaternion).invert()
  for(let i=0;i<2;i++){
   const leg=a.legs[i]
   const q=leg.step
   if(q.swing){
    const hip=legOffsets[i].add(p),pt=q.ankle
    // Fit the free leg to the measured knee arc. A tall sole and a
    // longer step otherwise hold a straight knee until the ankle clears
    // the rear of the body, then force the knee to pop forward.
    const spare=span-.005-.025*sin(Math.PI*q.phase)**2
    const angleOffset=q.bias*(1-fade(q.phase,0,.242+.068*f.dash))
    const knee=clamp(h.motion.cycle[21+12*i]+angleOffset,.19,1.91)
    const recorded=sqrt(thigh*thigh+calf*calf+2*thigh*calf*cos(knee))
    const blendKnee=q.follow*(1-f.dash)*(1-fade(q.phase,.08,.31))
    const match=q.follow*fade(q.phase,0,.067+.11*f.dash)*(1-fade(q.phase,.58+.257*f.dash,.89+.109*f.dash))
    const requested=min(spare,pt.distanceTo(hip))
    // Ease from the joint configuration actually reached. Easing
    // from a fully straight leg creates a second, late take-off.
    const connection=match>.0001&&recorded<requested?mix(requested,recorded,match):spare
    const reach=mix(connection,recorded,blendKnee)
    const x=pt.x-hip.x,z=pt.z-hip.z
    // Project the free ankle toward the hip. Near mid-swing the
    // available horizontal component can approach zero. Share the
    // correction smoothly with vertical lift instead of snapping
    // sideways when the ankle passes below the knee.
    const d=hypot(x,z),extra=max(0,d*d+(pt.y-hip.y)**2-reach*reach)
    const width=.19
    const scale=sqrt(max(.2,1-extra/(d*d+width*width+.7*extra)))
    const stop=min(reach-.001,d*scale)
    if(d>stop){
     const back=min(1,stop/d)
     const u=hip.x+back*x,v=hip.z+back*z
     // IK can shorten the free leg's horizontal reach. The earlier
     // terrain samples then describe a different part of the hillside.
     // Transform back to world space and re-sample the final footprint.
     const cs=cos(a.rotation.y),sn=sin(a.rotation.y)
     const X=a.position.x+u*a.scale.x*cs+v*a.scale.z*sn
     const Z=a.position.z-u*a.scale.x*sn+v*a.scale.z*cs
     align(a,f,q,i,X,Z)
    }
    const range=sqrt(max(.001,reach**2-(pt.x-hip.x)**2-(pt.z-hip.z)**2))
    pt.y=q.high=max(pt.y,hip.y-range)
   }
   solve(a,leg,q,i,f,h.motion)
  }
 }
 return {reset,velocity,tick,fit}
}
