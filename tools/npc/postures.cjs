// Synthetic slope regression on the real guard. No renderer or game UI.
const run=require('../../tests/guard-driver.js')
const fs=require('node:fs')
const test=fs.readFileSync(__dirname+'/postures.js','utf8')
const [out,step=.16,rates='30',poses='crawl,kneel,sit']=process.argv.slice(2)
const args={interval:+step,rates:rates.split(',').map(Number),poses:poses.split(',')}
run(`
 G.stepClear=()=>true
 const output=[]
 let start=actor.position.clone()
 for(const hz of args.rates)for(const posture of args.poses){
  const grades=posture==='sit'?[null]:[null,[0,.19],[0,-.21],[.24,0],[-.17,.124]]
  for(const grade of grades){
   actor.position.copy(start)
   const d=(${test})({hz,posture,grade,interval:args.interval,frames:Math.round(5*hz),seat:posture==='sit'?{y:.54,z:-.43}:null})
   output.push({hz,...d})
   console.log(posture,hz,grade,'minima (m)',...['body','face','pack','rifle'].map(key=>Math.min(...d.rows.map(r=>r[key]))))
  }
 }
 return output`,args).then(data=>{
 if(out)fs.writeFileSync(out,JSON.stringify(data))
 if(data.some(d=>d.minGap<-.0005))process.exitCode=1
}).catch(e=>{console.error(e.stack);process.exitCode=1})
