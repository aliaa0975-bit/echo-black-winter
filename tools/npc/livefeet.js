// Called only by the field harness. Observe ordinary game ticks after AI,
// steering and animation. Do not replace collision, terrain, input or walks.
()=>{
 const data={},last=new WeakMap(),mat=new T.Matrix4()
 window.verifySoles=(actor,t)=>{
  if(!actor.human)return
  actor.updateMatrixWorld(true)
  const f=actor.human.feet
  const d=data[actor.guardId]??={frames:0,invalid:0,unsupported:0,pairs:0,moving:0,
   maxAnkle:0,maxVertex:0,minClearance:Infinity,maxClearance:-Infinity,events:[],poses:{}}
  d.frames++
  d.poses[actor.activityName]=(d.poses[actor.activityName]||0)+1
  const history=last.get(actor)||[{},{}]
  last.set(actor,history)
  if(window.logLiveSteps){
   const round=v=>typeof v==='number'?+v.toFixed(5):v
   const take=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,round(v)]))
   const pick=(o,s)=>take(Object.fromEntries(s.split(' ').map(k=>[k,o[k]])))
   const legs=actor.legs.map(l=>{
    const pt=l.step,hip=l.hip.position.clone().applyQuaternion(actor.root.quaternion).add(actor.root.position)
    return {...pick(pt,'x z yaw swing grip at phase span tilt rise landing drive toX toZ finish localX localZ placing'),
         target:pt.ankle.toArray().map(round),d:round(hip.distanceTo(pt.ankle)),hip:hip.toArray().map(round),
         boot:l.boot.matrixWorld.elements.slice(12,15).map(round)}
   })
   ;(d.ring??=[]).push({t,mode:actor.activityName,clip:actor.human.clip,jump:!!actor.jump,pose:actor.human.posture,
     knee:actor.takeKnee,pos:actor.position.toArray().map(round),yaw:round(actor.rotation.y),
     root:actor.root.position.toArray().map(round),legs,
     ...pick(f,'tick speed next first rate move dash moving side turn vx vz forward adjusting settled intent back stop knee seat crawl bodyY bearing requestSpeed prep')})
   if(d.ring.length>34)d.ring.shift()
  }
  for(let j=0;j<2;j++){
   const leg=actor.legs[j],s=leg.step,prev=history[j]
   const planted=!!s&&!s.swing&&Math.abs(s.tilt)<.02&&!actor.jump&&!f.air
   const M=leg.boot.matrixWorld.elements
   const points=actor.human.soles[j]
   const current=mat.multiplyMatrices(leg.boot.matrixWorld,actor.skin.skeleton.boneInverses[j?10:7]).elements
   const ankle=Math.hypot(M[12]-prev.ax,M[14]-prev.az)*1e3
   let minimum=Infinity,delta=0
   if(planted){
    prev.vertices??=new Float64Array(points.length*2)
    for(let i=0;i<points.length;i++){
     const [x,y,z]=points[i],b=i*2
     const X=current[0]*x+current[4]*y+current[8]*z+current[12]
     const Y=current[1]*x+current[5]*y+current[9]*z+current[13]
     const Z=current[2]*x+current[6]*y+current[10]*z+current[14]
     const floor=G.floor({x:X,z:Z,y:actor.position.y})
     minimum=Math.min(minimum,(Y-floor)*1e3)
     if(prev.planted)delta=Math.max(delta,Math.hypot(X-prev.vertices[b],Z-prev.vertices[b+1])*1e3)
     prev.vertices[b]=X;prev.vertices[b+1]=Z
    }
    d.minClearance=Math.min(minimum,d.minClearance);d.maxClearance=Math.max(minimum,d.maxClearance)
    if(prev.planted){
     d.pairs++;if(f.speed>.2)d.moving++
     d.maxAnkle=Math.max(ankle,d.maxAnkle);d.maxVertex=Math.max(delta,d.maxVertex)
     if((delta>3||minimum<-.5||minimum>8)&&d.events.length<16){
      if(d.ring&&ankle>2&&!d.failure)d.failure=d.ring.slice()
      d.events.push({t,j,ankle,delta,minimum,speed:f.speed,mode:actor.activityName,clip:actor.human.clip})
     }
    }
    if(!Number.isFinite(delta+minimum+M[12]))d.invalid++
   }else d.unsupported++
   prev.planted=planted;prev.ax=M[12];prev.az=M[14]
  }
 }
 window.liveSoleResults=data
}
