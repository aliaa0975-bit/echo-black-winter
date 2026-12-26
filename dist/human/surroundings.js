// Reuse the current forest colliders, terrain, stairwells, props and
// hinges. No new scene objects, player input events or pathfinding mesh.
function echoSurroundings(G,motion){
 const W=G.world,{min,max,abs,sin,cos,hypot,atan2,exp}=Math
 const fade=T.MathUtils.smoothstep,wrap=x=>atan2(sin(x),cos(x))
 const temp=new V(),axis=new V(),other=new V(),world=new V()
 const spacing=new Float64Array(2)
 function init(a){
  a.human.environment={door:null,latch:null,reach:0,next:0,aim:new V(),hold:new V(),
   tight:0,blocked:0,check:0,stepTime:-5,retry:0,seat:null,restAt:clock+9,proneUntil:0,
   safeUntil:0,passing:0,wall:0,side:0,
   palm:{at:-1,plant:null,goal:new V(),place:new V(),from:new V()}}
 }
 function crowded(a,dt,x,z){
  // Keep a little extra shoulder room while passing another actor. Do
  // not push settled bodies, teleport, or override collision resolution.
  const v=hypot(x,z),p=a.position,near=a.human.environment
  spacing[0]=x;spacing[1]=z
  if(v<.13)return spacing
  const X=x/v,Z=z/v
  let approach=0,sign=0
  for(const b of bots){
   if(a===b||abs(p.y-b.position.y)>1.41)continue
   const u=b.position.x-p.x,w=b.position.z-p.z
   const d2=u*u+w*w
   if(d2>2.38*2.38||u*X+w*Z<.04)continue
   const cross=u*Z-w*X
   const force=(1-fade(d2,.72,5.65))*(1-fade(abs(cross),.28,.86))
   if(force>approach){
    approach=force
    sign=abs(cross)<.116?1:-Math.sign(cross)
   }
  }
  near.passing+=(sign*approach-near.passing)*(1-exp(-dt*8))
  const side=near.passing*min(v*.52,.87),forward=1-.47*approach
  spacing[0]=x*forward+Z*side
  spacing[1]=z*forward-X*side
  return spacing
 }
 // The coarse open-ground search rejects waypoints over 59 cm above
 // the current position, even when several legitimate treads intervene.
 // Use only the streamed stair descriptors. Check each successive riser
 // with the game's capsule instead of testing the whole flight at once.
 function stairs(a,x,z){
  const p=a.position
  for(const t of G.props?.stairwells||[]){
   const L=t.x+t.left,R=L+t.width,top=t.z+t.top,base=t.z+t.bottom
   if(p.x<L+.24||p.x>R-.24||p.z<top-1.21||p.z>base+1.21)continue
   if(p.z>base&&p.y>t.y+.51||p.z<top&&p.y<t.y+t.rise-.51)continue
   const up=z<p.z
   if(up&&p.z<top-.29||!up&&p.z>base+.29)continue
   if((p.z>base||p.z<top)&&(x<L||x>R))continue
   const Z=clamp(z,min(p.z,top-.46),max(p.z,base+.46))
   const depth=(base-top)/t.count,amount=min(abs(Z-p.z),2*depth)
   if(amount<.051)continue
   const X=clamp(x,L+.53,R-.53),dx=clamp(X-p.x,-.32,.32),dz=up?-amount:amount
   let y=p.y
   for(let i=1;i<=4;i++){
    const u=p.x+dx*i/4,v=p.z+dz*i/4
    const next=G.floor(temp.set(u,y,v))
    if(abs(next-y)>t.rise/t.count+.025||!W.clear(u,v,y,.322))return null
    y=next
   }
   return [p.x+dx,p.z+dz]
  }
  return null
 }
 function pause(a,name){
  a.moveGoal=null;a.canEngage=false;a.salvo=0;a.activityName=name
 }
 function pathDoor(a,dt){
  const h=a.human,e=h.environment,p=a.position
  const danger=a.visibleTarget||a.magTime>clock||a.takeKnee||a.evadeUntil>clock||a.hp<=0
  if(e.door&&(danger||clock>e.until||!G.props.nearby.has(e.door.id))){
   e.door=null;e.retry=clock+.77
  }
  if(!e.door&&!danger&&a.moveGoal&&clock>e.retry&&clock>=e.next){
   e.next=clock+.18
   const [x,z]=a.moveGoal
   for(const d of G.props.nearby.values()){
    const o=d.d
    if(o.type!=='door'||d.u>.055||d.target||o.locked||d.box.dead||
      abs(o.y-p.y-1.13)>.49||abs(p.x-o.x)>3.8||abs(p.z-o.z)>4.1)continue
    if(bots.some(b=>b!==a&&b.human?.environment.door===d))continue
    const side=Math.sign(p.z-o.z)
    if(!side||side*(z-o.z)>-.16)continue
    // Only interact if the actual route passes through the opening.
    const cross=p.x+(o.z-p.z)*(x-p.x)/(z-p.z)
    if(abs(cross-o.x)>o.w*.52)continue
    const u=o.x+o.w*(side>0?.279:.608),v=o.z+side*(side>0?.562:.631)
    if(!W.clear(u,v,p.y,.356))continue
    // Require a clear approach on this side. No reaching through a wall
    // for a prop in the next room.
    if(W.occluded(world.set(p.x,p.y+1.35,p.z),other.set(u,p.y+1.26,v)))continue
    e.door=d;e.until=clock+5.2;e.side=side;e.walkTo={x:u,z:v}
    e.latch=null;e.opened=0
    break
   }
  }
  const d=e.door
  if(!d)return false
  const o=d.d,pos=e.walkTo
  if(d.u>.82||d.target&&e.latch===null){e.door=null;a.hop=null;a.seek=0;return false}
  if(hypot(pos.x-p.x,pos.z-p.z)>.151&&e.latch===null){
   a.moveGoal=[pos.x,pos.z,clamp(hypot(pos.x-p.x,pos.z-p.z)*2.35,.39,1.29)]
   a.canEngage=false;a.activityName='approachDoor'
   return true
  }
  pause(a,'openDoor')
  e.aim.set(o.x+o.w*.383,o.y-.07,o.z+e.side*.1);a.face=e.aim
  const target=atan2(e.aim.x-p.x,e.aim.z-p.z)
  if(e.latch===null){
   if(abs(wrap(target-a.rotation.y))>.54||h.feet.speed>.41)return true
   e.latch=clock
   motion.event(h,'step',3,2.5,.43)
  }
  const t=clock-e.latch
  if(t>.36&&!e.opened){
   if(!d.target&&G.props.npcOpen(a,d))e.opened=clock
   else if(t>.58){e.door=null;e.retry=clock+4}
  }
  if(t>1.58){e.door=null;e.retry=clock+3}
  return true
 }
 // A rest is only allowed against a real, sufficiently broad horizontal
 // surface. Never invent a seat or change its collider. Use the nearest
 // unobstructed edge if the guard was already standing beside it.
 function rest(a){
  const h=a.human,e=h.environment,p=a.position
  if(e.seat){
   const item=e.seat
   if(a.alert||a.scanning||a.investigate>clock||clock>=item.until||a.magTime>clock||
      a.warm>.08||!solid.includes(item.object)){
    e.seat=null;e.restAt=clock+22+h.seed*15
    return false
   }
   a.face=item.facing
   if(abs(wrap(a.rotation.y-item.yaw))<.31)h.posture='sit'
   pause(a,'rest')
   return true
  }
  if(clock<e.restAt||a.moveGoal||a.alert||a.scanning||a.investigate>clock||
     a.social?.peer||!['watch','station'].includes(a.activityName))return false
  e.restAt=clock+4+h.seed
  for(const b of solid){
   const v=b.position,size=b.scale
   if(b.dead||b.fragile||!b.coverKind||size.x<.57||size.z<.42)continue
   const top=v.y+.5*size.y-p.y
   if(top<.355||top>.515)continue
   const delta=p.z-v.z,ledge=abs(delta)-size.z*.5
   if(abs(p.x-v.x)>size.x*.5-.24||ledge<.31||ledge>.467)continue
   if(bots.some(q=>q!==a&&q.human?.environment.seat?.object===b))continue
   const sign=Math.sign(delta)
   e.seat={object:b,until:clock+3.89+2.2*h.seed,yaw:sign>0?0:Math.PI,
    facing:new V(p.x,p.y+1.06,p.z+sign*4),y:top/a.scale.y+.105,z:-(ledge+.09)/a.scale.x}
   return rest(a)
  }
  return false
 }
 function decide(a,dt){
  const h=a.human,e=h.environment,f=h.feet
  h.posture=null
  if(!pathDoor(a,dt)&&!rest(a)){
   // Wounded actors may crawl the final short distance under stress,
   // only where there is room for both the pack and the trailing legs.
   const p=a.position
   if(clock>=e.safeUntil&&a.wounded>.48&&h.mind.stress>.44&&a.under>clock&&
      a.moveGoal&&['cover','withdraw','hunker'].includes(a.activityName)&&
      hypot(a.moveGoal[0]-p.x,a.moveGoal[1]-p.z)<3.35&&W.clear(p.x,p.z,p.y,.94)){
    e.proneUntil=clock+2.27+.48*h.seed;e.safeUntil=clock+7.6
   }
   if(clock<e.proneUntil&&a.evadeUntil<=clock&&a.magTime<=clock&&e.tight<.54){
    h.posture='crawl';a.takeKnee=true;a.canEngage=false;a.salvo=0
    if(a.moveGoal)a.moveGoal[2]=min(.52,a.moveGoal[2])
    a.activityName='crawl'
   }
  }
  const t=e.door&&e.latch!==null?clock-e.latch:-1
  e.reach=fade(t,0,.29)*(1-fade(t,.4,.69))
  if(e.reach>.001)e.hold.copy(e.aim)
  if(f.seat>.12&&!h.posture){a.moveGoal=null;a.canEngage=false}
 }
 function assess(a,dt){
  const h=a.human,e=h.environment,f=h.feet,p=a.position
  if(clock>e.check){
   const cs=cos(a.rotation.y),sn=sin(a.rotation.y)
   const inRoom=!W.clear(p.x,p.z,p.y,.59)
   e.check=clock+(f.speed>1?.089:inRoom?.14:.25)
   const left=inRoom&&!W.clear(p.x+.22*cs,p.z-.22*sn,p.y,.34)
   const right=inRoom&&!W.clear(p.x-.22*cs,p.z+.22*sn,p.y,.34)
   e.wall=Number(right)-Number(left)
   e.blocked=inRoom?1:0
   if(f.speed>.39&&clock-e.stepTime>.66){
    const top=G.floor(temp.set(p.x+.28*f.vx,p.y,p.z+.28*f.vz))-p.y
    if(top>.096&&top<.31){
     motion.event(h,'step',2,2.58,.37)
     e.stepTime=clock
    }
   }
  }
  e.tight+=(e.blocked-e.tight)*(1-exp(-dt*7.6))
  f.stepUp=clamp((f.rise-.038)*.57,0,.095)
 }
 function pose(a){
  const e=a.human.environment
  const wall=e.tight*(1-a.ready)
  a.chest.rotation.z-=e.wall*wall*.054
  a.chest.rotation.x+=.065*wall+.087*e.reach
  a.head.rotation.x+=.163*e.reach-.041*wall
  a.rifle.rotation.z-=wall*.172+.21*e.reach
  a.rifle.rotation.x+=.176*wall+.396*e.reach
 }
 // Measured lower contour of the original patrol rifle and its magazine
 // in receiver space. Only the support pose changes, before both hand IKs.
 const outline=[-.425,-.091,.039,-.302,-.089,.023,-.104,-.164,.025,
   -.044,-.159,.025,.092,-.228,.026,.158,-.303,.026,.218,-.236,.026,
   .315,-.053,.021,.427,-.018,.018,.586,-.029,.014,.64,-.017,.012]
 const carryUp=new T.Matrix4()
 function clearCarry(a,gun){
  gun.updateWorldMatrix(true,false)
  const e=a.human.environment,m=gun.matrixWorld
  let needed=0
  for(let i=0;i<outline.length;i+=3){
   const z=outline[i],y=outline[i+1],x=outline[i+2]
   for(let sign=-1;sign<=1;sign+=2){
    world.set(x*sign,y,z).applyMatrix4(m)
    // Use the same floor selection as the body on a stair landing.
    const py=world.y;world.y=a.position.y
    needed=max(needed,G.floor(world)+.022-py)
   }
  }
  const previous=e.lift||0
  // Acquire contact promptly and ease the clearance back down after a riser.
  e.lift=min(.175,max(needed,previous-(a.motionDt||.016)*.51))
  if(e.lift>.0001){
   carryUp.copy(a.chest.matrixWorld).invert()
   const b=carryUp.elements
   gun.position.addScaledVector(axis.set(b[4],b[5],b[6]),e.lift)
  }
 }
 const cuff=new T.Quaternion(),levelHand=new T.Quaternion()
 const relaxed=new T.Quaternion().setFromEuler(new T.Euler(.18,.085,1.34,'YXZ'))
 // The free glove takes weight while the trigger hand retains the stock.
 // Keep one palm target in world space until the shoulder has passed it.
 function supportPalm(a,e,hand){
  const f=a.human.feet,w=fade(f.crawl,.18,.93),p=a.position
  const q=e.palm,cs=cos(a.rotation.y),sn=sin(a.rotation.y)
  const reach=.663+.037*a.human.seed
  const X=p.x+.265*cs+reach*sn,Z=p.z-.265*sn+reach*cs
  const stale=q.at<0||clock-q.at>1.27||hypot(q.place.x-X,q.place.z-Z)>.54
  const phase=f.phase
  if(stale||w<.16){
   q.place.set(X,p.y,Z);q.at=clock;q.plant=true
  }else if(q.plant){
   const travelled=sn*(X-q.place.x)+cs*(Z-q.place.z)
   if(travelled>.221||travelled>.14&&phase<.21||hypot(q.place.x-X,q.place.z-Z)>.28){
    q.from.copy(q.place);q.plant=false;q.at=clock
   }
  }
  let lift=0
  if(!q.plant){
   const t=clamp((clock-q.at)/.303,0,1)
   q.goal.set(X+.048*sn,p.y,Z+.048*cs)
   q.place.lerpVectors(q.from,q.goal,fade(t,0,1))
   lift=.086*Math.sin(Math.PI*t)
   if(t>=1)q.plant=true
  }
  q.place.y=p.y
  q.place.y=G.floor(q.place)+.087*a.scale.y+lift
  temp.copy(q.place);a.chest.worldToLocal(temp)
  const arm=a.arms[1],elbow=a.elbows[1]
  axis.subVectors(temp,arm.position).clampLength(.14,elbow.upperLength+elbow.lowerLength-.005)
  hand.position.lerp(temp.copy(arm.position).add(axis),w)
  cuff.copy(a.root.quaternion).multiply(a.chest.quaternion).invert()
  levelHand.copy(cuff).multiply(relaxed)
  hand.quaternion.slerp(levelHand,w)
 }
 function hand(a,which,hand){
  if(!which)return
  const e=a.human.environment
  if(e.reach<.001){
   if(a.human.feet.crawl>.01)supportPalm(a,e,hand)
   return
  }
  // Convert the moving latch target only once after the torso is solved.
  temp.copy(e.hold);a.chest.worldToLocal(temp)
  const shoulder=a.arms[which].position,elbow=a.elbows[which]
  axis.subVectors(temp,shoulder).clampLength(.105,elbow.upperLength+elbow.lowerLength-.01)
  hand.position.lerp(temp.copy(shoulder).add(axis),e.reach)
  hand.rotateX(-.31*e.reach);hand.rotateZ(-.58*e.reach)
 }
 return {init,decide,assess,pose,hand,crowded,stairs,clearCarry}
}
