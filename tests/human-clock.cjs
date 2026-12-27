// A repeated RAF timestamp should not consume a footprint, start a new
// contact or leave a non-finite skeleton on the next non-zero update.
const assert=require('node:assert/strict')
const probe=require('./guard-driver.js')
probe(`
 const result=[]
 for(const a of bots){
  a.takeKnee=false;a.patrol=true;a.activityName='patrol'
  const f=a.human.feet
  let duplicates=0,invalid=0,changed=0
  const read=()=>[a.position.x,a.position.z,a.velocity,a.advance,f.phase,f.tick,f.prep,
    f.vx,f.vz,f.ax,f.az,f.turn,f.speed,f.bodyY,a.head.matrixWorld.elements[13],
    ...a.legs.flatMap(l=>[l.step.phase,l.step.rise,l.knee.rotation.x,
      ...l.boot.matrixWorld.elements.slice(12,15)])]
  const tick=dt=>{
   clock+=dt;walk(a,dt);G.afterGuard(a,dt);a.updateMatrixWorld(true)
   const pose=read()
   if(!pose.every(Number.isFinite))invalid++
   return pose
  }
  const z=a.position.z
  for(let j=0;j<140;j++){
   a.vector=[0,j<4||j>104?0:j<78?1.15:2.18]
   const before=tick([1/60,1/30,1/20,1/120][j%4])
   if(j===4||j===5||j%3===1){
    const after=tick(0);duplicates++
    if(after.some((v,i)=>v!==before[i]))changed++
   }
  }
  result.push({id:a.guardId,duplicates,invalid,changed,travel:a.position.z-z})
 }
 return result`,{pair:true}).then(data=>{
 assert.equal(data.length,2)
 for(const r of data){
  assert.equal(r.invalid,0,JSON.stringify(r))
  assert.equal(r.changed,0,JSON.stringify(r))
  assert(r.duplicates>=45&&r.travel>2,JSON.stringify(r))
 }
 console.log('Duplicate timestamps ignored during patrol and recovery',data)
}).catch(e=>{console.error(e);process.exitCode=1})
