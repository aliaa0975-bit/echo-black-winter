const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};$('campaign').onclick()
let pos=new V(-3,.7,149.78)
let stepEffect=dt=>{clock+=dt;updateFires(dt);effects(dt)}
let first=nextBlast
burst(pos,9,true)
let chosen=blastCores[first%blastCores.length]
stepEffect(.027)
assert(chosen.cloud.visible&&chosen.cloud.pulse.visible)
assert(chosen.cloud.geometry.attributes.position.array.every(Number.isFinite))
assert.equal(chosen.cloud.material.uniforms.noiseTile.value,sootField)
assert(sparkPath.drawRange.count>0&&hotTrails.length<=chipLimit)
for(let j=0;j<8;j++)stepEffect(.043)
assert(chosen.cloud.visible&&!chosen.cloud.pulse.visible)
assert(chosen.dust.some(d=>d.visible)&&chosen.spray.visible)
for(let i=0;i<7;i++){
 burst(pos.clone().add(new V(i*.1,0,.2)),9,true)
 stepEffect(.033)
}
assert.equal(blastCores.length,3)
assert(hotTrails.length<=chipLimit&&smokePool.length<=42)
for(let j=0;j<147;j++)stepEffect(.045)
assert(blastCores.every(a=>!a.visible&&!a.cloud.visible&&!a.spray.visible&&a.dust.every(d=>!d.visible)))
assert(!hotTrails.length&&!smokePool.some(m=>m.visible))
burst(pos,5,true);stepEffect(.077);setup()
assert(blastCores.every(a=>!a.visible&&!a.cloud.visible&&!a.spray.visible))
console.log('Explosion pulse, rolling plume, sparks and particle reuse across repeated detonations passed')
`)
