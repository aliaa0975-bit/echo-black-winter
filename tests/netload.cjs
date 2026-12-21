const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(fs.readFileSync(__dirname+'/../dist/game.js','utf8')+fs.readFileSync(__dirname+'/audio-device.js','utf8')+`
;(async()=>{

mobile37=true
const initial37=akTimes.ak0[0]
slow37=true
prepareAudio()
const p=$('campaign').onclick()
$('district').onclick();$('campaign').onclick()
assert(!run&&entering&&$('start').disabled&&$('campaign').disabled)
await settle37()
assert.equal(resolves37.length,4)
assert(readyAudio()===false)
assert(log37.every(e=>e.src.buffer.prime))
for(const [i,r] of resolves37.entries()){
 assert(!run)
 r.next();await settle37();await settle37()
 if(i<3)assert(!run)
}
await p
assert(run&&woods&&sidearm&&!kit.rifle&&readyAudio())
assert.equal(Object.keys(hits37).length,4)
assert(Object.values(hits37).every(n=>n===1))
assert(Math.abs(akTimes.ak0[0]-initial37-.03)<.00001)
assert(Math.abs(clips.ak0[0]-initial37-.03)<.00001)
assert(log37.some(e=>e.src.buffer===samples&&e.a[1]===soundBank.receiver[0]))
assert(log37.filter(e=>e.src.loop&&e.src.buffer===samples).length===8)
reportGun(null,c.position,clock)
assert(log37.some(e=>e.src.buffer===samples&&e.a[1]===soundBank.p19_0[0]))
clock=.341;dispatchTick()
assert(log37.some(e=>e.src.buffer===lineBank))
finish('pause')
await $('start').onclick();assert(run&&!entering&&Object.values(hits37).every(n=>n===1))
slow37=false;mobile37=false;promise37=true
reset37();prepareAudio()
await settle37();assert(reels.every(r=>!!r.raw))
await $('start').onclick()
assert(run&&!city&&!woods&&Object.values(hits37).every(n=>n===1))
reset37();window.OfflineAudioContext=Device37
prepareAudio()
await settle37();await settle37()
assert(readyAudio()&&!ctx)
await $('district').onclick();assert(run&&city&&!woods&&readyAudio())
assert(hits37.action37===1&&hits37.horizon37===1&&hits37.ak37===1)
finish('pause');await $('listen').onclick();assert(demo&&demoAt!==null)
silenceDemo()
console.log('Slow first tap, first-attempt P19, radio, eight ambient loops, offline decode, WebKit callback, preload races and preview passed')
})().catch(e=>{console.error(e);process.exitCode=1})
`)
