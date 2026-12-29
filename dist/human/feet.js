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
   x:p.x,y:p.y,z:p.z,yaw,lastYaw:yaw,first:0,tick:0,phase:0,beat:0,step:0,rate:1.86,
   moving:false,settled:true,move:0,dash:0,flight:0,bearing:0,load:0,width:.123,
   turning:false,turn:0,adjusting:false,speed:0,side:0,forward:0,back:false,
   slope:0,cross:0,rise:0,vx:0,vz:0,ax:0,az:0,lift:0,knee:0,seat:0,crawl:0,
   stop:true,intent:false,prep:0,reset:false,rest:0,lastStep:-5,carry:0,land:0,
   lastAction:-5,footfalls:0,bodyY:.848,rebound:0,stepUp:0,air:false,clock:0,backRunWeight:0
  }
  for(const leg of a.legs){
   const j=leg.j,x=j*f.width*a.scale.x,z=-j*.048
   const q=leg.step={j,x:p.x+cos(yaw)*x+sin(yaw)*z,z:p.z+cos(yaw)*z-sin(yaw)*x,
    capture:{a:null,b:null,mix:0,yaw},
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
  const h=a.human
  let f=h.feet
  if(!f||f.air||a.paceState!==f||hypot(a.position.x-f.x,a.position.z-f.z)>.62)f=reset(a)
  const requested=hypot(x,z),yaw=a.rotation.y
  const backwards=x*sin(yaw)+z*cos(yaw)<-.55*requested
  // Increase resolved travel for running requests. A slow patrol, stop,
  // reload or crouch still receives the original movement request.
  const boost=h.pilotGait&&!duck&&a.duck<.14&&clock>=a.magTime
   ?1+(backwards?.15:.32)*fade(requested,1.74,2.7):1
  const want=requested*boost
  x*=boost;z*=boost
  const request=want>.105&&!a.high
  if(!request)x=z=0
  // Weight transfer starts before travel. A short phase is retained when
  // reversing to prevent a sequence of tiny stops between adjacent goals.
  if(request&&!f.intent){
   if(f.speed<.19&&f.settled){
    f.prep=.075+.042*h.load
    const clip=backwards?'backFromIdle':'runFromIdle'
    const recorded=h.pilotGait&&want>2.24&&performance.clips[clip]
    performance.event(h,recorded?clip:'launch',1,recorded?1.85:2.06,recorded?.52:.73)
   }else f.prep=0
  }
  if(f.intent&&!request){
   f.prep=0
   if(f.speed>.49){
    const clip=f.back?'backToIdle':'runToIdle'
    const recorded=h.pilotGait&&f.speed>2.25&&performance.clips[clip]
    performance.event(h,recorded?clip:f.speed>2.25?'brake':'stop',1,1.89,recorded?.58:.91)
   }
  }
  if(h.pilotGait&&request&&f.intent&&!duck&&f.forward>.58){
   const previous=f.requestSpeed??0
   const transition=previous<1.95&&want>2.45&&f.speed>.65&&f.speed<2.3?'walkToRun':
    previous>2.45&&want>.85&&want<1.95&&f.speed>2.35?'runToWalk':null
   if(transition&&performance.clips[transition])performance.event(h,transition,1,2.05,.56)
  }
  f.intent=request;f.stop=!request
  f.requestSpeed=want;f.requestSide=x*cos(a.rotation.y)-z*sin(a.rotation.y)
  const factor=h.mass/84
  const accelerating=want>f.speed&&x*a.velocity+z*a.advance>=0
  let limit=(accelerating?7.8:10.8)/factor
  if(f.crawl>.1||f.knee>.67||f.seat>.3)limit*=.65
  if(f.prep>0){
   const pending=max(0,dt-f.prep)
   limit*=pending/dt
   f.prep-=dt
  }
  // Conserve momentum across turns and match the actor's individual load.
  const maxSpeed=(f.crawl>.24?.51:duck&&want<1.8?.88:h.pilotGait?5.05:4.34)*(1-.105*h.fatigue)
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
  q.toX=q.x;q.toZ=q.z;q.toYaw=q.yaw
  q.highest=0;q.landing=0;q.placing=true;q.finish=finish
  const travel=fade(f.speed,.18,1.05)
  // At take-off the measured speed may be low although the next
  // touchdown will already be a run. Predict its support time.
  const nextSpeed=clamp(f.requestSpeed,f.speed-2.1,f.speed+2.42)
  const flight=fade(nextSpeed,1.49,2.86)
  // Steps begin one beat apart. Limit swing overlap so a run keeps its
  // brief flight without suspending both boots for most of the stride.
  const flightShare=a.human.pilotGait&&f.forward>-.27?.22:.34
  q.span=finish?.87:mix(.78,.917,travel)+flightShare*mix(f.dash,flight,.91)
  if(at===0&&!finish)q.span=.93+.086*flight
  if(a.human.pilotGait&&!finish){
   const duration=performance.lockSwing(a.human.motion,i,q.capture)
   q.capture.yaw=a.rotation.y
   if(duration&&at>0){
    const shortest=flight>.6?1.02:.88
    const longest=.98+.19*flight
    q.span=mix(q.span,clamp(duration,shortest,longest),.68)
   }
  }
  q.g0=floor(q.x,q.z,a.position.y)
  q.drive=finish?.24:max(.16,min(1,f.speed/1.8+.09))
  q.run=f.dash;q.cached=false
  f.lastStep=clock;f.step++
  a.legs[i].planted=null
 }
 function predict(a,f,q,dt,u){
  const p=a.position,j=q.j
  const seconds=max(0,(q.span*(1-u))/f.rate)
  const anticipate=(.479-.145*f.dash)/f.rate
  const left=clamp(seconds+anticipate,.02,.79)
  const progress=f.stop||q.finish?0:1
  const forward=f.forward,side=f.side
  // Look ahead at the pelvis only during transfer. Hold the end of the
  // curve fixed from heel strike to toe release, even on a moving turn.
  const turn=clamp(f.turn*(seconds+.068),-.52,.52)
  const facing=a.rotation.y+f.bearing+turn
  const c=cos(facing),s=sin(facing)
  let x=j*f.width*a.scale.x,z=-j*.045*(1-f.move)
  const kneeling=max(f.knee,a.takeKnee?.88:0)
  z+=kneeling*(j>0?.199:-.258)
  z+=f.seat*.235
  if(f.crawl>.03)z-=.42*f.crawl
  const excess=max(0,(left-.22)*.63)
  const push=q.at===0&&f.tick<1.14?max(excess,.092):excess
  const vx=f.vx+clamp(f.ax*push,-.73,.73)
  const vz=f.vz+clamp(f.az*push,-.73,.73)
  // Laterally shuffling legs use a stagger so the moving boot can pass.
  const wide=fade(abs(side),.45,.97)*(1-f.dash*.78)
  z+=j*wide*.048
  let px=p.x+x*c+z*s+vx*left*progress,pz=p.z-x*s+z*c+vz*left*progress
  const reach=max(.25,seconds*f.speed+.39)
  const diff=hypot(px-p.x,pz-p.z)
  if(diff>reach){
   px=p.x+(px-p.x)*reach/diff;pz=p.z+(pz-p.z)*reach/diff
  }
  if(f.stop&&!q.finish){
   const brake=min(.27,f.speed*f.speed*.048)
   px+=f.vx*brake/max(.1,f.speed);pz+=f.vz*brake/max(.1,f.speed)
  }
  const yaw=facing+j*(.061+.032*(1-f.move))+.053*side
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
   const limit=.301-.153*abs(f.slope)+seconds*f.speed
   const d=hypot(dx,dz)
   if(d>limit){
    const k=fade(u,.60,.958)*(1-limit/d)
    q.toX-=k*dx;q.toZ-=k*dz
   }
  }
  const y=floor(q.toX,q.toZ,p.y)
  q.landing=clamp(y-q.g0,-.36,.36)
  if(u<.74){
   const curb=floor((q.fx+q.toX)*.5,(q.fz+q.toZ)*.5,p.y)
   q.highest=max(q.highest,clamp(curb-max(y,q.g0),0,.254))
  }
 }
 function settle(a,f){
  const p=a.position,yaw=a.rotation.y+f.bearing
  let score=.132,take=-1
  for(let i=0;i<2;i++){
   const q=a.legs[i].step,j=q.j
   let x=cos(yaw)*(q.x-p.x)-sin(yaw)*(q.z-p.z)
   let z=sin(yaw)*(q.x-p.x)+cos(yaw)*(q.z-p.z)
   const desired=-j*.045+(j>0?.199:-.258)*f.knee+.235*f.seat
   const diff=hypot(x-j*f.width*a.scale.x,z-desired)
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
  const t=f.turning||moving||f.prep>0
  f.move=mix(f.move,t?min(1,max(s/.74,abs(f.turn)/2.55)):0,curve)
  f.dash=mix(f.dash,fade(s,1.69,2.71)*(1-.29*max(0,-f.forward)),curve)
  f.width=mix(f.width,.129-.044*f.move-.021*f.dash+.087*abs(f.side)*f.move+.031*f.knee,curve)
  const ahead=floor(p.x+vx*.206,p.z+vz*.206,p.y)
  f.slope=mix(f.slope,clamp((ahead-p.y)/max(.115,.206*s),-.55,.55),curve)
  f.rise=ahead-p.y
  const m=performance.choose(h,a)
  // Measured travel and duration predict compatible stride and cadence.
  const stride=clamp(.5*m.metres*a.scale.y,.379,1.246)
  const native=2/m.duration
  const desired=.51*native+.49*s/stride
  const rate=clamp(desired,1.32+.53*fade(s,.85,1.36),2.22+1.15*fade(s,1.1,2.81))
  const guarded=max(rate,s/(.683+.46*f.dash))
  const turnRate=min(3.36,1.81+.53*abs(f.turn))
  const pickup=t&&f.tick<1.91?2.36+.875*fade(f.requestSpeed,.5,2.8):0
  const climb=fade(f.slope,.035,.20)
  const cadence=max(guarded*(1+(.13+.12*climb)*f.dash),f.turning?turnRate:0,pickup)
  f.rate=clamp(mix(f.rate,cadence,1-Math.exp(-dt*15)),max(1.32,s/1.188),4.08)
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
   if(!t&&f.moving){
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
   f.phase=((f.tick+f.first)*.5+.266-.071*f.dash)%1
  }
  a.stride=(f.tick+f.first)*Math.PI
  return performance.play(h,a,dt)
 }
 const swingPose=new Float32Array(2),lockedPose=new Float32Array(5)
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
   const recorded=h.pilotGait&&!q.finish&&q.capture.a
   const warp=recorded?blend:clamp(blend+delta,0,1)
   const v=pose[side]-q.j*.075
   const open=q.j*(.016+.052*abs(f.side))+.24*clamp(v,-.068,.068)
   q.yaw=mix(q.start,q.toYaw,blend)
   q.x=mix(q.fx,q.toX,warp)+swell*open*cos(q.yaw)
   q.z=mix(q.fz,q.toZ,warp)-swell*open*sin(q.yaw)
   if(recorded){
    performance.lockedSwing(m,q.capture,i,u,lockedPose)
    q.capture.flex=lockedPose[4]
    const envelope=fade(u,0,.15)*(1-fade(u,.82,1))
    const x=clamp(lockedPose[2],-.104,.104)*envelope*.62
    const z=clamp(lockedPose[3],-.22,.22)*envelope*.62
    const yaw=q.capture.yaw
    q.x=mix(q.fx,q.toX,warp)+a.scale.x*(cos(yaw)*x+sin(yaw)*z)
    q.z=mix(q.fz,q.toZ,warp)+a.scale.z*(cos(yaw)*z-sin(yaw)*x)
   }
   const lift=clamp(pose[side+1]+pose[13]-.067,0,.443)
   const curl=clamp(pose[side+3]-.376,-.64,1.25)
   const toe=(.46+.39*run)*curl*(.28+.72*abs(f.forward))*f.move
   q.tilt=q.fromRoll*(1-fade(u,0,.33))+toe*fade(u,0,.26)*(1-fade(u,.64,.98))
   const heel=clamp(-.079*f.forward,-.136,.065)*f.move*(1-run)
   q.tilt+=heel*fade(u,.74,.97)
   q.rollBy=(1-fade(u,0,.27))*q.lastRoll
   q.rise=(.029+.021*run)*air + max(0,lift*.91-.109*abs(sin(q.tilt)))*air
   q.rise*=.56+.44*f.move
   q.rise+=swell*(.016+q.highest+.54*abs(q.landing))
   q.rise+=swell*f.stepUp
   if(h.pilotGait){
    // Retimed recorded sole clearance already excludes the ankle's
    // rotation around the toe. Terrain and foot roll are solved separately.
    if(!recorded)performance.swingPose(m,i,u,swingPose)
    const source=recorded?lockedPose:swingPose
    const weight=fade(f.speed,1.25,2.2)
    const sprint=fade(f.speed,3.3,4.32)
    const clearance=mix(.137,.21,sprint)
    const rise=clearance*Math.tanh(source[0]/clearance)
    const lip=max(q.highest,f.stepUp,max(0,abs(q.landing)-.103)*.3)
    const gripTransfer=q.fromRoll*(1-fade(u,0,.33))+heel*fade(u,.74,.97)
    const capturedTilt=gripTransfer+clamp(source[1],-.49,.52)*f.move
    q.tilt=mix(q.tilt,capturedTilt,weight)
    const runRise=air*.027+rise
    const walkRise=air*(.026+max(0,lift-.12*abs(sin(q.tilt)))*.64)
    q.rise=mix(walkRise,runRise,weight)*(.56+.44*f.move)+swell*lip
   }
   q.weight=0;q.grip=false
   if(u>=1){
    q.x=q.toX;q.z=q.toZ;q.yaw=q.toYaw
    q.rise=0;q.plantTime=clock;q.swing=false;q.grip=true
    q.landing=heel;q.weight=1;q.lastRoll=1;q.rollBy=1
    f.load=min(1,f.load+.32+.65*run)
    f.land=q.j;f.footfalls++
    footfall(a,a.legs[i],dist)
   }
  }else{
   const remain=q.at+2-f.tick
   const releasing=f.moving&&q.at>=-1&&!q.finish
   let force=releasing?1-fade(remain,0,.235+.12*run):0
   if(h.pilotGait&&releasing){
    // When acceleration takes the hips past the stance ankle before the
    // scheduled release, roll onto the toe instead of dropping the hips.
    // The forefoot still owns its world contact through toe-off.
    const back=((a.position.x-q.x)*f.vx+(a.position.z-q.z)*f.vz)/max(.15,f.speed)
    const reach=fade(back,.29,.51)*fade(f.speed,1.45,2.55)
    const opposite=a.legs[1-i].step
    const progress=clamp((f.tick-opposite.at)/opposite.span,0,1)
    force=max(force,reach*fade(progress,.38,.65)*max(0,f.forward))
   }
   q.tilt=(q.landing||0)*(1-fade(clock-q.plantTime,0,.061))
   q.tilt+=force*(.393+.39*run)*clamp(f.forward,-.61,1)
   q.rollBy=q.lastRoll=1
   q.weight=1-.69*force
   q.rise=0;q.grip=true
  }
 }
 const angles=new T.Euler(),basis=new T.Matrix4(),point=new V()
 const flatBasis=new T.Matrix4()
 const groundAxis=new V(),up=new V(),across=new V()
 const thigh=.365,calf=hypot(.407,.01),span=thigh+calf,offset=atan2(.01,.407)
 // Pitch and bank around the *world* imprint. On stairs do not rotate a
 // boot to the impossible normal of two adjacent treads.
 function soleHeight(a,q,i,x,z,y,r){
   const sx=a.scale.x,sy=a.scale.y,j=q.j,home=a.position
   const points=a.human.soles[i]
   let low=-Infinity
   // Exact rigid support hull under the near boot. Reuse the answer
   // throughout flat support. Further away only probe the extreme profile.
   const far=home.distanceToSquared(c.position)>400
   const spacing=far?5:q.swing&&q.rise>.115?3:1
   for(let k=0;k<points.length;k+=spacing){
    const d=points[k],x0=d[0]-.105*j,y0=d[1]-.128,z0=d[2]-.01
    const height=(r[1]*x0+r[5]*y0+r[9]*z0)*sy
    const X=x+(r[0]*x0+r[4]*y0+r[8]*z0)*sx
    const Z=z+(r[2]*x0+r[6]*y0+r[10]*z0)*sx
    const ground=floor(X,Z,home.y)
    // Edges more than one safe step above the support are obstructions.
    low=max(low,(ground-y>.302?y:ground)-height)
   }
   return low
 }
 function align(a,f,q,i){
  const sx=a.scale.x,sy=a.scale.y,j=q.j,home=a.position
  const locked=q.grip&&abs(q.tilt)<1e-6
  const facing=q.yaw,cs=cos(facing),sn=sin(facing)
  let x=q.x,z=q.z
  const cache=locked&&q.cached&&q.sampleX===x&&q.sampleZ===z&&q.footYaw===facing
  if(!cache){
   const y=floor(x,z,home.y)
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
   const swing=sin(q.phase*Math.PI)
   const turn=clamp(q.tilt,-.57,1.034)
   const vert=roll*(1-.43*swing)
   const slope=pitch*(1-.42*swing)
   const Y=slope+turn
   const r=basis.makeRotationFromEuler(angles.set(Y,facing,vert,'YXZ')).elements
   if(a.human.pilotGait&&q.grip&&turn!==0){
    // Keep the contact rim in place when the boot rolls. Use the
    // actual sole and both rotations, including sideways slopes.
    const flat=flatBasis.makeRotationFromEuler(angles.set(slope,facing,vert,'YXZ')).elements
    let low=Infinity,dx=0,dz=0
    for(const d of a.human.soles[i]){
     const u=d[0]-.105*j,v=d[1]-.128,w=d[2]-.01
     const height=v*cos(turn)-w*sin(turn)
     if(height>=low)continue
     low=height
     dx=(flat[0]-r[0])*u+(flat[4]-r[4])*v+(flat[8]-r[8])*w
     dz=(flat[2]-r[2])*u+(flat[6]-r[6])*v+(flat[10]-r[10])*w
    }
    x+=dx*sx;z+=dz*sx
   }else{
    const edge=q.tilt>0?.164:-.09
    const pivot=(.128*sin(q.tilt)+edge*(1-cos(q.tilt)))*q.rollBy*sx*fade(abs(q.tilt),.062,.184)
    x+=sn*pivot;z+=cs*pivot
   }
   const low=soleHeight(a,q,i,x,z,y,r)
   q.angleX=Y;q.angleZ=vert
   q.floorY=y;q.bottom=low+.0012;q.cached=locked&&home.distanceToSquared(c.position)<=400
   q.sampleX=x;q.sampleZ=z;q.footYaw=facing
  }else{x=q.sampleX;z=q.sampleZ}
  q.ground=q.floorY-home.y
  const dx=x-home.x,dz=z-home.z
  const cy=cos(a.rotation.y),ss=sin(a.rotation.y)
  q.localX=(cy*dx-ss*dz)/sx;q.localZ=(ss*dx+cy*dz)/sx
  q.angle=angle(q.yaw-a.rotation.y)
  q.Q.setFromEuler(angles.set(q.angleX,q.angle,q.angleZ,'YXZ'))
  q.incline=-q.pitch
  q.high=(q.bottom-home.y+q.rise)/sy
  q.ankle.set(q.localX,q.high,q.localZ)
 }
 function tick(a,dt,travel,dist){
  const h=a.human,f=h.feet,m=advance(a,dt,travel)
  for(let i=0;i<2;i++)transfer(a,m,a.legs[i].step,dt,i,dist)
  const first=a.legs[0].step,second=a.legs[1].step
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
  legAxis.copy(axis).multiplyScalar(-bend).addScaledVector(hinge,-sqrt(1-bend*bend))
  hinge.crossVectors(side,legAxis)
  hip.quaternion.setFromRotationMatrix(matrix.makeBasis(side,legAxis,hinge)).normalize()
  knee.rotation.set(Math.acos(clamp((d*d-thigh*thigh-calf*calf)/(2*thigh*calf),-1,1))+offset,0,0)
  boot.quaternion.copy(root.quaternion).multiply(hip.quaternion).multiply(knee.quaternion).invert().multiply(q.Q)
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
  let ceiling=.97,anticipated=.97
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
   else if(h.pilotGait&&q.phase>.44){
    // Estimate reach at touchdown from the planned world footprint,
    // before the new support starts imposing a hard extension limit.
    const remaining=(1-q.phase)*q.span/f.rate
    const yaw=a.rotation.y,home=a.position
    const worldX=q.toX-home.x-f.vx*remaining,worldZ=q.toZ-home.z-f.vz*remaining
    const x=(cos(yaw)*worldX-sin(yaw)*worldZ)/a.scale.x-r.x-p.x
    const z=(sin(yaw)*worldX+cos(yaw)*worldZ)/a.scale.z-r.z-p.z
    const reach=sqrt(max(.038,(span-.011)**2-x*x-z*z))
    const landing=(floor(q.toX,q.toZ,home.y)-home.y)/a.scale.y+.128-r.y+reach
    anticipated=min(anticipated,mix(p.y,min(p.y,landing),fade(q.phase,.44,.91)))
   }else if(q.phase>.62 && f.dash>0){
    // Prepare the hips for the incoming step before the stance limit activates.
    const landing=q.high-q.rise/a.scale.y-r.y+limit
    const prepare=fade(q.phase,.62,1)*f.dash
    ceiling=min(ceiling,mix(p.y,landing,prepare)+(1-prepare)*.035)
   }
  }
  // Damped pelvis travel prevents a change of support from snapping the
  // spine upward. The lower contact always has authority over extension.
  const target=min(p.y,ceiling,anticipated)
  const diff=target-f.bodyY
  // A loaded runner absorbs short vertical oscillations in the legs.
  // Keep the geometric reach ceiling immediate, including on downhill steps.
  const response=h.pilotGait?34-15*f.dash*(1-fade(abs(f.slope),.16,.32)):34
  const gain=1-Math.exp(-dt*(f.knee>.08||f.seat>.05?27:response))
  f.bodyY=min(ceiling,f.bodyY+clamp(diff*gain,-1.91*dt,1.64*dt))
  p.y=max(.293,f.bodyY)
  inv.copy(root.quaternion).invert()
  for(let i=0;i<2;i++){
   const leg=a.legs[i]
   const q=leg.step
   if(q.swing){
    const hip=legOffsets[i].add(p),pt=q.ankle
    const reach=span-.005-.025*sin(Math.PI*q.phase)**2
    const x=pt.x-hip.x,z=pt.z-hip.z
    if(h.pilotGait&&!q.finish&&f.speed>1.7&&f.knee<.24&&f.crawl<.1){
     // Preserve the capture's knee silhouette as the resolver adapts the
     // ankle to new ground. Reserve room for retargeting and true obstacles.
     const turning=max(abs(f.side),max(0,-f.forward))
     const maximum=2.035+.085*fade(f.speed,3.52,4.56)-.19*turning
     const flex=q.capture.flex
     const recorded=flex>0?clamp(flex+.42,1.37,maximum):maximum
     const influence=fade(q.phase,.08,.29)*(1-fade(q.phase,.78,1))*fade(f.speed,1.7,2.22)
     const bend=mix(maximum,recorded,influence)
     const minimum=thigh**2+calf**2+2*thigh*calf*cos(bend)
     const drop=sqrt(max(0,minimum-x*x-z*z))
     const ground=(q.bottom-a.position.y)/a.scale.y
     // Terrain wins when an obstacle really requires the clearance.
     const allowed=max(ground+min(q.rise,.02+q.highest)/a.scale.y,hip.y-drop)
     if(pt.y>allowed){
      pt.y=q.high=allowed
      q.rise=max(0,(pt.y-ground)*a.scale.y)
     }
    }
    const stop=sqrt(max(.03,reach**2-(pt.y-hip.y)**2))
    const d=hypot(x,z)
    if(d>stop){
     const back=min(1,stop/d)
     pt.x=hip.x+back*x;pt.z=hip.z+back*z
     q.localX=pt.x;q.localZ=pt.z
     // Reach limiting shifts a swinging boot horizontally after align().
     // Re-sample the actual footprint without moving the planned landing.
     const yaw=a.rotation.y,cs=cos(yaw),sn=sin(yaw),home=a.position
     const X=home.x+(cs*pt.x+sn*pt.z)*a.scale.x
     const Z=home.z+(cs*pt.z-sn*pt.x)*a.scale.x
     const y=floor(X,Z,home.y)
     const r=basis.makeRotationFromEuler(angles.set(q.angleX,q.yaw,q.angleZ,'YXZ')).elements
     q.ground=y-home.y
     q.bottom=soleHeight(a,q,i,X,Z,y,r)+.0012
     pt.y=q.high=max(pt.y,(q.bottom-home.y+q.rise)/a.scale.y)
    }
   }
   solve(a,leg,q,i,f,h.motion)
  }
 }
 return {reset,velocity,tick,fit}
}
