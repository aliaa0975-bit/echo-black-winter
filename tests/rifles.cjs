const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
for(let [width,height] of [[1366,768],[844,390],[390,844]]){
 innerWidth=width;innerHeight=height;resize()
 {
 clock+=1;focusGun(false);pose(1)
 let rifle=g,tip=new V(0,.093,-.704)
 function project(){
 g.updateMatrixWorld(true);weaponLens.updateMatrixWorld(true)
 return tip.clone().applyMatrix4(rifle.matrixWorld).project(weaponLens)
 }
 let carried=project()
 assert(carried.x>0&&carried.x<1&&carried.y<0&&carried.y>-1)
 focusGun(true);pose(1)
 let sight=project()
 assert(Math.abs(sight.x)<.001&&Math.abs(sight.y)<.001)
 let moving=ak.carrier,initial=moving.position.z
 firedAt=clock;clock+=.03;pose(.03)
 assert(moving.position.z>initial)
 focusGun(false);loading=clock+AK.duration*.5;pose(.2)
 rifle.updateMatrixWorld(true)
 rifle.traverse(m=>{
 assert(m.matrixWorld.elements.every(Number.isFinite))
 if(m.isMesh)for(let attr of Object.values(m.geometry.attributes))assert(attr.array.every(Number.isFinite))
 })
 loading=0
 }
}
console.log('Rifle sights, carry position, bolt and reload geometry passed')
`)
