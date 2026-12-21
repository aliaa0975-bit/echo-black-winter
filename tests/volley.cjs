const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// Three rounds aimed at the same guard. The last one lands during the
// stumble. It must move the torso but never count as another elimination.
let state=31
Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
ctx={resume(){},currentTime:0};damage=()=>{};audioFrame=()=>{}
let events=[]
clip=(key,gain,pan=0,rate=1,lag=0)=>{
 assert(key in clips&&gain>=0&&Math.abs(pan)<=1&&rate>0&&lag>=0,key)
 events.push({key,gain,pan,at:clock+lag,rate})
 return true
}
let world=o=>o.getWorldPosition(new V())
for(let fps of [24,30,60,120]){
 samples=null;$('district').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;clearTroops()
 samples={};events=[];cityStep=1;ambushed=true
 c.position.set(.16,1.62,66.15)
 spawn(.02,59.28);let a=bots[0]
 a.wait=1.93;a.changeAt=90; a.hp=2*durability(a).ak // Test the final two rounds of a burst.
 for(let t=0;t<Math.floor(fps*.32);t++)simulate(1/fps)
 let gap=Math.ceil(AK.period*fps)
 let fireBody=()=>{
 let target=a.chest.localToWorld(new V(.013,.254,.022))
 c.lookAt(target);c.updateMatrixWorld(true)
 shoot()
 }
 fireBody()
 assert.equal(a.hp,1)
 assert(shortTakes.includes(a.voiceTake))
 let first=a.voiceTake
 for(let i=0;i<gap;i++)simulate(1/fps)
 fireBody()
 assert(a.hp<=0&&a.chain&&a.fallName==='kneel',a.zone+' '+a.fallName)
 let f=a.motion,second=a.voiceTake
 assert(longTakes.kneel.includes(second))
 let recorded=events.filter(e=>e.key===second)
 assert(recorded.length===2&&recorded[0].gain>recorded[1].gain)
 assert(recorded[0].at>=events.find(e=>e.key===first).at+clips[first][1]*.78)
 assert(reactive(a)&&!bots.includes(a))
 for(let i=0;i<gap;i++)simulate(1/fps)
 fireBody()
 assert(f.shocks?.length===1&&a.hp<1&&fallen.length===1)
 assert.equal(events.filter(e=>e.key===second).length,2)
 for(let i=0;i<Math.ceil(fps*.055);i++)simulate(1/fps)
 let turned=a.chest.quaternion.clone(),hits=f.shocks
 f.shocks=null;fall(a)
 assert(turned.angleTo(a.chest.quaternion)>.035)
 f.shocks=hits;fall(a)
 let contact=0,released=false
 for(let i=0;i<Math.floor(2.36*fps);i++){
 simulate(1/fps)
 let age=clock-a.down
 if(age>.568&&age<.728){
 assert(a.hands[0].position.distanceTo(a.hands[1].position)>.98)
 assert(a.drop&&a.drop.age===0&&world(a.rifle).y>.74)
 assert(a.rifle.localToWorld(a.drop.handle.clone()).distanceTo(world(a.hands[0]))<.006)
 }
 if(age>.748&&age<.895){
 assert(a.root.position.y<.566)
 assert(a.legs.every(l=>world(l.knee).y<.197))
 assert(world(a.head).y>.932)
 }
 if(a.drop?.age>0)released=true
 if(f.bump&&!contact)contact=age
 assert(Math.min(...floorSkin(a,true))>-.025)
 }
 assert(a.landed&&!a.drop&&released&&!reactive(a))
 assert(f.intro.landed&&contact>1.54&&contact<1.79)
 assert(Math.abs(Math.min(...floorSkin(a,true))-.003)<.001)
 let base=new T.Box3();a.rifle.updateWorldMatrix(true,true);for(let m of a.rifle.children)if(m.isMesh)base.expandByObject(m,true);assert(Math.abs(base.min.y-.0032)<.001)
 let count=events.filter(e=>e.key==='vest').length
 fireBody()
 assert.equal(events.filter(e=>e.key==='vest').length,count)
 assert(events.filter(e=>e.key==='fallStone').length===2)
}
console.log('Burst hit after lethal round, gasp and cry, hand release, knee strike, contact, ray clearance passed')
`)
