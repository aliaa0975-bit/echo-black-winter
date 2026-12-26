// Playwright only. Test one live forest station, its real collision shapes,
// then release control to the full simulation. No test code in the release.
({id='well-0',seconds=28,dt=1/30})=>{
 const fail=[],check=(test,n)=>{if(!test)fail.push(n)}
 const W=G.world,mem=(a)=>a.memory.clone(),eye=new V(),probe=new V()
 const at=a=>a.head.getWorldPosition(eye)
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
 const initial=c.position.clone()
 G.travel(-31,680)
 clock+=.55;G.patrolTick(dt)
 let a=bots.find(b=>b.guardId===id)
 if(!a?.human)throw Error('Missing enhanced sentry '+id)
 const seed=a.human.seed,identity=a.human.identity
 const profile=a.human.profile
 const sense=(n,face=true)=>{for(let i=0;i<n;i++){
   clock+=dt
   if(face!==null)a.rotation.y=angle(a.position,c.position)+(face?0:Math.PI)
   G.patrol(a,dt)
 }}
 const N=t=>Math.round(t/dt)
 const clear=[],blocked=[]
 for(let ring of [4,5.5,6.8,8,10,12])for(let i=0;i<32;i++){
  const u=i*Math.PI/16,x=a.position.x+Math.sin(u)*ring,z=a.position.z+Math.cos(u)*ring
  if(!W.clear(x,z,a.position.y,.33))continue
  probe.set(x,G.floor({x,z,y:a.position.y})+1.62,z)
  ;(W.occluded(at(a),probe)?blocked:clear).push(probe.clone())
 }
 if(!clear.length||!blocked.length)throw Error('No exposed or occluded position')
 c.position.copy(blocked[0]);sense(N(3.4))
 const blockedSeen=a.visibleTarget||a.certainty>.05
 check(!blockedSeen,'Saw through a solid')
 c.position.copy(clear[0]);sense(N(2.1),false)
 check(!a.visibleTarget&&a.certainty===0,'Back of head sight')
 const cue=a.position.clone().add(new V(.39,1.1,.71))
 G.noise(cue,'step',9)
 const delivery=a.inbox?.at-clock
 const copy=a.inbox?new V(a.inbox.x,a.inbox.y,a.inbox.z):null
 check(delivery>0&&!a.alert,'Missing delayed step')
 cue.x+=110
 if(copy){
  sense(Math.floor(delivery/dt),false)
  check(a.memory.distanceTo(copy)>.01,'Sound arrived before schedule')
  sense(N(.57),false)
  check(a.memory.distanceTo(copy)<.001&&!a.visibleTarget,'Sound did not keep a private snapshot')
 }
 const heard=a.heardKind,noiseReply=a.human.mind.reply?.kind
 const sightStart=clock
 for(let i=0;i<N(6)&&!a.visibleTarget;i++)sense(1)
 const notice=clock-sightStart
 check(a.visibleTarget&&notice>=.16,'Sight/recognition timing')
 const frozen=mem(a)
 const unseen=blocked.find(b=>distance(frozen,b)>2)||blocked[0]
 c.position.copy(unseen)
 const hiddenStart=clock
 sense(1)
 const early=a.visibleTarget||a.canEngage||G.clearShot(a,at(a))
 check(!early,'Hidden target retained between scans')
 const blindStates=new Set()
 let seen=false
 for(let j=0;j<N(profile.recall+1.2);j++){
  sense(1)
  blindStates.add(a.activityName)
  if(a.visibleTarget||a.canEngage)seen=true
  if(clock-hiddenStart<4)check(a.memory.distanceTo(frozen)<.001,'Tracked hidden player position')
 }
 check(!seen,'Tracking through obstruction')
 check(!a.alert&&a.human.mind.notes.length===0,'Expired alert')
 check(blindStates.has('search')||blindStates.has('overwatch'),'No last-position search')
 // Stream out and back to get an unmodified, fresh patrol.
 G.travel(-145,782);clock+=.6;G.patrolTick(dt)
 check(!bots.includes(a),'Old patrol retained')
 G.travel(-31,676);clock+=.6;G.patrolTick(dt)
 a=bots.find(b=>b.guardId===id)
 check(a.human.identity===identity&&a.human.seed===seed,'Identity changed on stream')
 const shots=[],bad=[],states={},clips={},episodes=[],surfaces={},stamps=new Map()
 let speedMax=0,maxHeadSpeed=0,near=99,minPlayer=99,obstructed=0,liveFrames=0
 const previous=new Map(),read=new V(),beforeGun=enemyRound
 const add=(set,id,k)=>{if(k&&!(set[id]??=[]).includes(k))set[id].push(k)}
 const t0=clock,delta=()=>+(clock-t0).toFixed(4)
 enemyRound=(b,origin,...args)=>{
  const occluded=W.occluded(origin,c.position)||!DawnTactics.terrainClear(origin,c.position,W.terrain.height)
  if(!b.visibleTarget||!b.canEngage||occluded)bad.push([b.guardId,delta()])
  shots.push([b.guardId,delta()])
  beforeGun(b,origin,...args)
 }
 const free=n=>{
  for(let i=0;i<n&&run;i++){
   hp=100;simulate(dt);liveFrames++
   for(const b of bots){
    const p=b.position,id=b.guardId,h=b.human
    if(window.verifySoles)window.verifySoles(b,delta())
    add(states,id,b.activityName)
    add(clips,id,h?.clip)
    add(surfaces,id,W.surface(p))
    minPlayer=Math.min(minPlayer,distance(c.position,p))
    for(const y of bots)if(y!==b)near=Math.min(near,distance(p,y.position))
    if(h){
     const last=previous.get(b),v=b.head.getWorldPosition(read)
     if(!Number.isFinite(p.x+p.y+p.z+v.y+b.ready))fail.push('Invalid pose')
     const now=h.mind.reply
     if(now&&now.at!==stamps.get(b)){
      episodes.push({id,t:delta(),kind:now.kind,clip:now.clip,lag:now.lag})
      stamps.set(b,now.at)
     }
     if(last){
      speedMax=Math.max(speedMax,Math.hypot(last.x-p.x,last.z-p.z)/dt)
      maxHeadSpeed=Math.max(maxHeadSpeed,Math.abs(last.h-v.y)/dt)
     }
     previous.set(b,{x:p.x,z:p.z,h:v.y})
     if(!W.clear(p.x,p.z,p.y,.289))obstructed++
    }
   }
  }
 }
 try{
  free(N(1.65))
  const quiet=shots.length
  G.fired();free(N(seconds*.56))
  blastReflex(a,a.position.clone().add(new V(-1.25,.73,.18)),1.47)
  free(N(2.28))
  wound(a,1,c.position,a.position.clone().add(new V(-.16,.37,0)),'leg',-1)
  free(N(seconds*.44))
  check(liveFrames>=N(seconds),'Gameplay stopped')
  check(!bad.length,'Invalid shots')
  check(!obstructed,'Capsule inside obstacle')
  check(near>=.673,'Actor overlap')
  check(episodes.some(e=>e.id===id&&e.kind==='blast'),'No blast reaction')
  check(episodes.some(e=>e.id===id&&e.kind==='hit'),'No wound reaction')
  check(clips[id]?.length>4,'Insufficient animation coverage')
  return {id,seed,identity,profile,fail:[...new Set(fail)],clearCount:clear.length,blockedCount:blocked.length,
   blockedSeen,delivery,heard,noiseReply,recognitionSeconds:notice,early,blindStates:[...blindStates],
   hiddenTarget:unseen.toArray(),lastKnown:frozen.toArray(),quiet,shots:shots.length,bad,states,clips,episodes,
   near,minPlayer,speedMax,maxHeadSpeed,liveFrames,simulatedSeconds:delta(),obstructed,surfaces,
   world:{camps:W.camps.slice(0,32).map(o=>[o.q.id,o.x,o.z,o.q.unit]),
    stairs:G.props.stairwells.slice(0,3),doors:[...G.props.nearby.values()].filter(o=>o.d.type==='door').slice(0,8).map(o=>o.d)}}
 }finally{enemyRound=beforeGun}
}
