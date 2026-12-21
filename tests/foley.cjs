const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
let events=[],voices=[]
function stub(){return {gain:{},Q:{},frequency:{},pan:{},playbackRate:{},connect(n){return n},start(t,off,len){events.push(off);this.when=t;voices.push(this)},stop(){this.stopped=true}}}
ctx={resume(){},currentTime:0,createGain:stub,createBufferSource:stub,createBiquadFilter:stub,createStereoPanner:stub}
samples={};akBank={};master=stub();
frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
c.position.set(0,1.62,4);audioFrame();audioFrame()
let loops=voices.filter(v=>v.loop)
assert.equal(loops.length,6)
assert.equal(loops[0].when,loops[1].when)
assert.equal(Math.round((outdoorMix.sources[1].loopEnd-outdoorMix.sources[1].loopStart)*1000),11000)
let gain=outdoorMix.amp.gain.value
c.position.z=-48;audioFrame();assert(outdoorMix.amp.gain.value<gain)
c.position.z=4;events.length=0
for(let i=0;i<30;i++)move(1/60)
assert.equal(events.length,0)
keys.KeyS=true
for(let i=0;i<60;i++)move(1/60)
assert.equal(events.length,1)
assert.equal(events[0],clips['stride'+lastStride][0])
keys={};events.length=0
for(let i=0;i<20;i++){
 let last=lastStride;stepSound(false,1,1);assert.notEqual(last,lastStride)
}
rounds=20;reload();assert(events.includes(clips.akReload[0]))
let first=reloadAudio[0];clock+=.7
finish('pause');assert(!outdoorMix&&loops.every(v=>v.stopped)&&!playing.size)
assert(first.stopped);$('start').onclick();audioFrame();assert(events.some(v=>Math.abs(v-clips.akReload[0]-.7)<.001));assert(voices.filter(v=>v.loop&&!v.stopped).length===6)
console.log('Stereo loop, shelter, rest, blocked movement, footfalls, reload and resume passed')
`)
