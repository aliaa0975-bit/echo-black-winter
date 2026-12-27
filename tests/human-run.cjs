// Exercise both of the human sentries in the existing forest with their
// assigned motion banks. Evaluate the posed outsole, not just IK intent.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const probe=require('./guard-driver.js')
const gait=fs.readFileSync(path.join(__dirname,'../tools/npc/gait.js'),'utf8')
probe(`const rig=(${gait})()
 const out=[],bootMatrix=new T.Matrix4()
 for(const actor of bots){
  for(const speed of [2.84,3.22]){
   const height=[]
   const rows=rig.strip(actor,speed,100,5,(a,t)=>{
    if(t<=1.37||t>=4.97)return
    if(a.jump)throw Error('Unexpected jump state in an unobstructed run')
    a.updateMatrixWorld(true)
    let lowest=Infinity
    for(let i=0;i<2;i++){
     const m=bootMatrix.multiplyMatrices(a.legs[i].boot.matrixWorld,a.skin.skeleton.boneInverses[i?10:7]).elements
     for(const [x,y,z] of a.human.soles[i])lowest=Math.min(lowest,m[1]*x+m[5]*y+m[9]*z+m[13])
    }
    height.push(lowest)
   })
   out.push({id:actor.guardId,speed,rows,height})
  }
 }
 return out`,{pair:true}).then(trials=>{
 assert.equal(trials.length,4)
 const clips=new Set()
 for(const {id,speed,rows,height} of trials){
  const tag=id+' '+speed+' m/s'
  const group=rows.filter(r=>r.t>1.37&&r.t<4.97)
  const peak=k=>Math.max(...group.slice(1).map((r,i)=>Math.abs(r[k]-group[i][k])*100))
  const fraction=test=>group.filter(test).length/group.length
  let flight=0,longest=0,last=null
  const supports=[]
  for(const r of group){
   clips.add(r.clip)
   if(!r.LSupport&&!r.RSupport)longest=Math.max(++flight,longest)
   else{
    const foot=r.RSupport?'R':'L'
    if(foot!==last)supports.push(foot)
    last=foot;flight=0
   }
  }
  assert.equal(group.length,height.length,tag)
  assert(Math.abs((group.at(-1).pz-group[0].pz)/(group.at(-1).t-group[0].t)-speed)<.12,tag+' displacement')
  assert(supports.length>=9&&supports.length<=14,tag+' contact sequence')
  const air=fraction(r=>!r.LSupport&&!r.RSupport)
  assert(air>.14&&air<.32&&longest<=11,tag+' extended flight '+air+' '+longest)
  assert(Math.min(...height)>-.0005&&Math.max(...height)<.032&&Math.max(...height)>.012,tag+' clearance')
  assert(peak('head')<.61,tag+' vertical head snap')
  for(const leg of 'RL'){
   const rms=Math.sqrt(group.reduce((s,r)=>s+(r[leg+'Knee']-r[leg+'RefKnee'])**2,0)/group.length)
   assert(rms<13.5&&peak(leg+'Knee')<1040,tag+' '+leg+' knee discontinuity')
   const load=fraction(r=>r[leg+'Support'])
   assert(load>.29&&load<.48,tag+' '+leg+' support '+load)
  }
  assert(rows.slice(-33).every(r=>r.LFlat&&r.RFlat&&r.speed===0),tag+' stop')
 }
 assert.deepEqual([...clips].sort(),['jog','run'])
 console.log('Forest jog and run tested on both sentries at 100 Hz, including sole clearance, gait and joint rates')
}).catch(err=>{console.error(err);process.exitCode=1})
