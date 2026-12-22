// Run on a fresh episode after skipping the film. Use the live rigs, rays,
// cover meshes, collision field and bullet code. Keep the player alive for
// the duration of the observation so the patrol has time to change roles.
()=>{
 const G=expedition
 const check=(ok,label)=>{if(!ok)throw Error('Patrol: '+label)}
 G.data.done.mouth=G.data.done.track=true
 G.data.selected='mid'
 G.travel(-31,676)
 let states=new Set(),shots=0,bad=0
 const record=enemyRound
 enemyRound=(a,origin,...args)=>{
  if(!a.visibleTarget||!a.canEngage||screened(origin,c.position))bad++
  shots++
  record(a,origin,...args)
 }
 const tick=n=>{
  for(let i=0;i<n;i++){
   hp=100;simulate(.05)
   for(const a of bots)states.add(a.activityName)
  }
 }
 try{
  tick(10)
  check(bots.length===2&&states.has('warm')&&states.has('patrol'),'fire barrel rotation')
  check(!shots,'premature fire')
  G.fired()
  tick(350)
  check(shots>0&&!bad,'no firing without sight')
  check(states.has('cover')&&states.has('duck')&&states.has('peek'),'move, duck, peek')
  check(bots[0].cover!==bots[1].cover||!bots[0].cover,'reservation')
  // Close a test shutter across the camp. The new position is behind the
  // shutter and off the route. It must not enter the patrol's memory.
  const before=shots
  const wall=box(-31,2,673.5,112,6,.51,wood)
  wall.updateMatrixWorld(true);solid.push(wall)
  c.position.x=-26
  check(bots.every(a=>!observes(a)),'shutter fixture')
  states.clear()
  tick(12)
  check(bots.every(a=>!a.visibleTarget&&a.memory.x< -27),'last sighting')
  tick(109)
  const blindShots=shots-before
  check(!blindShots&&states.has('search'),'search while blind')
  solid.splice(solid.indexOf(wall),1);s.remove(wall)
  const a=bots[0],start=a.position.clone()
  const f={active:true,due:clock+1.7,v:new V(),shell:{position:start.clone().add(new V(.35,.89,.07))}}
  shells.push(f)
  try{
   G.patrol(a,.05)
   check(a.activityName==='evade'&&!a.canEngage,'grenade reflex')
  }finally{shells.splice(shells.indexOf(f),1)}
  tick(17)
  check(a.position.distanceTo(start)>.35||a.takeKnee,'escape or brace')
  return {shots:before,blindShots,evaded:true}
 }finally{enemyRound=record}
}
