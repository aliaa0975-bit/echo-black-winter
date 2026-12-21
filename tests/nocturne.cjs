const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
const recorded=[],looped=[]
function stub(){
 return {gain:{},Q:{},frequency:{},pan:{},playbackRate:{},
 connect(n){return n},start(time,from,len){if(this.loop)looped.push(this)},stop(){this.stopped=true}}
}
ctx={resume(){},currentTime:0,createGain:stub,createBufferSource:stub,createBiquadFilter:stub,createStereoPanner:stub}
samples={};master=stub();
clip=(key,level,pan,speed,delay,cutoff)=>{recorded.push({key,level,pan,speed,delay,cutoff});return true}
nightSeed=7631
$('campaign').onclick();ambience()
assert.equal(looped.length,8)
assert(looped.every(n=>n.loopStart<n.loopEnd))
assert.notEqual(looped[6].loopEnd-looped[6].loopStart,looped[7].loopEnd-looped[7].loopStart)
let gain=outdoorMix.wildlife.amp.gain
const quiet=gain.value
for(clock=0;clock<4;clock+=.1)ambience()
assert(recorded.some(r=>r.key.startsWith('insect')))
let calls=recorded.filter(r=>r.key.startsWith('bark'))
assert(calls.length>=2&&calls[0].pan*calls[1].pan>0&&calls[1].delay>calls[0].delay+.39)
reportGun(null,c.position);ambience();assert(gain.value<quiet*.3)
clock+=3.2;ambience();assert(gain.value>quiet*.72)
recorded.length=0
let origin=c.position.clone().add(new V(1,-.74,-4))
blastReport(origin);ambience()
assert(recorded.some(x=>x.key==='ring'));recorded.splice(recorded.findIndex(x=>x.key==='ring'),1)
assert(recorded[0].key==='blast'&&recorded[1].key==='rollout')
assert(recorded.some(r=>r.key==='shingle'&&r.delay>recorded[0].delay))
assert(Math.abs(recorded[0].delay-origin.distanceTo(c.position)/343)<.00001)
assert(gain.value<quiet*.32)
clock+=4;ambience();assert(gain.value>quiet*.69)
recorded.length=0
let target={root:bots[0].root,rifle:bots[0].rifle}
landingSound(target,{airway:true})
rifleTouch(target,1)
assert(recorded.some(r=>r.key==='fallSoil'))
assert(recorded.some(r=>r.key==='stock'))
let h={point:origin,zone:'head'}
strikeEffect(h);h.zone='arm';strikeEffect(h)
assert(recorded.some(r=>r.key==='helm')&&recorded.some(r=>r.key==='vest'))
clock+=1;c.position.z=111;ambience()
assert(gain.value<.001)
throughGate();ambience()
assert(!outdoorMix.wildlife&&looped[6].stopped&&looped[7].stopped)
landingSound(target,{airway:false})
assert(recorded.some(r=>r.key==='fallStone'))
finish('pause');assert(!playing.size&&looped.every(n=>n.stopped))
console.log('Forest stereo beds, distant barks, gunfire and blast ducking, material contacts, day transition and cleanup passed')
`)
