// Evaluated only by the local browser test. Uses ECHO's game-built guard,
// bones and original controller. Isolate path obstacles for measured gait;
// the patrol test separately exercises live collision, sound and occlusion.
({id,rates,routes,details=false,distance=2.6,full=false,rolling=false})=>{
 const a=bots.find(b=>b.guardId===id)
 if(!a)throw Error('Missing '+id+' in '+bots.map(b=>b.guardId))
 const old={floor:G.floor,step:G.stepClear,clock,pos:a.position.clone(),eye:c.position.clone()}
 const x=-31,z=685
 const planes={
  ramp:(u,v)=>.235*v,cross:(u,v)=>.296*u,
  downhill:(u,v)=>-.245*v,stairs:(u,v)=>.142*Math.floor((v+.17)/.42),
  downstairs:(u,v)=>-.144*Math.floor((v+.21)/.41),
  rough:(u,v)=>.07*Math.sin(v*3.6+u*1.6)+.091*Math.cos(4.41*u-v)*Math.sin(v*3.1)+.073*v,
  rock:(u,v)=>.186*Math.exp(-(((v-2.11)*2.95)**2)-((u+.08)*2.8)**2)+.024*Math.sin(v*3.56)
 }
 const cases={
  restart:t=>[.29,t<.42||t>1&&t<2.11||t>2.23?1.7:0,0],
  pause:t=>[0,t<.22||t>.29&&t<.87||t>1.19&&t<2.4||t>2.71?1.67:0,0],
  spinStart:t=>[t>1.49?1.42:0,t>1.49?-1.61:0,Math.min(t*2.14,2.44)],
  rest:t=>[0,0,0],stroll:t=>[0,.73,0],walk:t=>[0,1.38,0],run:t=>[0,3.2,0],
  dash:t=>[0,4.12,0],back:t=>[0,-1.3,0],side:t=>[1.65,0,0],
  sideRun:t=>[-2.85,0,0],diagonal:t=>[1.33,1.07,0],
  turn:t=>[0,0,Math.min(Math.PI,2.18*t)],
  turnRound:t=>[0,0,Math.min(5.7,t*3.49)],
  hook:t=>[1.62*Math.sin(t*1.21),1.62*Math.cos(t*1.21),t*1.21],
  reverse:t=>[0,t<1.64?2.97:-2.67,0],
  switch:t=>[t<1.47?-2.18:1.84,t<1.47?.46:-.3,0],
  halt:t=>[0,t<1.72?3.1:0,0],
  knee:t=>[0,0,0,t>.48&&t<2.94],
  aim:t=>[0,0,0,false,t>.44&&t<2.79],
  blend:t=>[0,1.94+1.43*Math.sin(2.5*t),0],
  runSlope:t=>[0,3.12,0],trail:t=>[0,1.59,0],
  seated:t=>[0,0,0,false,false,t>.48&&t<2.94?'sit':null],
  prone:t=>[0,t>1.31&&t<2.75?.56:0,0,false,false,t>.41&&t<2.97?'crawl':null]
 }
 const zero=()=>0,result=[]
 const max=z=>Math.max(0,...z),q=(v,p)=>v.length?v.slice().sort((a,b)=>a-b)[Math.min(v.length-1,Math.floor(p*v.length))]:0
 const equal=(n)=>Number.isFinite(n)?Math.round(n*10000)/10000:null
 const v=new V(),v1=new V(),n=new V(),b=new T.Matrix4(),k=new T.Matrix4(),up=new V(0,1,0)
 const bone=a.skin.skeleton.boneInverses
 const bootPoints=()=>{
  const attr=a.skin.geometry.attributes,pt=attr.position,ix=attr.skinIndex,w=attr.skinWeight,soles=[[],[]]
  for(let i=0;i<pt.count;i++){
   if(pt.getY(i)>.036)continue
   const side=pt.getX(i)>0?1:0,idx=side?9:6
   let shin=0,boot=0
   for(let j=i*4;j<i*4+4;j++){
    if(ix.array[j]===idx)shin+=w.array[j]
    if(ix.array[j]===idx+1)boot+=w.array[j]
   }
   if(shin+boot>.998)soles[side].push([pt.getX(i),pt.getY(i),pt.getZ(i),shin])
  }
  return soles
 }
 G.stepClear=()=>true
 try{
 for(const hz of rates)for(const key of routes){
  const patch=rolling?globalThis.echoRollProbe(full):null
  const fn=cases[key]||cases.walk,dt=1/hz
  const ox=key==='trail'?-67:x,oz=key==='trail'?721:z
  const surf=key==='runSlope'?planes.ramp:planes[key]||zero
  G.floor=key==='trail'?old.floor:(s=>surf(s.x-ox,s.z-oz))
  const p=a.position
  p.set(ox,G.floor({x:ox,z:oz,y:0}),oz)
  c.position.set(ox,p.y+1.47,oz+distance)
  c.lookAt(p.clone().add(new V(0,1.2,0)))
  Object.assign(a,{takeKnee:false,magTime:0,advance:0,velocity:0,lastNear:-10,lastStartle:-10,wait:0,
    flinch:0,lookLead:0,torsoLead:0,signal:0,warm:0,talking:0,evadeUntil:0,gesture:false,fireAt:-5,
    under:0,pressTo:0,canEngage:false,visibleTarget:false,alert:false,patrol:true,duck:0,ready:0,
    activityName:'watch',startle:-6,struckAt:-6,salvo:0,changeAt:Infinity,cover:null})
  a.rotation.y=0
  a.root.scale.y=1
  if(a.human){Object.assign(a.human,{posture:null,limp:0,fatigue:0});G.human.resetMotion(a)}
  else startGait(a)
  a.visible=true;G.suppressModel(a)
  const samples=full?bootPoints():a.human?.soles||soleSamples
  if(!samples[0].length||!samples[1].length)throw Error('No weighted boots')
  const steps=[{},{}],drift=[],normals=[],treads=[],air=[],stance=[],shifts=[],out=[],clips=new Set()
  let highest=0,maxTurn=0,lost=0,travel=0,oldHead=0,oldYaw=0,dtMax=0
  const floor=(x,z)=>G.floor({x,z,y:p.y})
  const tilts=[[],[]]
  for(let i=-Math.floor(hz*.43);i<=Math.round(hz*4.78);i++){
   const t=i/hz,stop=t>3.55,start=t>=0
   const [vx,vz,yaw,knee,aim,posture]=fn(Math.max(0,Math.min(3.55,t)))
   a.vector=start&&!stop?[vx,vz]:[0,0]
   a.rotation.y=yaw;a.takeKnee=!!knee
   a.alert=a.canEngage=a.visibleTarget=!!aim;a.patrol=!a.alert
   if(a.human)a.human.posture=posture||null
   clock+=dt
   const prevX=p.x,prevZ=p.z
   c.position.set(p.x,p.y+1.54,p.z+distance)
   walk(a,dt);G.afterGuard(a,dt)
   a.updateMatrixWorld(true)
   if(a.human)clips.add(a.human.clip)
   if(i>=0&&patch)patch.sample(a,t)
   travel+=Math.hypot(prevX-p.x,prevZ-p.z)
   const head=a.head.matrixWorld.elements[13]
   if(i>=0){
    const change=Math.abs(head-oldHead)*1000
    highest=Math.max(highest,change);shifts.push(change)
    maxTurn=Math.max(maxTurn,Math.abs(yaw-oldYaw))
    dtMax=Math.max(dtMax,Math.hypot(p.x-prevX,p.z-prevZ))
   }
   oldHead=head;oldYaw=yaw
   for(let j=0;j<2;j++){
    const leg=a.legs[j],foot=leg.step,shin=j?9:6
    const matrix=leg.boot.matrixWorld.elements
    const x=matrix[12],y=matrix[13],z=matrix[14],last=steps[j]
    const stable=!foot.swing&&Math.abs(foot.tilt)<.02
    if(i>=0&&stable&&last.stable){
     drift.push(Math.hypot(x-last.x,z-last.z)*1000)
     const len=.045
     n.set(floor(x-len,z)-floor(x+len,z),2*len,floor(x,z-len)-floor(x,z+len)).normalize()
     v.set(matrix[4],matrix[5],matrix[6])
     // Geometric sole normal of a nonuniformly scaled skin.
     v.applyAxisAngle(up,-a.rotation.y)
     v.x/=a.scale.x*a.scale.x;v.z/=a.scale.z*a.scale.z;v.y/=a.scale.y*a.scale.y
     v.applyAxisAngle(up,a.rotation.y).normalize()
     normals.push(n.angleTo(v)*180/Math.PI)
     // A symmetric difference crossing a riser measures the edge, not
     // the tread supporting the foot. Retain the raw statistic as well.
     if(key==='stairs'||key==='downstairs')treads.push(up.angleTo(v)*180/Math.PI)
    }
    const boot=b.multiplyMatrices(leg.boot.matrixWorld,bone[shin+1]).elements
    const legM=k.multiplyMatrices(leg.knee.matrixWorld,bone[shin]).elements
    let min=Infinity
    for(const point of samples[j]){
     const [dx,dy,dz,w]=point
     let X=boot[0]*dx+boot[4]*dy+boot[8]*dz+boot[12]
     let H=boot[1]*dx+boot[5]*dy+boot[9]*dz+boot[13]
     let Z=boot[2]*dx+boot[6]*dy+boot[10]*dz+boot[14]
     if(w){
      X+=w*(legM[0]*dx+legM[4]*dy+legM[8]*dz+legM[12]-X)
      H+=w*(legM[1]*dx+legM[5]*dy+legM[9]*dz+legM[13]-H)
      Z+=w*(legM[2]*dx+legM[6]*dy+legM[10]*dz+legM[14]-Z)
     }
     min=Math.min(min,H-floor(X,Z))
    }
    if(!Number.isFinite(x+y+z+head+min))lost++
    if(i>=0){
     ;(foot.swing?air:stance).push(min*1000)
     if(details)out.push({t,foot:j,x,y,z,stable,swing:!!foot.swing,clear:min*1000,tilt:foot.tilt,
       root:p.toArray(),target:foot.ankle?.toArray(),hip:a.root.position.toArray(),knee:a.duck,head,
       yaw:a.rotation.y,tick:a.human?.feet.tick,at:foot.at,phase:foot.phase,rise:foot.rise,span:foot.span})
    }
    last.x=x;last.z=z;last.stable=stable
   }
  }
  const m=a.human?.feet||a.paceState
  result.push({id,key,hz,...(patch?{patch:patch.summary(id)}:{}),style:a.human?.style,boot:a.human?.boot,samples:samples[0].length,clips:[...clips],
    headMin:details?equal(Math.min(...out.map(r=>r.head-r.root[1]))):null,planted:drift.length,shift95:equal(q(drift,.95)),maxSlip:equal(max(drift)),
    stanceMin:equal(q(stance,0)),stanceMax:equal(q(stance,1)),swingMin:equal(q(air,0)),
    slope95:equal(q(normals,.95)),tread95:treads.length?equal(q(treads,.95)):null,head95:equal(q(shifts,.95)),headMax:equal(highest),
    travel:equal(travel),angleMax:equal(maxTurn),stepMax:equal(dtMax),
    settled:m.settled,contacts:m.footfalls??m.step,late:a.legs.some(l=>!!l.step.swing),lost,out})
 }
 }finally{clock=old.clock;G.stepClear=old.step;G.floor=old.floor;a.position.copy(old.pos);c.position.copy(old.eye)}
 return result
}
