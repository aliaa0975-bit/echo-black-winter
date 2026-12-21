// Run the complete test suite from either a checkout or a source download.
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const tests=fs.readdirSync(path.join(root,'tests')).filter(f=>f.endsWith('.cjs')).sort()
const failed=[]
function run(file,args=[]){
 return new Promise(resolve=>{
  const child=spawn(process.execPath,[file,...args],{cwd:root,stdio:['ignore','pipe','pipe']})
  let log=''
  const append=b=>{log=(log+b).slice(-8000)}
  child.stdout.on('data',append)
  child.stderr.on('data',append)
  child.on('error',e=>append(e.message))
  child.on('close',code=>{
   if(code===0)console.log('OK',file)
   else{console.error('FAIL',file,'\n'+log);failed.push(file)}
   resolve()
  })
 })
}
let current=0
async function worker(){
 while(current<tests.length)await run('tests/'+tests[current++])
}
;(async()=>{
 await run('tools/catalog.cjs',['--check'])
 await Promise.all([worker(),worker(),worker()])
 if(failed.length){
  console.error('Failed checks',...failed)
  process.exitCode=1
 }else console.log('Passed',tests.length,'tests and cue catalog verification')
})().catch(err=>{console.error(err);process.exitCode=1})
