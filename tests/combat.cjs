const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('campaign').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
function tick(n){while(n--)frame(prev+25)}
tick(3)
rounds=13;reload();tick(28)
finish('pause');let stopped=reloadAge()
tick(50);assert.equal(stopped,reloadAge())
$('start').onclick();tick(100);assert(!loading&&rounds===60)
enterDistrict();tick(1)
let wall18=fragile.find(o=>o.fragile==='cover'&&o.position.z===88)
c.position.set(1,.95,89.04);s.updateMatrixWorld(true)
function incoming(x){
 let b=mesh(oval,x,.94,89.52,.02,.02,.8,tracerMaterial)
 b.v=new V(0,0,39);b.travel=0;advanceShot(b,.065)
}
let before=hp
for(let i=0;i<5;i++)incoming(1)
assert(!wall18.visible&&!solid.includes(wall18)&&hp===before)
incoming(1);assert.equal(hp,before-7)
incoming(2);assert(pressure>0&&pressureSide===1)
let d=dynamic.find(a=>a.boom)
detonate(d.position.clone().add(new V(.3,0,0)))
assert(!dynamic.includes(d)&&pendingBlasts.length)
let a=bots[0],origin=new V(0,1,78)
for(let i=0;i<3;i++){
 roundsIncoming(a,origin,new V(0,0,1),11)
 assert.equal(a.salvo,2-i)
 assert(i<2?a.wait<.2:a.wait>1)
}
enterDistrict();assert(sidearm&&rounds===12&&!pendingBlasts.length&&!ambushed&&!lastStand)
console.log('Reload and pause, cover penetration, near misses, chain reaction, burst cadence and reset passed')
`)
