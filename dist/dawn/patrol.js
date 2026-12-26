function dawnPatrol(G){
 const R=G.route,p=c.position,W=G.world
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const allies=[],stations=W.camps.map(({x,z,q})=>({x,z,q,id:q.id,n:q.unit}))
 let lastNoise=-30,nextTalk=4,nextStream=0,lastFoe=-30
 G.resetPatrol=()=>{
  lastNoise=lastFoe=G.lastEnemyShot=-30;nextTalk=4;nextStream=0
 }
 G.extras=()=>allies
 G.actors=allies
 G.actor=(x,z,role,index)=>{
  spawn(x,z);let a=bots.pop()
  a.team=role;a.unarmed=true;a.civil=role==='civil';a.voice=index;a.patrol=true;a.vector=[0,0];a.ready=0
  a.position.y=G.floor(a.position);a.flash.visible=false;a.cover=null;a.reactAt=-1
  G.period.soldier(a,role,index);allies.push(a)
  return a
 }
 function remove(a,list){
  const i=list.indexOf(a)
  if(i<0)return
  list.splice(i,1);a.skin?.skeleton.dispose();s.remove(a)
 }
 G.removeActor=a=>remove(a,allies)
 function free(x,z,y=G.floor({x,z,y:0})){
  return W.clear(x,z,y)&&bots.every(a=>dist(a.position,{x,z})>.9)&&Math.hypot(p.x-x,p.z-z)>2
 }
 function nearby(x,z){
  for(let i=0;i<96;i++){
   const r=i*.115,theta=i*2.4,u=x+Math.sin(theta)*r,v=z+Math.cos(theta)*r
   if(free(u,v))return [u,v]
  }
 }
 function deployGuard(post,i,id,reinf=false){
  if(G.data.defeated[id]||bots.some(a=>a.guardId===id))return
  const f=nearby(post.x+[1.37,-1.28,5.4,-4.8][i%4],post.z+[.03,.59,-6.3,4.7][i%4])
  if(!f)return
  spawn(...f,false,i===3)
  const a=bots.at(-1)
  if(G.seasonMode)a.hp=Math.round(a.hp*({easy:.8,normal:1,hard:1.2}[G.data.difficulty]||1))
  Object.assign(a,{guardId:id,station:post,watch:i,cover:null,patrol:true,morale:.84,reinf,
   homePoint:a.position.clone(),investigate:0,seek:0,rotationAt:0,stanceAt:0,lastSight:-50})
  a.rotation.y=Math.atan2(post.x-a.position.x,post.z-a.position.z)
  a.position.y=G.floor(a.position);a.wait=1.2+.2*i
  G.period.soldier(a)
  initGuard(a)
  G.human?.attach(a)
 }
 const countFor=q=>G.seasonMode?Math.max(1,Math.min(5,Math.round(q.unit*({easy:.75,normal:1,hard:1.25}[G.data.difficulty]||1)))):q.unit
 G.guardsLeft=q=>{
  let count=0
  for(let i=0;i<countFor(q);i++)if(!G.data.defeated[q.id+'-'+i])count++
  return count
 }
 G.killed=a=>{
  G.data.defeated[a.guardId]=true
  for(let b of bots){
   if(b===a||dist(b.position,a.position)>14||b!==a.witness&&assigned(b)!==assigned(a))continue
   if(b!==a.witness&&screened(eye.copy(b.position).setY(b.position.y+1.4),a.head.getWorldPosition(waiting)))continue
   b.morale=Math.max(.12,b.morale-.32)
   b.glance=a.position.clone();b.glanceAt=clock+.12
   G.inContact(b,true,a.position);b.nextCall=clock+2.1
  }
  if(!a.reinf&&a.station.q.kind==='clear')G.message('باقي من الحامية  ·  '+G.guardsLeft(a.station.q),1.3)
 }
 function stream(){
  if(clock<nextStream)return
  nextStream=clock+.36
  if(G.data.done.counter&&!G.data.done.cross&&Math.abs(p.z)<58){
   for(let [index,z] of [-28,-13,21].entries()){
    const id='deck-'+index
    if(!G.data.defeated[id]&&!bots.some(a=>a.guardId===id)&&Math.abs(p.z-z)<56){
     deployGuard({x:index===1?-3:0,z,id:'deck',q:R.byId.cross,n:3},index,id)
    }
   }
  }
  for(let a of bots.slice())if(dist(a.position,p)>78&&!a.reinf)remove(a,bots)
  for(let a of fallen.slice())if(dist(a.position,p)>58||fallen.length>12&&clock-a.struckAt>9)remove(a,fallen)
  let posts=stations.filter(o=>dist(o,p)<60).sort((a,b)=>dist(a,p)-dist(b,p))
  if(G.seasonMode)posts=posts.filter(o=>G.targets().some(q=>q.id===o.q.id))
  for(const o of posts){
   if(o.q.key==='bridge'&&!G.data.done.view&&o.id!=='customs'||o.id==='counter'||o.id==='customs'&&!G.data.done.counter)continue
   if(o.q.key==='support'&&G.target()!==o.q)continue
   if(o.q.key==='town'&&!G.data.done.cross)continue
   if(G.seasonMode)o.n=countFor(o.q)
   for(let i=0;i<o.n&&bots.length<12;i++)deployGuard(o,i,o.id+'-'+i)
  }
 }
 // Short, cached local routes. Scan nearby cells only when the direct path is
 // blocked, so patrols can follow a noise through a door or round a barricade.
 const N=49,C=(N*N-1)/2,Q=new Int16Array(N*N),from=new Int16Array(N*N)
 G.path=(a,x,z)=>{
  let u=a.position,dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz)
  if(d<.31)return [x,z]
  if(a.human){
   const tread=G.human.surroundings.stairs(a,x,z)
   if(tread){a.hop=null;return tread}
  }
  const floor=(x,z)=>G.floor({x,z,y:u.y})
  const pass=(x,z)=>{
   const near=Math.hypot(x-u.x,z-u.z)<2.1
   const y=floor(x,z)
   if(!W.clear(x,z,y,.34))return false
   if(near&&(Math.abs(y-u.y)>.59||!keepingSpace(x,z,p,u.x,u.z)||bots.some(b=>b!==a&&dist(b.position,{x,z})<.72&&dist(b.position,{x,z})<=dist(b.position,u)+.004)))return false
   return true
  }
  if(a.hop&&clock<a.seek&&dist(a.hop,u)>.24&&Math.hypot(x-a.hop.tx,z-a.hop.tz)<.27&&pass(a.hop.x,a.hop.z))return [a.hop.x,a.hop.z]
  a.hop=null
  let direct=true
  for(let i=.3;i<Math.min(6,d);i+=.38)if(!pass(u.x+i*dx/d,u.z+i*dz/d)){direct=false;break}
  if(d<=6&&!pass(x,z))direct=false
  if(direct)return [x,z]
  let best=C,score=d,head=0,tail=1
  from.fill(-1);Q[0]=C;from[C]=C
  let X=n=>u.x+(n%N-24)*.7,Z=n=>u.z+(Math.floor(n/N)-24)*.7
  while(head<tail){
   let k=Q[head++],m=Math.hypot(X(k)-x,Z(k)-z)
   if(m<score){score=m;best=k;if(m<.55)break}
   if(k%N===0||k%N===N-1||k<N||k>=N*(N-1))continue
   for(let n of [k+1,k-1,k+N,k-N]){
    if(from[n]!==-1)continue
    from[n]=-2
    if(!pass(X(n),Z(n))||!pass((X(n)+X(k))/2,(Z(n)+Z(k))/2)||Math.abs(floor(X(n),Z(n))-floor(X(k),Z(k)))>.49)continue
    Q[tail++]=n;from[n]=k
   }
  }
  if(best===C){
   // A close dead end can require taking a step away from the target.
   // Try an open neighbour, then release the plan if completely boxed in.
   if(tail>1)best=Q[1+(a.watch||0)%Math.min(4,tail-1)]
   else{a.bound=a.coverPoint=a.cover=null;a.nextRoutine=a.nextSearch=a.stanceAt=0;return [u.x,u.z]}
  }
  const path=[]
  while(best!==C){path.unshift(best);best=from[best]}
  // Follow a short smoothed portion of the traversable path instead of
  // stopping and spinning at every 70 cm grid node.
  best=path[0]
  for(const node of path.slice(1,5)){
   const px=X(node),pz=Z(node),length=Math.hypot(px-u.x,pz-u.z)
   let ok=true
   for(let m=.25;m<length+.15;m+=.26){const f=Math.min(1,m/length);if(!pass(u.x+(px-u.x)*f,u.z+(pz-u.z)*f)){ok=false;break}}
   if(!ok)break
   best=node
  }
  a.hop={x:X(best),z:Z(best),tx:x,tz:z};a.seek=clock+.92
  return [a.hop.x,a.hop.z]
 }
 G.stepClear=(a,x,z)=>{
  if(!W.clear(x,z,a.position.y,.33))return false
  if(!keepingSpace(x,z,p,a.position.x,a.position.z))return false
  return !bots.some(b=>b!==a&&Math.hypot(b.position.x-x,b.position.z-z)<.68&&Math.hypot(b.position.x-x,b.position.z-z)<=dist(b.position,a.position)+.0001)
 }
 G.afterGuard=a=>{
  if(!a.motionFrame||a.motionFrame.groundX!==a.position.x||a.motionFrame.groundZ!==a.position.z)a.position.y=G.floor(a.position)
  if(!a.station)return
  const watch=Tactics.progress(a.progress,a.position,a.moveGoal,clock)
  a.progress=watch.sample
  const loop=Tactics.motionCycle(a.motionCycle,a.moveGoal,clock,['cover','lean','withdraw','recover'].includes(a.activityName))
  a.motionCycle=loop
  if(watch.stalled||loop.loop){
   // Break a repeated route/animation instead of immediately choosing the
   // identical two destinations. This only changes a virtual NPC's path.
   if(a.cover)a.staleRoute={object:a.cover,until:clock+5.5+2*(a.trait||0)}
   a.motionRecovery=(a.motionRecovery||0)+1
   a.progress=null;a.motionCycle=null;a.arrival=null;a.hop=null;a.seek=0;a.patrolPoint=null;a.nextRoutine=a.nextSearch=a.stanceAt=0
   a.cover=a.coverPoint=a.bound=null;a.salvo=0;a.holdUntil=a.peekUntil=0
   a.restAt=clock+.32+.16*(a.trait||0)
   a.recoverAt=clock+.66+.34*(a.trait||0)
  }
 }
 const Tactics=DawnTactics,waiting=new V(),eye=new V(),sightPoint=new V()
 const assigned=a=>a.reinf?'wave:'+a.station.id:a.station.id
 function release(a){
  a.cover=a.coverPoint=a.hop=a.bound=null
  a.arrival=null
  a.stanceAt=a.holdUntil=a.peekUntil=0
 }
 function state(a,name){
  if(name===a.activityName)return
  const prev=a.activityName
  a.activityName=name;a.entered=clock
  // Short acts can prompt contextual voices. Do not constantly repeat a
  // state change, and never announce player contact without recognition.
  if(!a.manner||clock<(a.nextActVoice||0))return
  let event=null
  if(name==='search'&&['listen','notice','sweep'].includes(prev))event='search'
  else if(name==='recover'&&a.alert)event='check'
  else if(name==='cover'&&a.visibleTarget&&a.trait>.48)event='cover'
  else if(name==='watch'&&prev==='patrol'&&a.trait<.38)event='idleReady'
  if(event){
   const d=dist(a.position,p)
   if(d<24&&d>2){a.actVoice={event,at:clock+.18+a.manner.hesitate,until:clock+2.6};a.nextActVoice=clock+6+a.manner.reset}
  }
 }
 function initGuard(a){
  Object.assign(a,{role:['watch','left','right','rear'][a.watch%4],laneSide:a.watch%2?-1:1,
   trait:EchoGround.hash(Math.floor(a.station.x),Math.floor(a.station.z),a.watch+1),
   certainty:0,scanning:false,lastScan:clock,inbox:null,reportedAt:-10,lastReport:-40,
   nextCall:0,lastStartle:-10,lastSignal:-12,lastVisual:-30,lastThreat:-60,lost:false,
   nextSearch:0,searchIndex:0,enterTime:clock,activityName:'station',entered:clock,
   warm:0,signal:0,turnTo:new V(),blockedAt:0,canEngage:false,threat:0,
   wounded:0,evadeUntil:0,lastGrenade:0,scatterUntil:0,planAt:0,flank:a.watch%2?-1:1,
   listenAt:0,patrolPoint:null,listenYaw:0,nextRoutine:0,restAt:0,pointAt:0,heardKind:''})
  a.manner=Tactics.manner(a.trait,a.watch)
  a.performance=DawnActorMotion.create(a.trait,a.voice)
  a.characterRig=DawnCharacterRig.create(a.trait,a.voice)
  a.social={peer:null,until:0,next:clock+2.5+a.trait*7,reply:0};a.idleLookAt=0;a.idleYaw=0
  a.progress=null;a.recoverAt=0;a.contactPoseAt=-100;a.lastFocus=null;a.nextGesture=clock+2+a.trait*4
  release(a)
  if(a.reinf){
   // An alarm gives the formation a destination, not the player's location.
   const {x,z}=a.station.q
   a.memory.set(x+a.laneSide*(2.4+a.watch),1.5,z+(a.watch-1)*2.8)
   a.rotation.y=Math.atan2(x-a.position.x,z-a.position.z)
   alert(a,.64);a.lastReport=clock;a.heardKind='order'
  }
 }
 function alert(a,wait){
  if(!a.alert){
   a.alert=true;a.seen=a.announced=false
   a.reactAt=a.human?Math.max(a.reactAt||0,clock+wait+G.human.presence.delay(a)):clock+wait
   a.actionAt=clock;a.wait=Math.min(.44,Math.max(.24,a.wait-.32))
   a.salvo=0;a.patrolPoint=null;a.hop=null
   a.searchIndex=0;a.nextSearch=0
  }
  a.patrol=false
 }
 function inform(a,from,kind,radius,source=null){
  const u=a.position
  if(a===source||a.hp<=0||a.visibleTarget||dist(u,from)>radius&&kind!=='report')return
  if(source&&dist(u,source.position)>radius)return
  if(kind==='step'&&(clock<a.listenAt||clock-a.lastSight<2.1||a.inbox&&a.inbox.kind!=='step'))return
  if(a.inbox&&a.inbox.kind==='report'&&kind!=='report')return
  if(kind==='report'&&clock-a.lastSight<1.45)return
  if(a.human&&kind!=='report')radius*=G.human.presence.hearing(a)
  const blocked=kind!=='report'&&(screened(eye.copy(u).setY(u.y+1.38),from)||
    a.human&&!Tactics.terrainClear(eye,from,W.terrain.height))
  const report=Tactics.hear(u,{...from,at:clock,kind,radius:kind==='report'?74:radius},blocked,
    Math.floor(clock*1.5)+a.watch*1.7+a.home*.083)
  if(!report)return
  if(kind==='report')report.at+=.32+.09*a.voice
  if(a.human){
   report.at+=G.human.presence.delay(a)
   // Keep the oldest audible cue from being postponed or replaced by a
   // later source at its earlier arrival time.
   if(a.inbox&&a.inbox.at<=report.at&&a.inbox.kind===kind)return
  }else if(a.inbox&&a.inbox.at<report.at)report.at=a.inbox.at
  a.inbox=report
  a.listenAt=clock+.7
 }
 function noise(where,kind,reach,actor=null){
  for(let a of bots)if(actor!==a)inform(a,where,kind,reach)
 }
 G.noise=noise
 G.fired=()=>{G.controls?.buzz('shot');noise(p,'shot',quietShot?(sidearm?7:10):sidearm?41:55)}
 G.hearStep=effort=>{
  if(effort<.1)return
  const echo=G.shelter(p)||G.bridge(p)?1.16:1-.16*G.weather.storm
  const reach=G.enhanced?(crouched?1.55:2.9+Math.min(1,effort)*4.8)*(1-.35*G.weather.rain-.16*G.weather.wind/2.5):(crouched?2.05:4.9+effort*7.6)
  noise(waiting.copy(p).setY(G.feet+.22),'step',reach*echo)
 }
 G.impactNoise=where=>noise(where,'impact',9)
 G.inContact=(a,force,source)=>{
  if(!a.station||a.hp<=0)return
  if(!a.visibleTarget&&clock-a.lastSight>1.16){
   // A nearby bullet only gives a rough bearing. A blast points to the
   // explosion itself, a casualty to the spot where the squad saw them fall.
   if(source)a.memory.copy(source)
   else{
    // A generic disturbance has no player-coordinate payload. Use
    // the character's current view direction and an uncertain local cue.
    const theta=a.rotation.y+.85*Math.sin(clock*2.1+a.home)
    a.memory.set(a.position.x+4.5*Math.sin(theta),a.position.y+1.48,a.position.z+4.5*Math.cos(theta))
   }
   a.lastReport=clock;a.heardKind=source?'impact':'pass';a.nextSearch=0
   if(a.human)G.human.presence.observe(a,a.heardKind,a.memory)
  }
  alert(a,.3+.08*a.voice);a.lastThreat=clock
  if(force){a.startle=clock;a.morale=Math.max(.16,a.morale-.11);a.stanceAt=Math.min(a.stanceAt,clock+.14)}
 }
 function receive(a){
  const q=a.inbox
  if(!q||q.at>clock)return
  a.inbox=null
  if(a.visibleTarget||clock-a.lastSight<1.16)return
  if(q.kind==='step'&&clock-a.lastReport<1.4)return
  if(a.investigate<clock&&!a.alert){
   callout(a,'heard');a.restAt=clock+.54+.12*a.voice
  }
  a.memory.set(q.x,q.y,q.z);a.heardKind=q.kind;a.lastReport=clock
  if(a.human)G.human.presence.observe(a,q.kind,a.memory)
  a.investigate=a.human?a.human.mind.until:clock+(q.kind==='step'?7:11)
  a.nextSearch=0;a.searchIndex=0
  if(q.kind!=='step'){alert(a,.42);a.lastThreat=clock}
 }
 function reaches(a,to){
  const v=a.position
  const observer=eye.copy(v).setY(v.y+1.53-.56*a.duck)
  if(a.human&&a.human.feet.step>0){
   // Eye height follows the acting rig on steps and when kneeling.
   a.head.getWorldPosition(observer)
  }
  return !W.occluded(observer,to)&&Tactics.terrainClear(observer,to,W.terrain.height)
 }
 function look(a,d){
  if(clock<a.scanAt){
   if(a.human&&a.visibleTarget){
    const yaw=a.rotation.y+.58*a.torsoLead+.62*a.lookLead
    const facing=((p.x-a.position.x)*Math.sin(yaw)+(p.z-a.position.z)*Math.cos(yaw))/Math.max(.01,d)
    if(facing<-.08||!reaches(a,p)){a.visibleTarget=false;a.canEngage=false;a.salvo=0}
   }
   return
  }
  const elapsed=Math.min(.21,clock-a.lastScan)
  const budget=a.alert||a.inbox||a.investigate>clock||a.scanning?0:d>52?.21:d>32?.067:0
  a.lastScan=clock;a.scanAt=clock+.105+.014*a.voice+budget
  const v=a.position,heading=a.rotation.y+.58*a.torsoLead+.62*a.lookLead
  const facing=((p.x-v.x)*Math.sin(heading)+(p.z-v.z)*Math.cos(heading))/Math.max(.01,d)
  let obscured=0,sight=false,seconds=1
  if(G.enhanced){
   const model={distance:d,facing,alert:a.alert,low:crouched,pace,weather:G.weather}
   if(Tactics.forestVisual(model).sees){
    obscured=W.concealment(v,p)
    const observer=eye.copy(v).setY(v.y+1.55-.65*a.duck)
    const blocked=a.human?!reaches(a,p):W.occluded(observer,sightPoint.copy(p))||!Tactics.terrainClear(observer,p,W.terrain.height)
    const result=Tactics.forestVisual({...model,concealment:obscured,blocked})
    sight=result.sees;seconds=result.seconds*(G.seasonMode?({easy:1.3,normal:1,hard:.83}[G.data.difficulty]||1):1)
   }
  }else{
   const range=Tactics.visibleRange(facing,a.alert,crouched,pace)*G.weather.visibility
   obscured=d<range?W.concealment(v,p):0
   sight=(d<range*(1-obscured*(a.alert?.31:.58))||d<1.9)&&observes(a)
   seconds=Tactics.notice(d,facing,crouched,pace,a.alert,a.elite)
  }
  if(a.human){
   if(sight&&!G.enhanced)sight=facing>(a.alert?-.08:.25)&&reaches(a,p)
   seconds/=G.human.presence.attention(a)
  }
  if(sight){
   a.certainty=Math.min(1,a.certainty+elapsed*(1-.62*obscured)/seconds)
   // An indistinct glimpse only turns the NPC toward a broad area until
   // actual identification; do not aim at exact player coordinates.
   if(!G.enhanced||a.certainty>=1)a.turnTo.copy(p)
   else if(!a.scanning){
    const bearing=Math.atan2(p.x-v.x,p.z-v.z)+.17*Math.sin(a.home+clock)
    a.turnTo.set(v.x+Math.sin(bearing)*6,v.y+1.4,v.z+Math.cos(bearing)*6)
   }
   a.lastVisual=clock
  }else a.certainty=Math.max(0,a.certainty-elapsed*(G.enhanced?1.8:.94))
  a.scanning=sight&&a.certainty<1
  if(!sight||a.certainty<1){
   a.visibleTarget=false
   return
  }
  // Character recognition is a distinct brief acted beat. Acquiring
  // visual contact does not instantly snap the entire body into its aim pose.
  if(!a.visibleTarget&&clock-a.lastSight>1.15){
   a.contactPoseAt=clock
   a.reactAt=Math.max(a.reactAt||0,clock+a.manner.attention+a.manner.hesitate)
  }
  a.visibleTarget=true;a.memory.copy(p);a.lastSight=a.lastThreat=lastFoe=clock
  if(a.human)G.human.presence.observe(a,'sight',a.memory)
  a.inbox=null;a.heardKind='sight';a.lost=false;a.investigate=0;a.nextSearch=0
  alert(a,.18+.061*a.voice+a.manner.hesitate)
  if(clock<a.reactAt)return
  if(!a.announced){
   a.announced=true;a.seen=true;callout(a,'eyes')
   const o=a.station
   if(!a.reinf&&R.branches.includes(o.q.key)&&!G.data.alarms[o.id]){
    G.data.alarms[o.id]=true
    G.message('الدورية بلّغت الحاجز  ·  '+Object.keys(G.data.alarms).length,2)
   }
  }
  if(clock-a.reportedAt>2.9){
   a.reportedAt=clock
   for(const b of bots)if(b!==a)inform(b,a.memory,'report',G.enhanced?18:27,a)
  }
 }
 G.clearShot=(a,origin)=>{
  if(!a.canEngage||!a.visibleTarget||a.takeKnee||clock<a.evadeUntil||a.under>clock+.43)return false
  if(a.human&&(W.occluded(origin,p)||!Tactics.terrainClear(origin,p,W.terrain.height)))return false
  if(!Tactics.openLane(origin,p,bots.filter(b=>b!==a))||!Tactics.openLane(origin,p,allies)){
   if(!a.blockedAt)a.blockedAt=clock
   return false
  }
  a.blockedAt=0
  return true
 }
 G.scatter=(a,d)=>.88+d*(a.elite?.019:.031)+(a.under>clock?.46:0)+(1-a.morale)*.42+a.gait*.18
 G.bulletPower=(a,d)=>Math.round((a.elite?13:9)*(d>30?.81:1))
 G.sling=a=>{
  const f=a.warm||0
  a.rifle.rotation.x+=(.83-a.rifle.rotation.x)*f
  a.rifle.rotation.z+=.33*f
  a.rifle.position.y-=.064*f
  a.head.rotation.x+=f*(.21+.091*Math.sin(clock*1.7+a.home))
  a.chest.rotation.x+=.094*f
  const casual=(a.idleGesture||0)*(1-a.ready)
  if(casual>.005){
   a.rifle.rotation.x+=.21*casual;a.rifle.rotation.z-=.10*casual
   a.rifle.position.y-=.026*casual
  }
  if(a.team)a.rifle.rotation.x=.87
 }
 const palm=new V(),propStart=new V(),propEnd=new V()
 G.heldClearance=(a,prop)=>{
  const m=a.characterRig;if(!m||a.unarmed)return
  // Test the displayed elongated prop against the scene collision map.
  // A nearby obstacle causes a bounded cosmetic carry-pose adjustment
  // before the existing arm IK; this doesn't steer the character or
  // modify the hit rules, weapon power or decision-making.
  const prior=m.propProbe
  // Scene probes are cached by actual displacement, facing and age. A
  // smooth visual correction still runs at simulation rate, without
  // repeating broadphase tests for a stationary character on every frame.
  if(!prior||clock-prior.at>.13||Math.hypot(a.position.x-prior.x,a.position.z-prior.z)>.13||Math.abs(nearAngle(prior.yaw,a.rotation.y)-prior.yaw)>.23){
   let blocked=false
   if(m.lod<2&&!W.clear(a.position.x,a.position.z,a.position.y,.77)){
    a.chest.getWorldPosition(propStart)
    prop.localToWorld(propEnd.set(0,.018,.64))
    blocked=W.occluded(propStart,propEnd)
   }
   m.propProbe={x:a.position.x,z:a.position.z,yaw:a.rotation.y,at:clock,blocked}
  }
  const w=DawnCharacterRig.propClearance(m,m.propProbe.blocked,a.motionDt||.016)
  if(w>.002){
   prop.position.z-=.096*w
   prop.rotateX(.32*w)
  }
  if(a.human&&a.duck>.065)G.human.surroundings.clearCarry(a,prop)
 }
 G.hand=(a,hand,i,b)=>{
  if(a.activity){a.activity(hand,i,b);return}
  if(a.civil){
   const side=i?1:-1,arm=Math.cos(a.stride)*a.gait*side
   const guard=a.fear*(a.takeKnee?1:.59)
   hand.position.set(side*(.196+.028*a.gait),.086+.112*a.gait,.087+.221*arm)
   hand.position.lerp(palm.set(side*.155,.61+i*.042,.162),guard)
   hand.rotation.set(.17-guard*1.14+arm*.51,-side*(.31+.91*guard),-side*.27*guard)
   return
  }
  if(a.team){
   hand.position.set(i?.19:-.19,.17+.013*Math.sin(clock*4+i),.418+.025*Math.cos(clock*3))
   hand.rotation.set(.5,i?-1:1,0);return
  }
  if(a.warm>.005){
   const phase=clock*1.7+a.home,rub=ease(Math.sin(phase),-.45,.27),side=i?1:-1
   hand.position.lerp(palm.set(side*(.14-.098*rub),.18+.15*rub+.018*Math.sin(phase*6+i*3.14),
    .41-.11*rub+.028*Math.sin(phase*8)*side),a.warm)
   hand.rotateY(-side*.97*a.warm);hand.rotateX(.41*a.warm)
  }
  if(i&&(a.idleGesture||0)>.005&&a.signal<.1&&a.warm<.1){
   const q=a.idleGesture
   hand.position.lerp(palm.set(.19,.29,.18),.73*q)
   hand.rotateX(-.21*q);hand.rotateZ(-.31*q)
  }
  // This acting-only channel is independent of AI decisions. It can only
  // touch the existing support-hand IK during a quiet, stationary pose.
  const acting=a.performance
  if(i&&acting?.gestureWeight>.005&&!a.alert&&!a.canEngage&&!a.jump&&a.magTime<=clock&&a.warm<.08&&a.signal<.08){
   const w=acting.gestureWeight,phase=acting.gesturePhase,gesture=acting.gestureId
   if(gesture===0)hand.position.lerp(palm.set(.19,.35,.23+.025*Math.sin(phase*Math.PI)),.66*w)
   else if(gesture===1)hand.position.lerp(palm.set(.24,.52,.12),.62*w)
   else hand.position.lerp(palm.set(.28,.25,.29),.63*w)
   hand.rotateX(-.43*w);hand.rotateZ(-.25*w)
  }
  // During an already-active startled pose, the free hand can visibly
  // recoil toward the face. It never interrupts a live game action.
  const shield=a.characterRig?.shield||0
  if(i&&shield>.005&&!a.canEngage&&a.ready<.18&&!a.jump&&a.magTime<=clock){
   hand.position.lerp(palm.set(.205,.56,.13),shield*.65)
   hand.rotateX(-.52*shield);hand.rotateZ(-.42*shield)
  }
  if(i&&a.signal>.005){
   hand.position.lerp(palm.set(.37,.62,.19),a.signal)
   hand.rotateX(-1.2*a.signal);hand.rotateZ(-.45*a.signal)
  }
 }
 G.posture=a=>{
  if(a.civil){
   a.chest.rotation.x+=.136*a.gait+.171*a.fear
   a.head.rotation.x+=.193*a.fear-.081*a.gait
   a.head.rotation.y+=Math.sin(clock*2.15)*.19*(1-a.fear)
   return
  }
  if(a.team)return
  // A separate acting track cross-fades complete authored poses rather than
  // accumulating independent sine waves on the same bones. The base movement
  // is still physically grounded by the existing leg IK.
  if(a.hp<=0)return
  if(!a.performance){
   const seed=EchoGround.hash(Math.floor(a.position.x),Math.floor(a.position.z),a.voice+1)
   a.performance=DawnActorMotion.create(seed,a.voice)
  }
  a.characterRig??=DawnCharacterRig.create(a.trait??.5,a.voice)
  const now=clock,dt=a.motionDt||.016
  // Select the newest actual event without inventing a new sensor.
  let event=null
  const pick=(kind,stamp,side,force,zone)=>{
   if(Number.isFinite(stamp)&&stamp<=now&&now-stamp<1.06&&(!event||stamp>event.stamp))event={kind,stamp,side,force,zone}
  }
  pick('hurt',a.struckAt,a.struckSide,.82,a.zone)
  pick('shock',a.shockAt,a.dodge,a.blastForce)
  pick('near',a.lastNear,a.dodge,.48)
  pick('notice',a.contactPoseAt,a.flank,.55)
  pick('notice',a.glanceAt,a.flank,.35)
  const speeds=a.motionFrame||{},m=a.characterRig
  const stateName=a.activityName||(a.duck>.45?'duck':a.patrol?'patrol':'hold')
  const d=DawnCharacterRig.step(m,{
   state:stateName,speed:Math.hypot(a.velocity,a.advance),yaw:a.rotation.y,
   side:speeds.side??0,forward:speeds.forward??0,turn:a.turnRate,
   stride:a.stride,load:a.paceState?.load??0,ready:a.ready,low:a.takeKnee,lowWeight:a.duck,
   leftSupport:Number(!a.legs[0].step?.swing),rightSupport:Number(!a.legs[1].step?.swing),
   reload:a.magTime>now,engaging:a.canEngage,dead:a.hp<=0,distance:Math.hypot(a.position.x-p.x,a.position.z-p.z),
   eventKind:event?.kind,eventStamp:event?.stamp,eventAge:event?now-event.stamp:Infinity,eventSide:event?.side,eventForce:event?.force,zone:event?.zone
  },dt)
  // Action curves and inertial pose are distinct layers on the same skeleton.
  const reaction=Math.max(a.contactPoseAt??-100,a.glanceAt??-100,a.shockAt??-100,a.struckAt??-100)
  const v=DawnActorMotion.step(a.performance,{
   state:stateName, speed:Math.hypot(a.velocity,a.advance), stride:a.stride,
   turn:a.turnRate,listening:!!a.social?.peer&&clock>=((a.social.peer.speechStarted)??0)&&clock<a.social.peer.speaking,
   gestureAllowed:!a.alert&&!a.canEngage&&!a.jump&&a.magTime<=clock&&a.warm<.08&&a.signal<.08,
   ready:a.ready,low:a.takeKnee,talking:clock<a.speaking||a.activityName==='chat',voicing:clock>=(a.speechStarted??0)&&clock<a.speaking,reactionKind:reaction===a.struckAt?'hurt':'notice',reaction:clock>=reaction&&clock-reaction<.45?reaction:null
  },a.motionDt||.016)
  if(a.human){G.human.presence.posture(a,v,d);G.human.surroundings.pose(a);return}
  // Keep cosmetic pelvis displacement inside the actual traversable
  // capsule. Preserve the base grounded gait and final foot/hand IK.
  const x=v[0]+d[0],z=v[2]+d[2]
  const prior=m.bodyProbe
  // The broad clearance radius includes the complete small additive
  // pelvis excursion. Cache until the native capsule moves materially.
  if(!prior||clock-prior.at>.18||Math.hypot(a.position.x-prior.x,a.position.z-prior.z)>.10)
   m.bodyProbe={x:a.position.x,z:a.position.z,at:clock,clear:W.clear(a.position.x,a.position.z,a.position.y,.43)}
  if(m.bodyProbe.clear){a.root.position.x+=x;a.root.position.z+=z}
  a.root.position.y+=v[1]+d[1]
  a.root.rotation.y+=v[3]+d[3];a.root.rotation.z+=v[4]+d[4]
  a.chest.rotation.x+=v[5]+d[5];a.chest.rotation.y+=v[6]+d[6];a.chest.rotation.z+=v[7]+d[7]
  a.head.rotation.x+=v[8]+d[8];a.head.rotation.y+=v[9]+d[9];a.head.rotation.z+=v[10]+d[10]
  if(a.period)a.period.performanceStress=Math.min(1,Math.abs(v[5]+d[5])*2+Math.abs(v[8]+d[8])+m.impact*.25)

 }
 // The routine shifts between walking the perimeter and warming up. Leave
 // one sentry outside even when the other guards meet at a barrel.
 function groundPoint(a,x,z){
  for(let i=0;i<22;i++){
   const r=i*.21,angle=i*2.4
   const X=x+Math.cos(angle)*r,Z=z+Math.sin(angle)*r
   if(W.clear(X,Z,a.position.y,.39))return {x:X,z:Z}
  }
  return null
 }
 function go(a,q,rate,threshold=.45){
  const arrival=Tactics.arrival(a.arrival,a.position,q,threshold)
  a.arrival=arrival.sample
  if(arrival.arrived)return false
  const pace=a.manner?.walk??1
  a.moveGoal=[q.x,q.z,rate*(1-.32*a.wounded)*pace]
  return true
 }
 function face(a,heading){
  a.face=a.turnTo.set(a.position.x+Math.sin(heading)*6,a.position.y+1.4,a.position.z+Math.cos(heading)*6)
 }
 // A small shared conversation beat for two resting game characters.
 // It is interrupted immediately by any existing gameplay alert and it
 // never transmits or derives player information. Different idle schedules
 // keep the ensemble from moving and gesturing in unison.
 function social(a){
  const f=a.social,u=a.position
  if(!f)return false
  let mate=f.peer
  if(mate&&(!bots.includes(mate)||mate.hp<=0||mate.alert||mate.scanning||mate.investigate>clock||clock>=f.until||dist(u,mate.position)>5.5||mate.social?.peer!==a)){
   if(mate.social?.peer===a){mate.social.peer=null;mate.social.reply=0;mate.social.next=Math.max(mate.social.next,clock+3)}
   f.peer=null;f.reply=0;f.next=Math.max(f.next,clock+3);mate=null
  }
  if(!mate&&clock>=f.next){
   f.next=clock+10+a.trait*9
   mate=bots.find(b=>b!==a&&b.social&&!b.social.peer&&!b.alert&&!b.scanning&&b.investigate<=clock&&assigned(b)===assigned(a)&&['watch','warm','chat'].includes(b.activityName)&&dist(u,b.position)>1.25&&dist(u,b.position)<5.5&&!screened(eye.copy(u).setY(u.y+1.4),waiting.copy(b.position).setY(b.position.y+1.4)))
   if(mate){const until=clock+2.7+a.trait*1.7;Object.assign(f,{peer:mate,until,reply:clock+.35});Object.assign(mate.social,{peer:a,until,next:until+10,reply:clock+1.35+a.trait*.45})}
  }
  if(!mate)return false
  state(a,'chat');a.face=a.turnTo.copy(mate.position).setY(mate.position.y+1.44)
  if(f.reply&&clock>=f.reply){
   // Wait for the other actor's utterance to finish, rather than having
   // both characters mime or overlap identical replies. Retry only within
   // this brief social beat; existing local voice concurrency cap still wins.
   if(clock<mate.speaking&&clock>=mate.speechStarted)f.reply=Math.min(f.until,mate.speaking+.17)
   else if(dist(u,p)<19&&clock<f.until-.32&&!callout(a,a.watch<1?'ready':'answer'))f.reply=clock+.36
   else f.reply=0
  }
  return true
 }
 function routine(a){
  const o=a.station,u=a.position
  if(a.social?.peer&&social(a))return
  const period=G.weather.day>.72?21:G.weather.cold>.6?13:16
  const shift=Math.floor((clock+Math.abs(o.x)*.7)/period)%o.n
  const warming=!a.reinf&&shift!==a.watch&&a.watch<2&&o.id!=='deck'
  if(warming){
   a.patrolPoint=null
   if(go(a,a.homePoint,1.32,.62)){state(a,'return');return}
   if(social(a))return
   state(a,'warm')
   a.face=a.turnTo.set(o.x,u.y+1,o.z)
   if(dist(u,p)<20&&clock>nextTalk&&callout(a,'ready')){
    nextTalk=clock+14
    const mate=bots.find(b=>b!==a&&assigned(b)===assigned(a)&&dist(u,b.position)<9)
    if(mate){mate.signalTo=a;mate.chatAt=clock+1.69;a.signalTo=mate}
   }
   return
  }
  if(a.chatAt&&clock>a.chatAt){
   if(clock-a.chatAt<1.2)callout(a,'answer')
   a.chatAt=0
  }
  if(!a.patrolPoint||clock>a.nextRoutine){
   const angle=.53*(a.lap=(a.lap||0)+1)+a.watch*1.97+Math.abs(o.x)*.2
   const radius=o.id==='deck'?3.2:5.6+rand()*3.8+G.weather.day*2-G.weather.storm
   const shelter=G.weather.rain>.77&&a.watch>0&&a.lap%3===2
   if(shelter){
    const spot=W.covers.find(m=>dist(m.position,u)<9&&m.scale.y>.94)
    if(spot) a.listenYaw=Math.atan2(spot.position.x-u.x,spot.position.z-u.z)
   }
   a.patrolPoint=groundPoint(a,o.x+Math.sin(angle)*radius,o.z+3+Math.cos(angle)*radius)
   a.nextRoutine=clock+9.6+rand()*4.8
   if(!shelter)a.listenYaw=angle
   if(!a.patrolPoint)a.patrolPoint=a.homePoint
  }
  if(go(a,a.patrolPoint,.97+.13*a.voice+.26*a.trait+.18*G.weather.storm,.71)){state(a,'patrol');return}
  if(social(a))return
  state(a,'watch')
  // A person looks somewhere, holds their gaze, then changes it. Previously
  // the whole torso oscillated continuously around a sine-wave heading.
  if(clock>=a.idleLookAt){
   a.idleCount=(a.idleCount||0)+1
   a.idleYaw=a.listenYaw+(EchoGround.hash(a.watch,a.idleCount,a.trait*531)-.5)*1.38
   a.idleLookAt=clock+1.25+a.trait*2.6+EchoGround.hash(a.idleCount,a.watch,93)*.75
  }
  face(a,a.idleYaw)
 }
 function investigate(a){
  const age=clock-Math.max(a.lastSight,a.lastReport)
  const route=a.reinf?a.station.q:a.station
  if(a.alert&&(a.human?clock>=a.human.mind.until:age>(a.reinf?20:14))){
   if(a.human)G.human.presence.forget(a)
   release(a);a.alert=a.announced=a.seen=false;a.certainty=0;a.investigate=0
   a.patrol=true;a.nextSearch=0;a.chatAt=0
   if(a.reinf&&!a.rallied){
    a.rallied=true
    a.homePoint.set(route.x+a.laneSide*4,a.position.y,route.z+3)
    a.station={...a.station,x:route.x,z:route.z,id:a.station.id}
   }
   routine(a);return
  }
  if(clock<a.restAt){a.face=a.memory;state(a,'listen');return}
  if(age>3&&a.heardKind==='sight'&&!a.lost){a.lost=true;a.restAt=clock+.44+.2*a.manner.tempo;callout(a,'lost');state(a,'listen');a.face=a.memory;return}
  const guard=a.watch===0&&bots.some(b=>b!==a&&assigned(a)===assigned(b)&&(b.investigate>clock||b.alert))
  if(guard&&age<3.3&&dist(a.position,a.memory)<24){
   a.face=a.memory;state(a,'overwatch')
   a.takeKnee=a.under>clock
   return
  }
  if(clock>=a.nextSearch||!a.search){
   const index=a.searchIndex++,r=index===0?1.5+a.watch*.7:3.4+rand()*4.7
   const angle=a.watch*1.9+index*2.39
   const check=a.human&&G.human.presence.search(a,index)
   a.search=check?groundPoint(a,check.x,check.z):groundPoint(a,a.memory.x+r*Math.cos(angle),a.memory.z+r*Math.sin(angle))
   a.nextSearch=clock+(index===0?8.8:4.25)+rand()*2.7
   a.hop=null
  }
  const target=a.search||a.memory
  const speed=a.heardKind==='order'?2.86:a.alert?1.89:1.21
  if(go(a,target,speed,.82)){
   state(a,'search');return
  }
  state(a,'sweep')
  face(a,Math.atan2(a.memory.x-a.position.x,a.memory.z-a.position.z)+1.18*Math.sin(clock*.96+a.home))
  if(clock-a.entered>1.61)a.nextSearch=0
 }
 function sidestep(a,origin,retreat,urgent){
  const u=a.position,mag=Math.max(.1,dist(u,origin))
  const dx=(origin.x-u.x)/mag,dz=(origin.z-u.z)/mag
  const along=retreat?(urgent?-5.8:-3.65):Math.min(3.8,Math.max(-1.4,(mag-16)*.51))
  for(let k of [1,-1,.58,-.58,0]){
   const lateral=k*a.laneSide*(urgent?2.8:4.85)
   const x=u.x+dz*lateral+dx*along,z=u.z-dx*lateral+dz*along
   if(W.clear(x,z,u.y,.37))return {x,z}
  }
 }
 function avoidGrenade(a){
  // Only the visible, near portion of the arc is predicted, including a
  // bounce. A wall shielding the listener also shields the warning.
  for(const f of shells){
   if(!f.active||f.due===a.lastGrenade||f.due-clock<.12)continue
   const q=f.shell.position,t=Math.min(.51,Math.max(0,f.due-clock))
   if(dist(a.position,q)>10||Math.abs(q.y-a.position.y)>4)continue
   const end={x:q.x+t*f.v.x,z:q.z+t*f.v.z}
   if(Math.min(dist(a.position,end),dist(a.position,q))>5.8||shieldedFromBlast(q,a))continue
   const escape=sidestep(a,dist(end,a.position)<dist(q,a.position)?end:q,true,true)
   release(a);a.evadeTo=escape;a.evadeUntil=f.due+.19;a.lastGrenade=f.due
   a.salvo=0;a.wait=Math.max(.27,a.wait)
   G.inContact(a,true,q)
  }
  if(clock>=a.evadeUntil)return false
  state(a,'evade')
  a.takeKnee=!go(a,a.evadeTo,3.95,.34)
  if(a.takeKnee)a.face=a.memory
  return true
 }
 function plan(a,d,suppressed){
  const u=a.position
  const flanker=a.role==='right'||a.role==='left'
  const friends=bots.filter(b=>b!==a&&assigned(b)===assigned(a)&&b.alert&&dist(b.position,u)<27)
  const onMove=friends.some(b=>b.moveGoal&&b.moveGoal[2]>1.98)
  const supporting=friends.some(b=>b.visibleTarget&&!b.moveGoal&&b.magTime<=clock)
  const crossing=a.blockedAt&&clock-a.blockedAt>.63
  const resolve=a.human?.mind.resolve??a.morale
  a.intent=Tactics.intent({range:d,wound:a.wounded,morale:resolve,trait:a.trait,flanker,
   pinned:suppressed||!!a.human?.mind.braced,blocked:!!crossing,covering:onMove&&d<31,backed:supporting})
  const retreat=a.intent==='retreat'
  const needMove=retreat||suppressed||crossing
  const flank=a.intent==='shift'
  const old=a.cover
  release(a);a.stanceAt=clock+3.85+rand()*2.4
  // Keep a rifle in position while a teammate crosses open ground.
  if(!needMove&&a.intent==='screen'){a.stanceAt=clock+.87+.48*a.trait;return}
  let dest=Tactics.selectCover({from:u,contact:a.memory,side:a.laneSide,retreat,flank,old},
   W.covers,(x,z)=>W.clear(x,z,u.y,.36),m=>a.staleRoute?.until>clock&&a.staleRoute.object===m||bots.some(b=>b!==a&&b.cover===m))
  if(dest&&!crossing&&(!retreat||dist(dest,a.memory)>d-.5)){
   a.cover=dest.m;a.coverPoint=dest;a.flank=dest.dir
   a.stanceAt=clock+Math.min(10,dist(u,dest)/2.7+4.5+rand()*2.2)
   a.holdUntil=0;a.peekUntil=0
  }else if(needMove||flank||d>29){
   a.bound=sidestep(a,a.memory,retreat||suppressed,false)
  }
  a.blockedAt=0
  if((a.coverPoint||a.bound)&&supporting&&clock>a.nextCall){
   a.lastSignal=clock;a.nextCall=clock+8
   if(flank)callout(a,'flank')
  }
 }
 function engage(a){
  const d=dist(a.position,a.memory),suppressed=a.under>clock
  const close=clock-a.lastSight<2.35
  a.face=a.memory
  if(clock<a.reactAt&&a.visibleTarget){
   state(a,'recognize');a.salvo=0;return
  }
  if(a.magTime>clock){
   a.takeKnee=true;state(a,'reload');return
  }
  if(a.cover&&!W.covers.includes(a.cover))release(a)
  if(a.blockedAt&&clock-a.blockedAt>.67)a.stanceAt=0
  if(a.visibleTarget&&a.lastFocus&&dist(a.lastFocus,a.memory)>3.2&&clock-a.planAt>1.15)a.stanceAt=0
  if(clock>=a.stanceAt&&!a.salvo&&(a.visibleTarget||suppressed)){
   a.planAt=clock;a.lastFocus=a.memory.clone();plan(a,d,suppressed)
  }
  const v=a.coverPoint
  if(v){
   const duck=clock<a.hideUntil||clock<a.holdUntil||suppressed
   if(duck||!a.peekUntil){
    if(go(a,v,suppressed?3.45:2.78,.39)){
     state(a,'cover');a.salvo=0;return
    }
    if(!a.peekUntil&&!a.holdUntil)a.holdUntil=clock+.37+rand()*.42+a.manner.hesitate*.64
    if(clock<a.holdUntil||clock<a.hideUntil||suppressed){
     a.takeKnee=true;a.peekUntil=0;state(a,'duck')
     a.wait=Math.min(a.wait,.46);return
    }
    a.peekUntil=clock+1.64+rand()*1.18+a.manner.reset*.21
   }
   if(clock>a.peekUntil&&!a.salvo){
    a.holdUntil=clock+.61+rand()*.69;a.peekUntil=0;state(a,'withdraw')
    a.takeKnee=!v.high;return
   }
   if(v.high&&go(a,v.peek,1.97,.3)){
    state(a,'lean');return
   }
   state(a,'peek')
  }else if(a.bound&&go(a,a.bound,suppressed?3.49:2.71,.58)){
   state(a,d<7.7||a.morale<.42?'retreat':'flank')
   a.salvo=0;return
  }else if(suppressed||clock<a.hideUntil&&d>9){
   a.takeKnee=true;state(a,'hunker');a.wait=Math.min(a.wait,.54);return
  }else{
   state(a,'hold')
   // Do not leave a free-standing character posing indefinitely when a
   // plan has no reachable cover; periodically change its visible stance.
   if(!a.holdBeat||clock>a.holdBeat){a.holdBeat=clock+a.manner.reset;a.restPose=clock}
   if(clock-a.restPose<.32&&a.wait>.8&&!a.salvo){state(a,'check');return}
  }
  a.canEngage=a.visibleTarget&&close&&clock>=a.reactAt
 }
 function choose(a){
  if(avoidGrenade(a))return
  // A short acted recovery explicitly belongs to the virtual NPC's
  // decision state, rather than restarting a walking action during a
  // hit/startle animation. Existing visibility/memory remains intact.
  const beat=Tactics.reactionBeat({hitAge:clock-a.struckAt,shockAge:clock-a.shockAt,zone:a.zone,flinch:a.flinch,shock:a.blastForce})
  if(beat||clock<a.recoverAt){
   state(a,'recover');a.face=a.visibleTarget?a.memory:null
   if(beat==='startle'&&a.blastForce>.45)a.takeKnee=true
   return
  }
  if(a.scanning&&!a.alert){a.face=a.turnTo;state(a,'notice');return}
  if(!a.alert&&clock>=a.investigate){routine(a);return}
  const recent=clock-a.lastSight<2.35||a.coverPoint&&clock-a.lastSight<4.8
  if(a.alert&&(a.visibleTarget||recent||a.under>clock||a.magTime>clock)){
   engage(a);return
  }
  if(a.cover||a.bound)release(a)
  investigate(a)
 }
 G.patrol=(a,dt)=>{
  a.moveGoal=a.face=null;a.takeKnee=a.canEngage=false
  const d=dist(a.position,p)
  look(a,d);receive(a)
  if(a.lowStrike&&clock-a.struckAt<1.8)a.wounded=1
  a.wounded=Math.max(0,a.wounded-dt*.074)
  a.morale=Math.min(.93,a.morale+(a.under<clock?.029:0)*dt)
  a.patrol=!a.alert
  if(a.human)G.human.presence.think(a,dt)
  if(a.social&&(a.alert||a.scanning||a.investigate>clock)){a.social.peer=null;a.social.reply=0}
  choose(a)
  if(a.human)G.human.surroundings.decide(a,dt)
  if(a.actVoice){
   const msg=a.actVoice
   const tooLate=clock>msg.until||dist(a.position,p)>25
   const wrong=msg.event==='idleReady'&&a.alert||msg.event==='cover'&&!a.visibleTarget||msg.event==='search'&&a.visibleTarget
   if(tooLate||wrong||clock>=msg.at&&callout(a,msg.event))a.actVoice=null
  }
  if(!a.face&&!a.moveGoal)face(a,a.rotation.y)
  if(!a.canEngage)a.salvo=0
  const warm=a.activityName==='warm',signal=clock-a.lastSignal
  // The connected rig now owns state blending; the old unused set of
  // parallel animation weights has been removed from every NPC tick.
  const m=a.manner
  if(clock>a.nextGesture&&!a.alert&&!a.moveGoal){a.gestureAt=clock;a.nextGesture=clock+3.5+3*m.tempo}
  const idleAge=clock-(a.gestureAt??-100)
  a.idleGesture=!a.alert&&!a.moveGoal&&a.magTime<=clock?ease(idleAge,0,.24)*(1-ease(idleAge,.55,1.06))*(1-a.ready):0
  a.warm+=((warm?1:0)-a.warm)*(1-Math.exp(-dt*(warm?4:12)))
  a.signal=(!a.canEngage&&!a.takeKnee&&a.magTime<=clock)?ease(signal,0,.13)*(1-ease(signal,.32,.63)):0
  a.gesture=a.warm>.005||a.signal>.005||a.idleGesture>.005
  if(a.gesture&&a.warm>.13)a.canEngage=false
 }
 function reinforcements(q,b){
  const dir=(b.wave*2.39+q.z*.15),side=b.wave%2?1:-1
  for(let i=0;i<b.count;i++){
   let angle=dir+i*.45
   const x=q.id==='counter'?side*(20+i*3):q.x+Math.cos(angle)*29
   const z=q.id==='counter'?85+i*3:q.z+Math.sin(angle)*29
   deployGuard({x,z,id:q.id,q,n:b.count},i,'wave-'+b.id+'-'+b.wave+'-'+i,true)
  }
 }
 function battle(dt){
  const b=G.data.battle
  if(!b)return
  const q=R.byId[b.id],d=dist(p,q)
  if(d>55){
   G.battleHint='ارجع إلى منطقة الدفاع'
   for(let a of bots.slice())if(a.reinf)remove(a,bots)
   return
  }
  if(b.wave>0&&b.deployed){
   reinforcements(q,b)
   if(bots.some(a=>a.reinf)){
    G.battleHint='هجوم '+b.wave+' / '+b.waves+'  ·  '+bots.filter(a=>a.reinf).length+' متبقّي'
    return
   }
   b.deployed=false
   if(b.wave>=b.waves){G.battleHint='';G.complete(q);return}
   b.delay=6
   G.save()
  }
  b.delay-=dt
  if(b.delay<=0){
   b.deployed=true;b.wave++;reinforcements(q,b)
   radio('rush',6,3)
  }
  G.battleHint='تعزيزات  ·  '+Math.max(0,Math.ceil(b.delay))+' ث'
 }
 G.defend=q=>{
  const spec=q.id==='counter'?R.opposition(G.data):{waves:q.id==='evac'?5:q.id==='platform'?4:3,count:q.unit,delay:4}
  if(G.seasonMode)spec.count=Math.max(1,Math.min(4,Math.round(spec.count*({easy:.75,normal:1,hard:1.25}[G.data.difficulty]||1))))
  G.data.battle={...spec,wave:0,id:q.id,deployed:false}
  G.save()
 }
 G.inCombat=()=>clock-lastFoe<4||clock-G.lastEnemyShot<5||clock-firedAt<2&&bots.some(a=>dist(a.position,p)<51)
 G.patrolTick=dt=>{
  if(G.seasonMode){const q=G.targets()[0];if(q?.repeat)G.data.eventActive=q.id}
  stream();battle(dt)
  if(!G.inCombat()&&hp<52&&clock-lastNoise>9)hp=Math.min(52,hp+dt*3.25)
 }
 G.hit=n=>{lastNoise=clock;if(n>0)G.controls?.buzz('damage');return G.seasonMode?n*({easy:.6,normal:1,hard:1.4}[G.data.difficulty]||1):n}
}
