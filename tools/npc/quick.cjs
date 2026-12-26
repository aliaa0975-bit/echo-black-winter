// Same boot probe using the production actor, synthetic support, no WebGL.
const probe=require('../../tests/guard-driver.js')
const fs=require('node:fs')
const [hz,keys,path,id]=process.argv.slice(2)
const args={id:'well-0',rates:hz.split(',').map(Number),routes:keys.split(','),details:!!path,full:true}
const code=fs.readFileSync(__dirname+'/contacts.js','utf8')
probe((id?'actor.scale.fromArray('+JSON.stringify(id.split(',').map(Number))+');':'')+'return ('+code+')(args)',args).then(data=>{
 if(path)fs.writeFileSync(path,JSON.stringify(data))
 for(const {hz,key,shift95,maxSlip,stanceMin,stanceMax,swingMin,slope95,headMax,settled} of data)
  console.log(hz,key,shift95,maxSlip,stanceMin,stanceMax,swingMin,slope95,headMax,settled)
}).catch(err=>{console.error(err.stack);process.exitCode=1})
