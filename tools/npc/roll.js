// Follow the material point closest to the ground *across* two consecutive
// support samples. The ankle moves around the toe when the heel rises. The
// low point also changes from heel to forefoot. Comparing the world position
// of two different low vertices would count that natural roll as skating.
(dense=false)=>{
 const previous=new WeakMap(),measures={},matrix=new T.Matrix4(),tread=new WeakMap()
 // At a stair nose the contact can move into a gap between tread blocks.
 // Use the dense production sole there, not just its convex hull.
 function pointsFor(h,j){
  if(!dense)return h.soles[j]
  const src=h.outsole
  let pair=tread.get(src)
  if(!pair){
   pair=[-1,1].map(sign=>{
    const points=[]
    for(let k=0;k<src.length;k+=3)points.push([sign*(.105+src[k]),.128+src[k+1],.01+src[k+2]])
    return points
   })
   tread.set(src,pair)
  }
  return pair[j]
 }
 function close(m,p){
  if(p.inContact&&p.steps>=2){
   m.supports.push({time:p.at,ticks:p.steps,pathMm:p.length,maxDeltaMm:p.peak})
  }
  p.inContact=false;p.steps=0
 }
 function sample(a,t){
  if(!a.human||!a.legs)return
  a.updateMatrixWorld(true)
  const history=previous.get(a)||[{},{}]
  previous.set(a,history)
  const d=measures[a.guardId]??={boot:a.human.boot,feet:[0,1].map(()=>({rows:[],supports:[]}))}
  for(let j=0;j<2;j++){
   const l=a.legs[j],state=l.step,p=history[j],m=d.feet[j]
   if(!state?.grip||state.swing||a.jump||a.human.feet.air){
    close(m,p);continue
   }
   const transform=matrix.multiplyMatrices(l.boot.matrixWorld,a.skin.skeleton.boneInverses[j?10:7]).elements
   const points=pointsFor(a.human,j),size=points.length
   if(p.vertices?.length!==size*3||p.step!==state){
    p.step=state;p.inContact=false;p.vertices=new Float64Array(size*3)
   }
   let lowest=Infinity,distance=0,minY=Infinity,contact=-1
   for(let i=0;i<size;i++){
    const [x,y,z]=points[i],k=i*3
    const X=transform[0]*x+transform[4]*y+transform[8]*z+transform[12]
    const Y=transform[1]*x+transform[5]*y+transform[9]*z+transform[13]
    const Z=transform[2]*x+transform[6]*y+transform[10]*z+transform[14]
    const height=Y-G.floor({x:X,z:Z,y:a.position.y})
    minY=Math.min(minY,height)
    if(p.inContact){
     const gap=height+p.vertices[k+1]
     if(gap<lowest){
      lowest=gap
      contact=i
      distance=1000*Math.hypot(X-p.vertices[k],Z-p.vertices[k+2])
     }
    }
    p.vertices[k]=X;p.vertices[k+1]=height;p.vertices[k+2]=Z
   }
   if(!Number.isFinite(minY+distance))throw Error('non-finite support sample')
   if(!p.inContact){
    p.inContact=true;p.at=t;p.steps=p.length=p.peak=0
   }else{
    p.steps++;p.length+=distance;p.peak=Math.max(distance,p.peak)
    m.rows.push({t,leg:j,contact,deltaMm:distance,lowMm:minY*1000,
     previousTilt:p.tilt,tilt:state.tilt,speed:a.human.feet.speed,
     phase:a.human.feet.phase,activeFeet:Number(!!a.legs[0].step.grip)+Number(!!a.legs[1].step.grip)})
   }
   p.tilt=state.tilt
  }
 }
 function summary(id){
  const feet=measures[id].feet
  const rows=feet.flatMap(f=>f.rows)
  const roll=rows.filter(r=>Math.max(Math.abs(r.tilt),Math.abs(r.previousTilt))>.02)
  function stats(samples){
   const peaks=samples.slice().sort((a,b)=>a.deltaMm-b.deltaMm),n=peaks.length
   if(!n)return {n}
   const peak=peaks.at(-1)
   return {n,mean:samples.reduce((t,r)=>t+r.deltaMm,0)/n,p95:peaks[Math.floor((n-1)*.95)].deltaMm,
    max:peak.deltaMm,leg:peak.leg,at:peak.t,from:peak.previousTilt,to:peak.tilt,low:peak.lowMm}
  }
  return {dense,stance:stats(rows),roll:stats(roll)}
 }
 return {sample,measures,summary}
}
