const fs=require('node:fs')
const probe=require('../../tests/guard-driver.js')
const script=fs.readFileSync(__dirname+'/transition.js','utf8')
const [dest,json]=process.argv.slice(2)
const args=JSON.parse(json||'{}')
probe('return ('+script+')(args)',args).then(rows=>{
 if(dest)fs.writeFileSync(dest,JSON.stringify(rows)+'\n')
 const bad=rows.filter(r=>r.slip>.5||r.gap>.5||r.clamp||r.headDrop*r.hz>4500)
 console.log('cases',rows.length,'ankle',rows.filter(r=>r.slip>.5).length,
  'gap',rows.filter(r=>r.gap>.5).length,'clamp',rows.filter(r=>r.clamp).length,
  'head',rows.filter(r=>r.headDrop*r.hz>4500).length,'any',bad.length)
 for(const r of rows.sort((a,b)=>b.slip-a.slip).slice(0,4))
  console.log(r.pose,r.hz,r.hold,r.speed,r.direction,'mm',+r.slip.toFixed(3),
   'gap',+r.gap.toFixed(2),'lowest root',+r.minimum.toFixed(3),'peak head mm',+r.headDrop.toFixed(1))
}).catch(e=>{console.error(e);process.exitCode=1})
