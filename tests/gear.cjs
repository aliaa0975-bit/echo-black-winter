const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;frame(16)
let skin=bots[0].skin
skin.skeleton.update()
let points=[]
for(let i=0;i<bodyGeo.attributes.position.count;i++){
 let v=new V().fromBufferAttribute(bodyGeo.attributes.position,i)
 skin.applyBoneTransform(i,v)
 assert(Number.isFinite(v.length()) && v.length()<2.1)
 points.push(v)
}
let idx=bodyGeo.index.array
for(let i=0;i<idx.length;i+=3){
 for(let j=0;j<3;j++)assert(points[idx[i+j]].distanceTo(points[idx[i+(j+1)%3]])<.35)
}
rounds=22
for(let code of ['KeyH','Digit1','Digit3','Digit4','Digit5'])onkeydown({code})
assert.equal(rounds,22)
focusGun(true);pose(1);assert(ads>.99)
clock=1;shoot();assert.equal(rounds,21)
reload();clock=4;impulseStep(.016);assert.equal(rounds,60)
console.log('Skin deformation, primary controls and reload passed')
`)
