const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// Interrupt the live jump by firing at the moving head, including frames
// near the ground. There must be no snap back to the height of the deck.
ctx={resume(){}};damage=()=>{}
let loc=o=>o.getWorldPosition(new V())
for(let fps of [24,60,120])for(let pct of [.051,.386,.751,.913]){
 $('campaign').onclick()
 let a=bots.find(b=>b.perch==='trail')
 for(let i=0;i<fps*4;i++){
 simulate(1/fps)
 if(a.jump&&a.jump.time>=pct*a.jump.flight)break
 }
 let j=a.jump
 assert(j?.airborne&&!j.grounded)
 let targets=[a.root,a.chest,a.head,...a.legs.map(l=>l.boot),a.rifle,...a.hands]
 let before=targets.map(loc)
 c.lookAt(loc(a.head).add(new V(0,.061,0)));c.updateMatrixWorld(true)
 shoot()
 assert(a.hp<=0&&a.zone==='head'&&a.motion.leap===j)
 assert(!a.jump&&a.fallName==='ledge'&&a.motion.depart===0)
 assert(!bots.includes(a)&&fallen.filter(b=>b===a).length===1)
 assert(targets.every((m,i)=>loc(m).distanceTo(before[i])<.001))
 let reaction=a.motion,bump=0
 for(let i=0;i<fps*2;i++){
 simulate(1/fps)
 if(i===0){
 let cur=loc(a.root)
 assert(cur.z>before[0].z-.02)
 assert(cur.y<before[0].y+.027&&Math.abs(cur.y-before[0].y)<.373)
 }
 if(reaction.bump&&!bump)bump=clock-a.down
 assert(!a.salvo&&!a.flash.visible&&a.report.at<0)
 assert(Math.min(...floorSkin(a,true))>-.03)
 }
 assert(a.landed&&!a.drop&&!a.high&&bump>0)
 assert(Math.abs(bump-reaction.touchdown)<1/fps+.001)
 assert(loc(a.root).z>j.from.z+1.24)
 assert(Math.abs(Math.min(...floorSkin(a,true))-.003)<.001)
 assert(helmetGap(a)>-.005)
}
console.log('Live rifle interrupted early, mid and late jumps without snapping. Body, rifle and helmet settled')
`)
