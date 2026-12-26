// CPU/web field probe. Guard begins a natural adjustment step while kneeling.
// Restart at different phases, accelerate in an oblique direction and turn.
({id='well-0',rates=[30],angles=[-2.3,0,1.27,2.3],holds=[.27,.38,.51,.67,1.2],
  poses=['kneel'],speeds=[3.28],trace=false,paths=null})=>{
 const a=bots.find(b=>b.guardId===id),h=a.human
 const old={floor:G.floor,step:G.stepClear,clock}
 const tests=[]
 if(paths)tests.push(...paths)
 else for(const hz of rates)for(const pose of poses)for(const speed of speeds)
  for(const hold of holds)for(const direction of angles)tests.push({hz,pose,speed,hold,direction})
 const results=[]
 G.floor=()=>0;G.stepClear=()=>true
 try{
  for(const test of tests){
   const {hz,pose,speed,hold,direction}=test
   const dt=1/hz
   clock=18
   Object.assign(a,{takeKnee:false,magTime:0,advance:0,velocity:0,lastNear:-10,lastStartle:-10,wait:0,
    flinch:0,lookLead:0,torsoLead:0,signal:0,warm:0,talking:0,evadeUntil:0,gesture:false,fireAt:-5,
    under:0,pressTo:0,canEngage:false,visibleTarget:false,alert:false,patrol:true,duck:0,ready:0,
    activityName:'watch',startle:-6,struckAt:-6,salvo:0,changeAt:Infinity,cover:null})
   a.position.set(-28,0,650);a.rotation.set(0,0,0);a.root.rotation.set(0,0,0);a.root.scale.y=1
   Object.assign(h,{posture:null,limp:0,fatigue:0,seatPosition:undefined,seatHeight:undefined})
   G.human.resetMotion(a)
   let oldY,head,slip=0,drop=0,peak=0,headDrop=0,moving=0,minimum=2,gap=0,clamp=0
   const foot=[{},{}],samples=[]
   const lo=Math.round(hold*hz)
   for(let frame=-lo-Math.round(.4*hz);frame<Math.round(1.48*hz);frame++){
    const before=frame<0&&frame>=-lo,go=frame>=0
    a.takeKnee=before&&pose==='kneel'
    h.posture=before&&pose!=='kneel'?pose:null
    const angle=Math.min(Math.abs(direction),Math.max(0,(frame+1)*dt*3.82))*Math.sign(direction)
    a.rotation.y=angle
    a.vector=go?[speed*Math.sin(direction),speed*Math.cos(direction)]:[0,0]
    c.position.set(a.position.x,1.54,a.position.z+4.01)
    clock+=dt
    walk(a,dt);G.afterGuard(a,dt)
    a.updateMatrixWorld(true)
    const y=a.root.position.y,headNow=a.head.matrixWorld.elements[13]
    const f=h.feet
    if(go){
     drop=Math.max(drop,Math.abs(y-oldY)*1000)
     headDrop=Math.max(headDrop,Math.abs(headNow-head)*1000)
     if(f.speed>1.94)minimum=Math.min(minimum,y)
    }
    head=headNow;oldY=y
    const row=trace?[frame,angle,f.speed,y,head,f.tick,f.next,f.first]:null
    for(let i=0;i<2;i++){
     const prev=foot[i],l=a.legs[i],q=l.step,b=l.boot.matrixWorld.elements
     const flat=!q.swing&&Math.abs(q.tilt)<.02
     const d=Math.hypot(b[12]-prev.x,b[14]-prev.z)*1000
     if(flat&&prev.flat&&go){
      slip=Math.max(slip,d)
      if(f.speed>.3)moving++
     }
     const hip=l.hip.position.clone().applyQuaternion(a.root.quaternion).add(a.root.position)
     const distance=hip.distanceTo(q.ankle)
     if(go&&q.grip){
      peak=Math.max(peak,distance)
      gap=Math.max(gap,Math.abs(q.ankle.y*a.scale.y-b[13])*1000)
      if(distance>.773)clamp++
     }
     if(trace)row.push(q.swing?1:0,q.phase,q.tilt,distance,q.x,q.z)
     prev.x=b[12];prev.z=b[14];prev.flat=flat
    }
    if(trace)samples.push(row.map(n=>+n.toFixed(4)))
   }
   const sum={...test,id,slip,drop,headDrop,peak,gap,moving,minimum,clamp}
   if(trace)sum.trace=samples
   results.push(sum)
  }
 }finally{G.floor=old.floor;G.stepClear=old.step;clock=old.clock}
 return results
}
