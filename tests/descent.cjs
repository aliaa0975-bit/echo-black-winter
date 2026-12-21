const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// Real encounter triggers, jump/brace, sightline and post-landing fire.
let gameSeed=743
Math.random=()=>((gameSeed=(Math.imul(1664525,gameSeed)+1013904223)>>>0)/4294967296)
ctx={resume(){}};damage=()=>{}
let timings={}
for(let place of ['trail','tower','balcony','sprint'])for(let fps of [24,30,60,120]){
 $(place==='balcony'?'district':'campaign').onclick()
 if(place==='balcony'){
 cityStep=1;ambushed=true;c.position.set(-.82,1.62,84.65)
 }else if(place==='tower'){
 clearTroops()
 c.position.set(.18,1.62,173.35);groveMission(.01)
 c.position.set(2.25,1.62,162)
 }else if(place==='sprint'){
 c.position.x=1.65;jy=1
 }
 let a=bots.find(b=>b.perch)
 let original=a.position.clone(),shotAt=0,takeoff=0,touchAt=0,low=2,high=0
 let lift=0,spread=0,approach=0,jump=null
 for(let i=0;i<fps*6;i++){
 if(i/fps>=1.75)jy=0
 simulate(1/fps)
 if(a.jump){
 let j=jump=a.jump
 assert(!a.salvo&&!a.flash.visible)
 if(j.airborne&&!j.grounded){
 assert(j.time>=0&&j.land<=0&&a.high)
 if(!takeoff)takeoff=clock
 let expected=j.from.y+j.up*j.time-4.905*j.time*j.time
 assert(Math.abs(expected-a.position.y)<1e-6)
 assert(Math.min(...floorSkin(a))>-.015)
 lift=Math.max(lift,a.legs[0].knee.rotation.x,a.legs[1].knee.rotation.x)
 }
 if(j.grounded){
 if(!touchAt)touchAt=clock
 assert(!a.high&&a.position.y===0)
 low=Math.min(low,a.root.position.y)
 }
 }
 for(let [idx,hand] of a.hands.entries()){
 let gap=hand.anchor.clone().applyQuaternion(a.rifle.quaternion).add(a.rifle.position).distanceTo(hand.position)
 if(idx===1&&a.jump?.reach)spread=Math.max(spread,gap)
 else assert(gap<1e-5)
 }
 if(!a.high){
 assert(separated(a.position.x,a.position.z,c.position))
 assert(![...solid,...dynamic].some(o=>inWay(o,a.position.x,a.position.z,.329)))
 approach=Math.max(approach,a.position.z-jump.z)
 if(!a.jump)high=Math.max(high,a.root.position.y)
 }
 if(a.report.at>=0){shotAt=clock;break}
 }
 assert(jump&&takeoff&&touchAt&&shotAt>touchAt+.331,place+' '+fps)
 assert(low<.715&&high>.745&&lift>1.36&&spread>.44,place+' '+[low,high,lift,spread])
 if(place==='trail')assert(approach>2.48&&a.ready>.7)
 assert(a.position.z>original.z+1.3)
 assert(Math.abs((touchAt-takeoff)-jump.flight)<1/fps+.0001)
 ;(timings[place]??=[]).push(touchAt-takeoff)
}
for(let times of Object.values(timings))assert(Math.max(...times)-Math.min(...times)<.067)
console.log('Active descents from the bridge, tower and balcony plus head-on sprint at 24/30/60/120 FPS passed')
`)
