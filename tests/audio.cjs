const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
const decode=require('./pcm.js')
let wav=decode('action37'),original=decode('ak37')
let end=0
for(const [key,[at,length]] of Object.entries(soundBank)){
 assert(at>=end&&length>0&&at+length<=wav.length/64000,key)
 let peak=0
 for(let i=Math.round(at*32000);i<Math.floor((at+length)*32000);i++)peak=Math.max(peak,Math.abs(wav.readInt16LE(2*i)))
 assert(peak>1500,key)
 end=at+length
}
let events=[],schedule=[]
function stub(){return {gain:{},Q:{},frequency:{},pan:{},playbackRate:{},connect(n){return n},start(t,off,len){events.push(off);schedule.push([t,off,this.playbackRate.value])},stop(){}}}
ctx={resume(){},currentTime:0,createGain:stub,createBufferSource:stub,createBiquadFilter:stub,createStereoPanner:stub}
lineBank={};samples={};akBank={};master=stub()
frame(0);$('start').onclick()
assert.equal(new Set(bots.map(a=>a.voice)).size,3)
for(let a of bots)reportGun(a,a.position)
for(let k of ['ak0','ak1','ak2','akYard'])assert(events.includes(clips[k][0]),k)
callout(bots[0],'contact')
assert(events.includes(clips.contactB[0]))
let count=events.length
callout(bots[1],'eyes');assert.equal(events.length,count)
assert(perspective(new V(-3,1,3)).pan<0&&perspective(new V(3,1,3)).pan>0)
c.position.z=-48
reportGun(null,c.position)
assert(events.includes(clips.hall[0]))
events.length=0;c.position.set(0,1.62,105.7);enterDistrict();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;s.updateMatrixWorld(true);wallReturn(c.position,1,1);assert.equal(events.filter(k=>k===clips.hall[0]).length,2)
// In a room the first shot reflects its own timbre. Automatic follow-ups
// don't stack two more echoes or replay the mechanical action.
events.length=0;reportGun(null,c.position)
assert.equal(events.filter(at=>at===events[0]).length,3)
clock+=.11;events.length=0;reportGun(null,c.position)
assert.equal(events.filter(at=>at===events[0]).length,1)
assert(events.includes(clips.akHall[0]))
let signatures=new Set()
let lastSample=-1
for(let i=0;i<9;i++){
 events.length=0;clock+=AK.period;reportGun(null,c.position)
 let sample=events[0]
 let take=[0,1,2].find(j=>clips['ak'+j][0]===sample)
 assert(take!==undefined&&sample!==lastSample)
 assert.equal(events[1],clips['ak'+take+'R'][0])
 lastSample=sample
}
for(let j=0;j<3;j++){
 for(let side of ['','R']){
 let [at,len]=clips['ak'+j+side]
 signatures.add(original.subarray(Math.round(64000*at),Math.round(64000*(at+.06))).toString('base64'))
 }
}
assert.equal(signatures.size,6)
assert.equal(clips.akReload[1],AK.duration)
assert.equal(clips.akReloadR[1],AK.duration)
finish('pause');assert.equal(playing.size,0)
schedule.length=0
Promise.resolve($('listen').onclick()).then(()=>{
 assert.equal(schedule.length,16)
 for(let [i,t] of [0,.882,.97,1.058,1.146,1.234,1.322].entries()){
 let [time,off,rate]=schedule[i*2]
 assert.equal(rate,1)
 assert(Math.abs(time-t-.014)<.00001)
 assert.equal(schedule[i*2+1][0],time)
 }
 assert.equal(schedule.at(-1)[1],clips.akReloadR[0])
 assert($('listen').textContent.includes('الرمي'))
 silenceDemo();assert.equal(playing.size,0)
 console.log('MP3 bounds, stereo AK signatures, room returns, demo and reload passed')
})
`)
