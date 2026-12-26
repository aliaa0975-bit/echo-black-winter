// Probe active rig in the original map, optionally substituting a sloped
// or stepped height query for contact tests. No proxy bone measurements.
({id,grades,dt})=>{
 const W=G.world,reference=G.floor,tick=()=>{clock+=dt}
 const rows=[],local=new V(),point=new V()
 const types=['leg','arm','abdomen','chest','blast','shoulder']
 for(let j=0;j<grades.length;j++){
  const grade=grades[j],kind=types[j%types.length]
  G.floor=reference
  G.travel(-145,782);clock+=.55;G.patrolTick(dt)
  delete G.data.defeated[id]
  G.travel(-31,676);clock+=.55;G.patrolTick(dt)
  const a=bots.find(b=>b.guardId===id)
  if(!a?.human)throw Error('Missing patrol '+id)
  let x=-32,z=677,y=reference({x,z,y:0})
  if(grade!==null)G.floor=o=>grade==='stairs'?.139*Math.floor((o.z-z+.19)/.41):grade*(o.x-x)+.41*grade*(o.z-z)
  a.position.set(x,G.floor({x,z,y}),z)
  a.rotation.y=.37+.45*j;a.takeKnee=j%4===3
  a.vector=j%2?[.52,1.1]:[0,0]
  G.human.resetMotion(a)
  c.position.set(x+1.89,a.position.y+1.5,z+1.35)
  a.visible=true;G.suppressModel(a)
  for(let k=0;k<Math.round(.61/dt);k++){tick();walk(a,dt);G.afterGuard(a,dt)}
  a.updateMatrixWorld(true)
  const prev=a.root.getWorldPosition(new V())
  const source=a.position.clone().add(new V(j%2?2:-1,1.2,.5))
  wound(a,700,source,a.position.clone().add(new V(.13,kind==='leg'?.38:1.26,0)),kind,j%2?1:-1)
  let low=Infinity,finite=true,maxJump=0,air=0,final=null,unstable=0,atRest
  const seen=new Set()
  function gap(mesh,skinned){
   const position=mesh.geometry.attributes.position
   let floor=Infinity
   for(let k=0;k<position.count;k++){
    local.fromBufferAttribute(position,k)
    if(skinned)mesh.applyBoneTransform(k,local)
    local.applyMatrix4(mesh.matrixWorld)
    point.copy(local);point.y=a.position.y
    const ground=G.floor(point)
    floor=Math.min(floor,local.y-ground)
   }
   return floor*1000
  }
  const adj=a.human
  for(let k=0;k<Math.ceil((a.fallDuration+.41)/dt);k++){
   tick();fall(a);droppedGun(a,dt)
   a.updateMatrixWorld(true)
   const current=a.root.getWorldPosition(new V())
   maxJump=Math.max(maxJump,current.distanceTo(prev))
   prev.copy(current)
   finite=finite&&a.skin.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))
   if(k%4===0||a.landed&&!final){
    const probe=G.human.landing.probe(a,false)
    finite=finite&&probe.every(Number.isFinite)
    low=Math.min(low,...probe)
   }
   if(a.landed){
    if(!final){
     atRest=current.clone()
     final={body:gap(a.skin,true),face:gap(adj.face.face,false),pack:gap(adj.pack,false),
      clearance:Math.min(...G.human.landing.probe(a,true))*a.scale.y*1000}
    }
    unstable=Math.max(unstable,atRest.distanceTo(current))
   }
  }
  rows.push({grade,kind,dt,landed:a.landed,style:a.fallName,finite,unstable,final,low:low*1000,maxJump})
 }
 G.floor=reference
 return rows
}
