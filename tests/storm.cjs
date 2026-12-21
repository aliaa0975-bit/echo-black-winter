const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
let graph=[]
function node(){return {gain:{},frequency:{},Q:{},pan:{},playbackRate:{},connect(n){return n},start(...t){this.at=t;graph.push(this)},stop(){this.stopped=true}}}
function memory(channels,n,hz){
 let pcm=Array.from({length:channels},()=>new Float32Array(n))
 return {duration:n/hz,sampleRate:hz,getChannelData:j=>pcm[j]}
}
ctx={currentTime:0,resume(){},createBuffer:memory,createBufferSource:node,createGain:node,createBiquadFilter:node,createStereoPanner:node}
master=node()
$('campaign').onclick()
let file=require('./pcm.js')('action37')
samples=memory(1,(file.length)/2,32000)
let channel=samples.getChannelData(0)
for(let j=0;j<channel.length;j++)channel[j]=file.readInt16LE(j*2)/32768
const akData=require('./pcm.js')('ak37')
akBank=memory(1,akData.length/2,32000)
const orig=akBank.getChannelData(0)
for(let j=0;j<orig.length;j++)orig[j]=akData.readInt16LE(j*2)/32768
function power(buf){
 let sum=0
 for(let x of buf)sum+=x*x
 return sum/buf.length
}
for(let small of [true,false])for(let i=0;i<3;i++){
 let cooked=quietTake(small,i)
 let [begin,len]=clips[(small?'p19_':'ak')+i],left=cooked.getChannelData(0),right=cooked.getChannelData(1)
 let src=(small?channel:orig).subarray(Math.round(32000*begin),Math.round(32000*(begin+len)))
 assert(cooked===quietTake(small,i))
 assert(left.length<.4*32000&&right.length===left.length)
 assert(left.some((x,j)=>x!==right[j]))
 assert(power(left)>.001&&power(left)<power(src)*.682)
 assert(power(left.subarray(7600))<power(left.subarray(0,1600))*.05)
 sidearm=small;kit.canP=kit.canAK=true
 reportGun(null,c.position)
 assert(graph.some(q=>q.buffer===cooked))
}
winter.update()
assert(winter.veil.geometry.instanceCount>=2000)
assert(!winter.inCover(c.position))
for(let [x,z,inside] of [[-5.45,144.9,true],[lookout.x,lookout.z,true],[trailPost.x,177.06,true],[0,152,false],[0,105,true],[2,67,true],[0,89,false],[3,-48,true],[3,-78,false]]){
 assert.equal(winter.inCover(new V(x,1.62,z)),inside)
}
rainSound()
assert(stormMix&&!stormMix.roof)
let loops=graph.filter(s=>s.loop)
assert.equal(loops.length,4)
assert(loops[0].loopEnd!==loops[1].loopEnd)
for(let [l,r] of [[0,1],[2,3]]){
 const data=i=>channel.subarray(Math.round(loops[i].loopStart*32000),Math.round(loops[i].loopEnd*32000))
 let a=data(l),b=data(r)
 assert(power(a)>1e-6&&a.some((v,i)=>v!==b[i])&&Number.isFinite(power(b)))
}
let dry=stormMix.rain.amp.gain.value
c.position.set(-5.2,1.62,144.85);rainSound();assert(stormMix.roof&&stormMix.rain.amp.gain.value<dry*.61)
assert(stormMix.taps.filter.frequency.value<3000)
finish('pause');assert(!stormMix&&loops.every(s=>s.stopped)&&!playing.size)
$('start').onclick();rainSound();assert(stormMix&&stormMix.roof)
console.log('Six muted stereo shots, roof field, rain and tap layers, indoor muffling and pause/resume passed')
`)
