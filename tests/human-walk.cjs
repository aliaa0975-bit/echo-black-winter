const assert=require('node:assert/strict')
const fs=require('node:fs')
const probe=require('./guard-driver.js')
const read=fs.readFileSync(__dirname+'/../tools/npc/gait.js','utf8')
// Same two forest actors. At 100 physics steps/s a late toe release used
// to lock the knee and then bend it by > 12 degrees on the next sample.
probe(`const m=(${read})()
 return bots.map(a=>({id:a.guardId,rows:m.strip(a,1.15,100,5)}))`,{pair:true}).then(data=>{
 assert.equal(data.length,2)
 const distinct=new Set()
 for(const {id,rows} of data){
  const walk=rows.filter(r=>r.t>1.37&&r.t<4.97)
  const values=k=>walk.map(r=>r[k])
  const span=k=>Math.max(...values(k))-Math.min(...values(k))
  const sum=v=>v.reduce((s,x)=>s+x,0)
  const rms=v=>Math.sqrt(sum(v.map(x=>x*x))/v.length)
  const travel=walk.at(-1).pz-walk[0].pz
  assert(travel>3.91&&travel<4.33,id+' route speed')
  assert(span('speed')>.035&&span('speed')<.24,id+' unmodulated or erratic pelvis speed')
  assert(span('hip')>.015&&span('hip')<.075,id+' pelvis travel')
  assert(span('chestYaw')<24&&span('chestYaw')>4,id+' rigid or over-rotated shoulders')
  assert(span('carryPitch')>.5&&span('carryPitch')<20,id+' independent low carry')
  for(const leg of 'RL'){
   const key=id+' '+leg
   const pose=values(leg+'Knee')
   const arc=values(leg+'Sole')
   assert(Math.max(...arc)>.019&&Math.max(...arc)<.095,key+' excessive lift on flat ground')
   assert(Math.max(...pose)>50&&Math.max(...pose)<80,key+' flexion angle')
   const peak=Math.max(...pose.slice(1).map((v,i)=>Math.abs(v-pose[i])))
   assert(peak<5.5,key+' knee pop in degrees '+peak)
   const residual=rms(walk.map(r=>r[leg+'Knee']-r[leg+'RefKnee']))
   assert(residual<13,key+' pose differs from loaded motion by '+residual+' deg RMS')
   assert(sum(values(leg+'Flat'))>78,key+' missing contacts')
  }
  assert(rows.slice(-33).every(r=>r.LFlat&&r.RFlat&&r.speed===0),id+' treadmill after stop')
  distinct.add(walk[42].clip)
 }
 assert.equal(distinct.size,2,'both walking captures must play')
 console.log('Forest rotation, contact, weight, knee arc and low carry verified on both guard rigs')
}).catch(e=>{console.error(e);process.exitCode=1})
