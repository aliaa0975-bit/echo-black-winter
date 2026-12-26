// Exercise the shipped loader with interrupted, truncated and altered takes.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {webcrypto}=require('node:crypto')
const src=fs.readFileSync(__dirname+'/../dist/human/people.js','utf8')
async function attempt(fault,expected){
 const warnings=[]
 const fetch=async url=>{
  const name=url.split('?')[0]
  assert(/^human\/(motion|head|body|gear)\.bin$/.test(name))
  const data=fs.readFileSync(__dirname+'/../dist/'+name)
  if(name==='human/motion.bin'){
   if(fault==='no response')throw Error('Offline')
   if(fault==='missing')return {ok:false,status:404}
   if(fault==='cut')return {ok:true,arrayBuffer:async()=>data.slice(0,12).buffer.slice(0,12)}
   if(fault==='altered')data[data.length-1]^=1
   if(fault==='header')data.writeUInt32LE(100000,0)
  }
  return {ok:true,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.length)}
 }
 const context={fetch,crypto:fault==='header'?null:webcrypto,TextDecoder,console:{warn:(msg,e)=>warnings.push(String(e))}}
 const loader=vm.runInNewContext(src+'\nEchoPeople',context)
 const original=()=>false,G={suppressModel:original}
 await loader.load()
 loader.install(G)
 assert.equal(G.human,undefined)
 assert.equal(G.suppressModel,original)
 assert.equal(warnings.length,1,fault)
 assert.match(warnings[0],expected)
}
;(async()=>{
 for(const [mode,message] of [['no response',/Offline/],['missing',/404/],['cut',/Truncated NPC/],
     ['altered',/Damaged NPC/],['header',/Corrupt NPC/]])await attempt(mode,message)
 console.log('All five errors preserved the original renderer without partially installed guards')
})().catch(e=>{console.error(e);process.exitCode=1})
