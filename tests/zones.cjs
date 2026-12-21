const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};$('campaign').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
damage=()=>{}
let seen=new Set()
function hitByRay(a,point,offset){
 let dir=offset.clone().normalize().negate()
 ray.set(point.clone().add(offset),dir)
 return ray.intersectObject(a.body,false)[0]
}
for(let knee of [0,1]){
 clearTroops()
 c.position.set(0,1.62,189)
 spawn(.02,184.62);let guard=bots[0]
 guard.alert=guard.visibleTarget=true;guard.reactAt=-1;guard.wait=5;guard.watch=1;guard.changeAt=99;guard.high=true
 guard.takeKnee=!!knee;guard.duck=knee
 if(knee){guard.cover={position:guard.position.clone()};guard.high=false;guard.hideUntil=clock+2;guard.vector=[0,0]}
 for(let i=0;i<21;i++){clock+=1/60;walk(guard,1/60)}
 guard.updateMatrixWorld(true)
 if(knee)assert(guard.duck>.7)
 for(let x=-.44;x<.44;x+=.046)for(let y=.04;y<1.9;y+=.041){
 let h=hitByRay(guard,new V(x,y,guard.position.z),new V(0,0,4))
 if(h){
 seen.add(h.zone)
 assert(h.object.bot===guard&&Number.isFinite(h.distance))
 if(['leg','arm','shoulder'].includes(h.zone))assert.equal(Math.abs(h.side),1)
 }
 }
 let head=guard.head.getWorldPosition(new V()).add(new V(0,.016,0))
 assert.equal(hitByRay(guard,head,new V(0,0,5)).zone,'head')
 assert(!hitByRay(guard,head.clone().add(new V(0,.349,0)),new V(0,0,4)))
 if(knee){
 c.lookAt(head);c.updateMatrixWorld(true);shoot()
 assert(guard.hp===0&&guard.zone==='head')
 }else{
 let leg=guard.legs[1].knee.getWorldPosition(new V())
 c.lookAt(leg);c.updateMatrixWorld(true);shoot()
 assert.equal(guard.hp,9);assert.equal(guard.zone,'leg')
 assert(guard.lowStrike&&guard.flinch&&guard.wait>.3&&!guard.salvo)
 }
}
for(let zone of ['leg','arm','shoulder','head','chest','abdomen'])assert(seen.has(zone),zone)
console.log('Six hit zones, raised and kneeling poses, surviving leg hit, head shot and clearance above helmet passed')
`)
