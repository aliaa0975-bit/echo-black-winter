const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const probe=require('./guard-driver.js')
const load=name=>fs.readFileSync(path.join(__dirname,'../tools/npc',name+'.js'),'utf8')
// Track a single material point across frames, including the moment when
// the heel comes up. A flat boot alone would miss roll-induced sliding.
probe(`const rig=(${load('gait')})(),stats=[]
 for(const a of bots)for(const hz of [20,60,120]){
  const m=(${load('roll')})()
  rig.strip(a,1.15,hz,5.5,(a,t)=>{if(t>=1.3&&t<5.49)m.sample(a,t)})
  const {boot,feet}=m.measures[a.guardId]
  for(const {rows,supports} of feet){
   const all=rows.map(r=>r.deltaMm)
   stats.push({hz,boot,peak:Math.max(...all),count:all.length,
    steps:supports.filter(s=>s.time>1.3+1/hz).length,
    heel:rows.some(r=>r.tilt<-.02),toe:rows.some(r=>r.tilt>.02),
    min:Math.min(...rows.map(r=>r.lowMm)),max:Math.max(...rows.map(r=>r.lowMm))})
  }
 }
 return stats`,{pair:true}).then(data=>{
 assert.equal(data.length,12)
 assert.equal(new Set(data.map(v=>v.boot)).size,2)
 for(const d of data){
  assert(d.steps>=2&&d.heel&&d.toe&&d.count>d.hz,JSON.stringify(d))
  assert(d.min>-.5&&d.max<3&&d.peak<.4,JSON.stringify(d))
 }
 console.log('Heel to toe tracking verified on both walking rigs at 20, 60 and 120 Hz')
}).catch(e=>{console.error(e);process.exitCode=1})
