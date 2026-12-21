const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick()
function tick(n){for(let i=0;i<n;i++)frame(prev+25)}
let pos=new V(-2,.7,-7)
burst(pos,5,true)
let core=blastCores.find(m=>m.visible),patch=burns[0]
tick(1)
assert(core.spray.visible&&core.dust.every(d=>!d.visible))
assert(core.material.blending===T.NormalBlending)
let pixels=core.material.map.image.data
for(let i=0;i<128;i++){
 for(let j of [i,127*128+i,i*128,i*128+127])assert.equal(pixels[4*j+3],0)
}
tick(6)
let dust=core.dust[0],distance=dust.position.distanceTo(pos)
assert(dust.visible&&core.spray.geometry.attributes.position.array.every(Number.isFinite))
tick(10)
assert(dust.position.distanceTo(pos)>distance)
tick(92)
assert(!core.visible&&!core.spray.visible&&core.dust.every(d=>!d.visible))
assert(patch.visible&&patch.position.x===pos.x&&patch.position.z===pos.z)
let previous=2
for(let dist of [1,3,6,12,24]){
 shock=0;shakeAt(c.position.clone().add(new V(dist,0,0)))
 assert(shock>0&&shock<previous);previous=shock
}
assert(panels.bumpMap&&street.specularMap&&patched.bumpMap&&paint(0xffffff).bumpMap)
setup()
assert(burns.every(m=>!m.visible)&&shock===0)
console.log('Soft flame borders, spark and dust timing, scorch retention, shake falloff, surfaces and reset passed')
`)
