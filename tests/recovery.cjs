const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(fs.readFileSync(__dirname+'/../dist/game.js','utf8')+fs.readFileSync(__dirname+'/audio-device.js','utf8')+`
;(async()=>{

retry37='action37'
await $('campaign').onclick()
assert(run&&readyAudio()&&hits37.action37===2&&hits37['control-en37']===1)
ctx.state='interrupted';ctx.onstatechange()
assert(!run&&mode==='pause'&&!playing.size)
recoverAudio()
assert.equal(ctx.state,'running')
await $('start').onclick()
assert(run&&readyAudio()&&hits37.action37===2)
for(const bad of ['truncated','short','leader','offline']){
 reset37()
 if(bad==='short')short37='horizon37'
 if(bad==='leader')invalid37='horizon37'
 if(bad==='offline')broken37='horizon37'
 const get=globalThis.fetch
 if(bad==='truncated')globalThis.fetch=async (url,cfg)=>url.includes('horizon')?{ok:true,arrayBuffer:()=>new ArrayBuffer(12)}:get(url,cfg)
 await $('start').onclick()
 assert(!readyAudio()&&!run&&!entering&&!$('start').disabled&&!fieldBank)
 assert(lineBank&&samples&&!playing.size)
 assert($('goal').textContent.includes('الصوت'))
 globalThis.fetch=get
 invalid37=broken37=short37=''
 await $('start').onclick()
 assert(run&&readyAudio())
 assert(hits37.action37===1&&hits37['control-en37']===1)
}
reset37();state37='suspended'
await $('campaign').onclick()
assert(readyAudio()&&!run&&!entering)
state37='running';await $('campaign').onclick()
assert(run&&readyAudio()&&hits37.action37===1)
reset37();slow37=true
let pending=$('campaign').onclick()
onblur()
for(const job of resolves37)job.next()
await pending
assert(!run&&!entering&&!$('campaign').disabled)
console.log('Interruption, cached restart, short transfers, bad sync, decode error, network loss, permission retry and cancelled entry passed')
})().catch(e=>{console.error(e);process.exitCode=1})
`)
