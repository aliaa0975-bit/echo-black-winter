const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// One guard breaks stride and sidesteps a teammate who is still going down.
let fixture=81503
Math.random=()=>((fixture=(Math.imul(fixture,1664525)+1013904223)>>>0)/4294967296)
ctx={resume(){},currentTime:0};damage=()=>{};audioFrame=()=>{}
let heard=[]
clip=(name,gain,pan,rate,lag)=>{
 heard.push({name,gain,at:clock+lag})
 return true
}
for(let fps of [24,60,120]){
 samples=null;$('district').onclick();clearTroops()
 samples={};cityStep=1;ambushed=true;heard=[]
 c.position.set(.13,1.62,68.7)
 spawn(-.4,61.94);spawn(-1.507,58.45)
 let [a,b]=bots;b.flank=1;dispatchAt=-1
 for(let guy of bots){guy.wait=3.9;guy.changeAt=5;guy.seen=true;guy.cover=null}
 a.updateMatrixWorld(true);b.updateMatrixWorld(true)
 let point=a.chest.localToWorld(new V(.01,.281,.03))
 wound(a,a.hp,c.position,point,'chest',1)
 assert(a.fallName==='kneel'&&a.witness===null&&b.replyAt>a.breathUntil)
 let closest=20,route=0,startZ=b.position.z,hip=new V(),cryEnds=a.breathUntil
 for(let i=0;i<fps*5;i++){
 simulate(1/fps)
 if(b.bypass)route++
 closest=Math.min(closest,...[a.head,a.root,a.legs[0].knee,a.legs[1].knee].map(o=>{
 let p=o.getWorldPosition(hip)
 return Math.hypot(p.x-b.position.x,p.z-b.position.z)
 }))
 if([...solid,...dynamic].some(o=>inWay(o,b.position.x,b.position.z,.33)))throw Error('wall')
 }
 let reply=heard.find(e=>/down|friend/.test(e.name))
 assert(reply&&reply.at>=cryEnds)
 assert(route>fps*.48&&closest>.49&&b.position.z>startZ+4.23)
}
console.log('Witness delays the report until the cry subsides and passes the falling guard while advancing')
`)
