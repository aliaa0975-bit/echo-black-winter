const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick()
function tick(n){for(let i=0;i<n;i++)frame(prev+25)}
tick(2)
let core=burnSites[0].core,positions=core.geometry.attributes.position
assert(core.visible&&positions.count===294)
let first=positions.array.slice()
tick(8)
assert(positions.array.every(Number.isFinite))
assert(first.some((v,i)=>Math.abs(v-positions.array[i])>.03))
assert(burnSites.some(site=>!site.core.visible))
let actor=bots[0]
assert(Number.isFinite(actor.inertia)&&actor.gait>.5)
assert(ak.body.children[0].material.uniforms.surface.value===surfaceMap)
for(let i=0;i<5;i++)burst(new V(0,.7,-5),2,true)
tick(2)
assert.equal(blastCores.filter(m=>m.visible).length,3)
tick(78)
assert(blastCores.every(m=>!m.visible))
for(let [z,y] of [[-7,1.54],[0,1.386]]){
 ray.set(new V(0,y,z),new V(-1,0,0))
 let wallHit=ray.intersectObjects(solid,false)[0]
 impact(wallHit)
 let part=breakableTrim.find(m=>m.damage&&m.trimType===(z?'rib':'slat'))
 assert(part&&part.damage===1)
 let actual=new T.Matrix4()
 part.batch.getMatrixAt(part.slot,actual)
 assert(actual.elements.every((v,i)=>Math.abs(v-part.matrixWorld.elements[i])<.00001))
}
setup()
assert(breakableTrim.every(m=>!m.damage&&m.matrixWorld.equals(m.original)))
console.log('3D fire, range limits, metal finishes, facade and container damage and reset passed')
`)
