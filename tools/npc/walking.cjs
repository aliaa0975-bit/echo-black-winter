// Replay fixed-speed walking on the loaded guards for quick, repeatable
// capture-to-rig comparisons. For live AI and the actual well run watch.py.
const fs=require('node:fs')
const path=require('node:path')
const probe=require('../../tests/guard-driver.js')
const code=fs.readFileSync(path.join(__dirname,'gait.js'),'utf8')
const [dest,hz='100',list='.89,.96,1.03,1.15,1.27,1.46,1.64,2.84,3.22',duration='5']=process.argv.slice(2)
fs.mkdirSync(dest,{recursive:true})
const args={hz:+hz,pair:true,speeds:list.split(',').map(Number),duration:+duration}
probe(`const rig=(${code})()
 const out=[]
 for(const a of bots)for(const speed of args.speeds)
  out.push({id:a.guardId,hz:args.hz,speed,seconds:args.duration,rows:rig.strip(a,speed,args.hz,args.duration)})
 return out`,args).then(all=>{
 for(const r of all){
  const key=r.id.slice(5)+'-'+r.speed
  fs.writeFileSync(path.join(dest,key+'.json'),JSON.stringify(r)+'\n')
  const t=r.rows.filter(r=>r.t>=1.32&&r.t<args.duration)
  const max=k=>Math.max(...t.map(r=>r[k]))
  const span=k=>max(k)-Math.min(...t.map(r=>r[k]))
  const rms=k=>Math.sqrt(t.reduce((s,r)=>s+(r[k+'Knee']-r[k+'RefKnee'])**2,0)/t.length)
  console.log(key,t[0].clip,...[max('RKnee'),max('LKnee'),rms('R'),rms('L'),
   max('RSole')*1000,max('LSole')*1000,span('hip')*1000,span('head')*1000,span('chestYaw')].map(k=>+k.toFixed(1)))
 }
}).catch(e=>{console.error(e);process.exitCode=1})
