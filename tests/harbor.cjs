const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick();frame(16)
assert.equal(solid.filter(o=>o.wreck).length,3)
assert.equal(burnSites.length,5)
let first=burnSites[0].flames[0],start=first.position.clone()
let prevResolution=resolution
for(let i=1;i<=45;i++) frame(16+i*45)
assert(first.position.distanceTo(start)>.001)
assert(resolution<prevResolution)
for(let a of [...bots])wound(a,a.hp)
frame(prev+16)
assert.equal(wave,2)
for(let i=0;i<45;i++)frame(prev+16)
assert.equal(fallen.length,3)
let pieces=0
for(let {batch} of actorBatches.values()){
 assert(batch.count>=0&&batch.count<=batch.instanceMatrix.count)
 assert(batch.instanceMatrix.array.every(Number.isFinite))
 pieces+=batch.count
}
assert.equal(pieces,[...bots,...fallen].reduce((n,a)=>n+a.parts.length,0))
assert(fallen.every(a=>a.root.position.y<.3))
setup();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;rounds=4;reload();clock=.66;pose(.01);assert(ak.spent.visible&&!ak.mag.visible)
clock=1.25;pose(.01);assert(!ak.spent.visible&&ak.mag.visible)
console.log('Wrecks, fire animation, adaptive resolution, six soldier rigs, falls and magazine swap passed')
`)
