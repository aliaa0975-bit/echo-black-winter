const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){},currentTime:0}
frame(0)
$('campaign').onclick()
samples={};let takes=[],stopped=0
clip=(name,level,pan,rate,delay,cutoff)=>{
 assert(clips[name]&&level>0&&Math.abs(pan)<=1&&rate>0&&delay>=0&&cutoff>0)
 let take={name,level,pan,rate,delay,cutoff,stop(){stopped++}}
 playing.add(take);takes.push(take)
 return take
}
let speaker=bots[0],mate=bots[1]
assert(callout(speaker,'contact'))
assert(!callout(mate,'gate'))
assert.equal(speaker.line,'contactB')
assert(squadReply.buddy===mate)
assert(takes[0].pan<0&&takes[0].delay<takes[1].delay)
clock=squadReply.time+.001;chatter()
assert.equal(mate.line,'answer')
assert(takes[2].pan>0&&speaker.speaking<clock)
assert(!squadReply)
cutVoice(mate)
assert.equal(stopped,2)
// Previously spoken contact lines should give way to the new visible landmark.
clock+=6.7;c.position.set(-5.22,1.62,144.25)
speaker.position.set(-2.28,0,134.5);mate.position.set(4.55,0,133)
s.updateMatrixWorld(true)
assert(callout(speaker,'eyes'))
assert.equal(speaker.line,'windowB')
clock=squadReply.time+.001;chatter()
assert.equal(mate.line,'ready')
assert(!squadReply)
clock+=7.65;c.position.set(0,1.62,136.2)
assert(callout(speaker,'contact'));assert.equal(speaker.line,'road')
clock+=.21;wound(speaker,speaker.hp)
assert(!squadReply&&speaker.speaking===0&&!callout(speaker,'answer'))
clock+=3
assert(callout(mate,'lost'))
assert(['lost','lostB'].includes(mate.line))
let left=perspective(new V(-4.5,1,136)),right=perspective(new V(4.5,1,136))
assert(left.pan<0&&right.pan>0)
let far=perspective(new V(0,1,119))
assert(far.atten<left.atten&&far.cutoff<left.cutoff)
// Soft clipping leaves low-level ambience intact.
let curveResult
function bus(){return {connect(node){return node},threshold:{},knee:{},attack:{},release:{},ratio:{},gain:{}}}
ctx={createDynamicsCompressor:bus,createGain:bus,createWaveShaper:()=>curveResult=bus(),destination:bus()}
connectOutput()
let curve=curveResult.curve
assert.equal(curve[4096],0);assert.equal(curve[5120],.5)
assert(curve[8192]<.97&&curve[8192]>.95)
for(let i=1;i<curve.length;i++)assert(curve[i]>=curve[i-1]&&curve[i]===-curve[8192-i])
console.log('Sighting, timed second speaker, window and road lines, interruption, stereo and peak protection passed')
`)
