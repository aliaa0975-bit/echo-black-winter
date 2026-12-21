const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){},currentTime:1};
frame(0);$('district').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
samples={}
let calls=[]
clip=(...args)=>{calls.push(args);return true}
calls=[];reportGun(null,c.position)
assert(calls.some(x=>x[0]==='ak0'))
assert(!calls.some(x=>x[0]==='akReload'))
rounds=8;reload()
assert.equal(calls.at(-1)[0],'akReload')
calls=[]
stepSound(true,-1,.9);stepSound(false,1,.9)
assert(calls[0][0].startsWith('floor')&&calls[1][0].startsWith('stride'))
assert(calls[0][2]<0&&calls[1][2]>0)
let takes=new Set()
for(let distance of [1,5,15]){
 calls=[];blastReport(c.position.clone().add(new V(distance,0,0)))
 calls=calls.filter(cue=>cue[0]!=='ring')
 takes.add(calls[0][0])
 assert(Math.abs(calls[0][4]-distance/343)<.0001)
 assert(calls[1][0]==='rollout'&&calls[1][4]>calls[0][4])
}
assert.equal(takes.size,3)
console.log('AK, reload, terrain, blast variation and propagation passed')
`)
