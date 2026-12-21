const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
let actor=bots[0]
actor.position.set(0,0,-6);actor.cover=null;actor.wait=2;actor.changeAt=99;actor.high=false;c.position.set(0,1.6,4)
function strideTest(){
 for(let i=0;i<42;i++){
 clock+=.016;walk(actor,.016)
 for(let h of actor.hands)assert(h.position.distanceTo(h.anchor.clone().applyQuaternion(actor.rifle.quaternion).add(actor.rifle.position))<1e-6)
 for(let e of actor.elbows)assert(Math.abs(e.quaternion.length()-1)<1e-6)
 }
 return actor.rifle.rotation.x+actor.chest.rotation.x
}
let low=strideTest()
assert(actor.runBlend>.75&&actor.ready<.01)
actor.high=true;actor.wait=.1
assert(low-strideTest()>.27&&actor.runBlend<.01&&actor.ready>.98)
rounds=21;let start=clock;reload()
function sampleTime(t){
 clock=start+t;impulseStep(.016);pose(.016)
 for(let m of [ak.mag,ak.spent,ak.carrier,ak.palm])assert(m.position.toArray().every(Number.isFinite))
}
sampleTime(.39);assert(ak.spent.visible&&rounds===21)
sampleTime(.71);assert(ak.spent.position.y<-.16&&rounds===0)
sampleTime(1.18);assert(!ak.mag.visible&&rounds===0)
sampleTime(1.49);assert(ak.mag.visible&&!ak.spent.visible&&ak.mag.position.y<-.22)
sampleTime(1.8);assert(ak.mag.visible&&rounds===60&&loading)
sampleTime(2.43);assert(ak.feed.visible&&ak.carrier.position.z>.151)
sampleTime(2.75);assert(!ak.feed.visible&&ak.carrier.position.z<.001)
sampleTime(3);assert(!loading&&rounds===60)
console.log('Sprint, aim, elbow constraints, reload stages and visible rounds passed')
`)
