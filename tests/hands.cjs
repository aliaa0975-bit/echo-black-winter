const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
for(let ratio of [.46,1.0,1.78,2.16]){
 c.aspect=ratio
 kit.ak=120;rounds=1;loading=0;reload()
 const {palm:hand,arm,firing:right,right:other}=ak
 let shifts=new Set()
 for(let frame=0;frame<=48;frame++){
 clock+=AK.duration/48
 pose(1/60)
 g.updateMatrixWorld(true)
 let contact=new V(-.057,-.025,.077).applyQuaternion(hand.quaternion).add(hand.position)
 assert(arm.position.distanceTo(contact)<1e-6)
 if(other){
 let wrist=new V(.04,-.021,.077).multiply(right.scale).applyQuaternion(right.quaternion).add(right.position)
 assert(other.position.distanceTo(wrist)<1e-6)
 }
 shifts.add(arm.position.y.toFixed(5))
 g.traverse(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
 }
 assert(shifts.size>3)
 g.traverse(m=>{
 if(m.material===gloveFinish||m.material===fieldCloth){
 let a=m.geometry.attributes
 for(let key of ['position','color','normal','uv']){
 assert(a[key].count===a.position.count)
 assert(a[key].array.every(Number.isFinite))
 }
 }
 })
}
console.log('Wrist anchors, glove surfaces and animated reloads passed across four viewport ratios')
`)
