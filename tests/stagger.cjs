const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// Sample all five reactions from a running pose on either side, including
// elbow frames, trigger-hand contact, knee travel and the final support plane.
ctx={resume(){}};damage=()=>{}
$('campaign').onclick()
let results=new Set(),hipMin=9
for(let [beat,r0] of Object.entries(reactions))for(let side of [-1,1]){
 clearTroops()
 c.position.set(0,1.62,188.4);clock=3.2
 spawn(0,182.78)
 let a=bots[0]
 a.vector=[.51*side,2.7];a.wait=3;a.visibleTarget=a.alert=true;a.reactAt=0
 for(let i=0;i<17;i++){clock+=1/60;walk(a,1/60)}
 a.updateMatrixWorld(true)
 bulletResponse=()=>beat
 let unroll=a.skin.skeleton.bones
 let point=o=>o.getWorldPosition(new V())
 let before=unroll.map(point),rotations=unroll.map(b=>b.quaternion.clone())
 let zone=beat==='wheel'?'shoulder':beat==='lunge'?'leg':beat==='buckle'?'abdomen':'chest'
 wound(a,a.hp,c.position,point(a.chest),zone,side)
 let f=a.motion
 assert.equal(a.fallName,beat);results.add(beat)
 assert(before.every((v,i)=>point(unroll[i]).distanceTo(v)<.001))
 for(let k=0;k<=156;k++){
 clock=a.down+k/60
 fall(a);droppedGun(a,1/60)
 assert(Math.min(...floorSkin(a,true))>-.026)
 for(let [idx,b] of unroll.entries()){
 let angle=b.quaternion.angleTo(rotations[idx])
 assert(Number.isFinite(angle)&&angle<.824,beat+' joint '+idx+' frame '+k+' angle '+angle)
 rotations[idx].copy(b.quaternion)
 }
 if(a.motion&&clock-a.down<r0.span)hipMin=Math.min(a.root.position.y,hipMin)
 }
 assert(a.landed&&!a.drop&&f.cloth&&f.bump===1)
 assert(Math.abs(Math.min(...floorSkin(a,true))-.003)<.001&&helmetGap(a)>-.008)
 assert(!f.intro.knee||f.intro.landed)
}
assert(results.size===5&&hipMin<.525)
console.log('Five new staged responses on both sides from full stride, elbow continuity and body settlement passed')
`)
