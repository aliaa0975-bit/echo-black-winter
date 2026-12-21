const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
function tick(n){for(let i=0;i<n;i++)frame(prev+25)}
let guard=bots[0],pos=bodyGeo.attributes.position
assert.equal(guard.skin.skeleton.bones.length,17)
let fingers=new Set(),elbows=new Set()
for(let i=0;i<40;i++){
 if(i===18)guard.wait=.45
 tick(1)
 let a=guard
 for(let hand of a.hands){
 let target=hand.anchor.clone().applyQuaternion(a.rifle.quaternion).add(a.rifle.position)
 assert(target.distanceTo(hand.position)<.001)
 }
 fingers.add(a.fingers[0].rotation.x)
 elbows.add(a.elbows[1].rotation.z)
}
assert(fingers.size>1&&elbows.size>1)
let fingerPose=ak.fingers[0].rotation.z
rounds=15;reload();clock+=.19;pose(.02)
assert(Math.abs(ak.fingers[0].rotation.z-fingerPose)>.25)
let hull=solid.find(a=>a.flutes&&a.position.x<0)
ray.set(new V(0,1.6,hull.position.z),new V(-1,0,0))
let h=ray.intersectObject(hull,false)[0]
impact(h)
assert(marks[0].material===metalScar&&marks[0].position.x>h.point.x+.06)
ray.set(new V(3,1,-2),new V(0,0,-1))
let concrete=ray.intersectObjects(sections,false)[0]
assert(concrete)
for(let i=0;i<55;i++)impact(concrete)
assert(marks.length===48&&marks[1].material===stoneScar)
crack(concrete.object,5);assert(marks.every(m=>!m.visible))
assert(brass.envMap===harbourSky&&harbourSky.image.length===6)
console.log('Grip targets, elbow motion, fingers, raised steel and concrete decals passed')
`)
