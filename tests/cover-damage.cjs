const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick();frame(16)
let enemy=bots[1],part=enemy.cover
assert(part&&part.position.x===3)
c.position.set(3,1.62,-3)
keys.KeyW=true;move(.06);assert.equal(c.position.z,-3)
keys={}
for(let i=0;i<3;i++){
 c.lookAt(part.position);c.updateMatrixWorld();shoot()
 assert.equal(part.visible,i<2)
}
assert(!solid.includes(part))
assert(enemy.cover!==part&&enemy.cover.visible)
keys.KeyW=true;for(let i=0;i<9;i++)move(.06)
assert(c.position.z<-5)
setup()
assert(sections.every(a=>a.visible&&a.integrity===5&&solid.filter(b=>a===b).length===1))
assert(!bits.length)
s.updateMatrixWorld()
let barrel=dynamic[1];c.position.set(-2,1.62,-14.1);c.lookAt(barrel.position);c.updateMatrixWorld();shoot()
assert(sections.some(a=>!a.visible));assert(shock>0)
console.log('Passed: direct damage, cover replacement, traversal, restart and blast damage')
`)
