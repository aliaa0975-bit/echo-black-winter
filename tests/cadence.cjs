const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('district').onclick()
let original=shoot,shots=[]
shoot=due=>{shots.push(due);original(due)}
for(let item of [AK,P19]){
 sidearm=item===P19
 for(let fps of [10,15,24,30,60,90,120]){
 rounds=item.capacity;shots=[];clock=next=loading=0
 held=queued=true;fireStep(0)
 for(let i=1;i<=2*fps;i++){
 let steps=Math.ceil(20/fps),dt=1/(steps*fps)
 for(let j=0;j<steps;j++){clock+=dt;fireStep(dt)}
 }
 assert.equal(shots.length,1+Math.floor(2/item.period))
 shots.forEach((t,i)=>assert(Math.abs(t-i*item.period)<1e-8))
 held=false;clock+=10;queued=true;fireStep(.01)
 assert.equal(shots.at(-1),clock)
 assert(next>clock)
 }
}
let channels=[]
ctx.createBuffer=(n,length)=>({getChannelData(){let data=new Float32Array(length);channels.push(data);return data}})
ctx.createBufferSource=()=>({playbackRate:{},connect:x=>x,start(){}})
ctx.createGain=()=>({gain:{},connect(){}})
for(let i=0;i<8;i++)pressureWave(1,0,1)
assert.equal(channels.length,1)
for(let samples of channels){
 assert(samples.every(x=>Number.isFinite(x)&&Math.abs(x)<1.6))
 assert(samples.some(x=>Math.abs(x)>.35))
 assert(Math.abs(samples.at(-1))<.005)
}
console.log('AK and P19 cadence at 10–120 fps, idle reset and pressure waveforms passed')
`)
