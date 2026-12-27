({id,hz})=>{
 const dt=1/hz
 G.travel(-145,782);clock+=.61;G.patrolTick(dt)
 delete G.data.defeated[id]
 G.travel(-31,676);clock+=.61;G.patrolTick(dt)
 const a=bots.find(b=>b.guardId===id)
 if(!a?.human)throw Error('No soldier available at the well')
 const p=a.position
 // Observe a walking actor close to the real well. No substitute ground
 // function and no positional correction from this test during the fall.
 a.position.set(-32,0,677)
 a.position.y=G.floor(a.position);a.rotation.y=.38;a.takeKnee=false
 a.vector=[.44,1.15]
 G.human.resetMotion(a)
 c.position.set(p.x+2.73,p.y+1.58,p.z+1.61)
 a.visible=true;G.suppressModel(a)
 for(let j=0;j<Math.round(.71*hz);j++){
  clock+=dt;walk(a,dt);G.afterGuard(a,dt)
 }
 a.updateMatrixWorld(true)
 const where=p.clone()
 const source=p.clone().add(new V(-.89,1.42,1.45))
 const kind='leg'
 wound(a,700,source,p.clone().add(new V(.14,.38,0)),kind,1)
 const start=clock
 c.fov=48
 c.updateProjectionMatrix()
 window.landingPose=fraction=>{
  while(clock-start<a.fallDuration*fraction-1e-6){
   clock+=dt;fall(a);droppedGun(a,dt)
  }
  a.updateMatrixWorld(true)
  const root=a.root.getWorldPosition(new V())
  const head=a.head.getWorldPosition(new V())
  const target=where.clone().lerp(root,.56)
  target.y=.5*root.y+.23*head.y+.21
  c.position.copy(where).add(new V(2.65,1.56,1.39))
  c.lookAt(target);c.updateMatrixWorld(true)
  return {fraction,age:clock-start,root:root.toArray(),head:head.toArray(),landed:!!a.landed,
   finite:a.skin.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)),
   lowMm:Math.min(...G.human.landing.probe(a,true))*a.scale.y*1000}
 }
 return {id,kind,hz,style:a.fallName,duration:a.fallDuration,origin:where.toArray()}
}
