const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
let denied=[]
for(let entry of ['campaign','district','start']){
 $(entry).onclick();s.updateMatrixWorld(true)
 const area=woods?'wood':city?'town':'port'
 for(let [i,r] of lockers.entries()){
 if(r.zone!==area)continue
 let {x,z}=r.pos
 let pass=(x,z)=>![...solid,...dynamic].some(m=>inWay(m,x,z,.35))
 let points=[]
 for(let side of [.36,.69,1.13])for(let n=0;n<16;n++){
 let px=x+side*Math.sin(n*Math.PI/8),pz=z+side*Math.cos(n*Math.PI/8)
 c.position.set(px,1.62,pz)
 if(pass(px,pz)&&pickupReach(r.pos))points.push([px,pz])
 }
 if(!points.length||!pass(x,z)){denied.push([area,i,x,z,points.length]);continue}
 let [px,pz]=points[0]
 c.position.set(px,1.62,pz)
 kit.grenades=11
 searchLockers();assert.equal(kit.grenades,12);assert.equal(r.left,r.n-1)
 searchLockers();assert.equal(kit.grenades,12);assert.equal(r.left,r.n-1)
 rememberKit();kit.grenades=0;searchLockers()
 assert(!r.left&&!r.group.visible)
 issueKit(true);assert.equal(r.left,r.n-1)
 assert.equal(kit.grenades,12);kit.grenades=1
 searchLockers();assert.equal(kit.grenades,r.n);assert.equal(r.left,0)
 }
}
console.log('denied',JSON.stringify(denied));assert.equal(denied.length,0)
console.log(lockers.length+' watch caches, partial bundles, retry and maximum belt passed')
`)
