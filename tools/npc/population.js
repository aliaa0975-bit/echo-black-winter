// Test-only stress scenario. Stream guards from actual V87 stations via
// the game's own factory. Retain groups across unload so the full actor
// cap can be measured together. No extra actors in the published map.
({sample=180,dt=1/60})=>{
 const W=G.world,distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 function at(x,z){G.travel(x,z);clock+=.6;G.patrolTick(dt)}
 const look=a=>[a.guardId,a.human?.identity,a.human?.style,a.scale.x,a.scale.y,
  a.human?.seed,a.human?.profile.confidence,a.human?.profile.doubt,a.human?.variant]
 const list=()=>bots.map(look)
 at(-31,680)
 const first=list()
 if(first.length!==2)throw Error('Expected pair by well')
 at(-155,789)
 if(bots.some(a=>a.station.id==='well'))throw Error('Stale guard after unloading')
 at(-31,680)
 const returned=list()
 if(JSON.stringify(first)!==JSON.stringify(returned))throw Error('Identity changed on return')
 const stations=['house','bread','school','mine','clinic','tower','case']
 for(const id of stations){
  const cp=W.camps.find(a=>a.q.id===id)
  if(!cp)continue
  for(const a of bots)a.reinf=true
  at(cp.x,cp.z+13)
  if(bots.length===12)break
 }
 if(bots.length!==12)throw Error('Failed to stream full population '+bots.length)
 for(const a of bots)a.reinf=true
 at(-31,683.5)
 const all=bots.slice()
 const styles=list(),groups={}
 const V0=new V(),eye=new V()
 const rows=[]
 for(let row=0;row<5;row++)for(let j=0;j<6;j++){
  const x=-31+(j-2.50)*(1.61+.15*row)+(row%2)*.28,z=675.7-row*1.61
  const y=G.floor({x,z,y:0})
  if(!W.clear(x,z,y,.49))continue
  rows.push(new V(x,y,z))
 }
 if(rows.length<12)throw Error('Crowd area unavailable '+rows.length)
 c.lookAt(-31,1.02,675);c.updateMatrixWorld(true)
 const needed=[2,3,1,4,0,5]
 const order=[]
 for(const s of needed){
  const a=all.find(a=>a.human?.style===s)
  if(a)order.push(a)
 }
 for(const a of all)if(!order.includes(a))order.push(a)
 function arrange(n){
  bots.splice(0,bots.length,...order.slice(0,n))
  for(const a of all){
   a.visible=bots.includes(a)
   if(!a.visible)continue
   const i=bots.indexOf(a)
   a.position.copy(rows[i])
   a.rotation.y=Math.atan2(-.08*(a.position.x+31),1)
   a.alert=a.canEngage=a.takeKnee=false
   a.patrol=true;a.advance=a.velocity=0
   a.reinf=false;a.vector=[0,0];a.active=true
   a.homePoint.copy(a.position)
   a.station={...a.station,x:-31,z:673}
   a.moving=a.gesture=false
   a.wait=1.1
   a.visible=true
   if(a.human)G.human.resetMotion(a)
   else startGait(a)
   G.suppressModel(a)
   for(let j=0;j<22;j++)walk(a,dt)
   a.updateMatrixWorld(true)
  }
 }
 function cost(n){
  arrange(n)
  const cpu=[],clips=new Set()
  let invalid=0,inside=0,closest=Infinity
  for(let i=-50;i<sample;i++){
   clock+=dt
   const begin=performance.now()
   for(let j=0;j<n;j++){
    const a=bots[j]
    const move=(i+j*23)*.049
    a.vector=[.38*Math.sin(move),.5*Math.cos(move)]
    a.takeKnee=((j*23+i+50)%180)<26
    walk(a,dt);a.updateMatrixWorld(true)
   }
   if(i>=0)cpu.push(performance.now()-begin)
   for(let j=0;j<n;j++){
    const a=bots[j]
    for(let k=j+1;k<n;k++)closest=Math.min(closest,distance(a.position,bots[k].position))
    if(!W.clear(a.position.x,a.position.z,a.position.y,.285))inside++
    if(a.human)clips.add(a.human.clip)
    if(!Number.isFinite(a.head.getWorldPosition(eye).y+a.root.position.y))invalid++
   }
  }
  return {cpu,clips:[...clips],invalid,inside,closest}
 }
 for(const n of [1,2,6,12])groups[n]=cost(n)
 // Let the full AI take control from the arranged start in this room.
 arrange(12)
 const states=new Set(),clips=new Set()
 let gap=Infinity,inside=0,invalid=0,peakSpeed=0
 const ai=[]
 for(let frame=0;frame<Math.round(10/dt);frame++){
  clock+=dt
  const start=performance.now()
  for(let j=0;j<12;j++){
   const a=bots[j]
   G.patrol(a,dt);trackTarget(a,dt);walk(a,dt);G.afterGuard(a,dt);a.updateMatrixWorld(true)
  }
  if(frame>=30)ai.push(performance.now()-start)
  for(let j=0;j<12;j++){
   const a=bots[j]
   states.add(a.activityName)
   if(a.human)clips.add(a.human.clip)
   if(!Number.isFinite(a.head.getWorldPosition(eye).y+a.root.position.y))invalid++
   peakSpeed=Math.max(peakSpeed,Math.hypot(a.advance,a.velocity))
   if(!W.clear(a.position.x,a.position.z,a.position.y,.282))inside++
   for(let k=j+1;k<12;k++)gap=Math.min(gap,distance(a.position,bots[k].position))
  }
 }
 window.photoPatrol=arrange
 return {first,returned,styles,groups,exercise:{ai,seconds:10,gap,peakSpeed,inside,invalid,states:[...states],clips:[...clips]}}
}
