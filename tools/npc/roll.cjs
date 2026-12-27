// Run on the existing ECHO bodies and their two distinct outsoles.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const [output,base=path.resolve(__dirname,'../..'),set='20,30,60,120',speeds='.89,.96,1.15,1.27,1.46']=process.argv.slice(2)
const probe=require(path.resolve(base,'tests/guard-driver.js'))
const load=n=>fs.readFileSync(path.join(__dirname,n+'.js'),'utf8')
assert(output,'Output file required')
const program=`
  const strip=(${load('gait')})().strip
  const data=[]
  for(const actor of bots){
   for(const hz of args.hz)for(const speed of args.speeds){
    const roll=(${load('roll')})()
    strip(actor,speed,hz,5.5,(actor,t)=>{if(t>=1.3&&t<5.49)roll.sample(actor,t)})
    const {boot,feet}=roll.measures[actor.guardId]
    for(let i=0;i<2;i++){
     const foot=feet[i],side=i?'L':'R'
     const abs=Math.abs,rows=foot.rows
     const peak=rows.reduce((a,b)=>a.deltaMm>b.deltaMm?a:b)
     const stats=raw=>{
      const values=raw.slice().sort((a,b)=>a-b),n=values.length
      if(!n)return {n}
      return {n,mean:values.reduce((t,v)=>v+t,0)/n,p95:values[Math.floor(.95*(n-1))],max:values.at(-1)}
     }
     // A whole support must start *inside* the measured window.
     const complete=foot.supports.filter(s=>s.time>1.3+1/hz)
     const group=test=>stats(rows.filter(test).map(r=>r.deltaMm))
     data.push({id:actor.guardId,hz,side,boot,speed,peak,
      minGapMm:Math.min(...rows.map(r=>r.lowMm)),maxGapMm:Math.max(...rows.map(r=>r.lowMm)),
      supportPath:stats(complete.map(s=>s.pathMm)),sample:group(()=>true),
      flat:group(r=>abs(r.tilt)<=.02&&abs(r.previousTilt)<=.02),
      heel:group(r=>Math.min(r.tilt,r.previousTilt)<-.02),
      toe:group(r=>Math.max(r.tilt,r.previousTilt)>.02)})
    }
   }
  }
  return data
`
const args={pair:true,hz:set.split(',').map(Number),speeds:speeds.split(',').map(Number)}
probe(program,args).then(rows=>{
 assert.equal(rows.length,4*args.hz.length*args.speeds.length)
 assert.equal(new Set(rows.map(a=>a.boot)).size,2)
 for(const row of rows){
  assert(row.supportPath.n&&row.sample.n&&row.flat.n&&row.toe.n&&row.heel.n,JSON.stringify(row))
  assert(row.minGapMm>-.5&&row.maxGapMm<3,JSON.stringify(row))
 }
 fs.writeFileSync(output,JSON.stringify(rows,(_,v)=>typeof v==='number'?+v.toFixed(6):v,1)+'\n')
 for(const key of ['supportPath','sample','flat','heel','toe']){
  const n=rows.reduce((s,r)=>s+r[key].n,0),total=rows.reduce((s,r)=>s+r[key].mean*r[key].n,0)
  console.log(key,n,'mean mm',+(total/n).toFixed(5),'peak mm',+Math.max(...rows.map(r=>r[key].max)).toFixed(5))
 }
}).catch(err=>{console.error(err);process.exitCode=1})
