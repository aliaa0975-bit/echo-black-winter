const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick()
function tick(n){for(let i=0;i<n;i++)frame(prev+25)}
function clearRoom(){assert(bots.length===3);for(let a of [...bots])wound(a,a.hp);tick(2)}
tick(1)
assert($('progress').textContent.includes('1/2'))
clearRoom()
assert($('progress').textContent.includes('2/2'))
for(let a of fallen)assert(a.rifle.parent===a&&a.drop)
tick(45)
for(let a of fallen){
 assert(a.landed&&!a.drop)
 let bounds=new T.Box3()
 a.rifle.updateWorldMatrix(true,true)
 for(let part of a.rifle.children)if(part.isMesh)bounds.expandByObject(part,true)
 assert(bounds.min.y>=0&&bounds.min.y<.01)
}
clearRoom()
assert(marker.visible&&$('progress').textContent.includes('تم تأمين'))
burst(new V(0,.7,0),10,true)
tick(9)
let testPlume=smokePool.find(a=>a.visible&&!a.fire&&a.size>=3)
let start=testPlume.position.y
assert(smokePool.some(a=>a.visible&&a.fire&&tongues.includes(a.material.map)))
tick(53)
assert(testPlume.position.y>start&&testPlume.material.opacity<.4)
tick(200)
assert(!smokePool.some(a=>a.visible)&&smokePool.length<=42)
console.log('Dropped rifles, wave transitions and smoke lifetime passed')
`)
