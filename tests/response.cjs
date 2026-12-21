const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};$('district').onclick()
damage=()=>{}
clearTroops()
cityStep=1;ambushed=true
c.position.set(.12,1.62,70)
spawn(0,59.28);let actor=bots[0]
actor.high=true;actor.wait=.95

let at=-1,maxBolt=0,motion=0,rotation=0,maxBrace=0
const world=(o)=>o.getWorldPosition(new V())
let dir0,barrel0
for(let i=0;i<241;i++){
 simulate(1/120)
 if(at<0&&actor.flash.visible){
 at=i;dir0=actor.rifle.quaternion.clone();barrel0=world(actor.flash)
 }
 if(at>=0&&i-at<=17){
 let offset=actor.rifle.quaternion.angleTo(dir0)
 rotation=Math.max(rotation,offset)
 motion=Math.max(motion,world(actor.flash).distanceTo(barrel0))
 maxBolt=Math.max(maxBolt,.047-actor.actionHandle.position.z)
 maxBrace=Math.max(maxBrace,actor.brace)
 }
 for(let h of actor.hands){
 let expected=h.anchor.clone().applyQuaternion(actor.rifle.quaternion).add(actor.rifle.position)
 assert(h.position.distanceTo(expected)<1e-5)
 }
}
assert(at>=0&&maxBolt>.048&&motion>.032&&rotation>.032&&maxBrace>.22)
assert(bits.some(q=>q.enemy&&q.spent))
refillGuard(actor)
let removed=false,charged=false,magAt=clock
for(let i=0;i<118;i++){
 clock=magAt+i/60;walk(actor,1/60)
 if(actor.boxMag.position.y<-.27)removed=true
 if(actor.tug>.82&&actor.actionHandle.position.z<-.027)charged=true
}
assert(removed&&charged)
assert(Math.abs(actor.boxMag.position.y+.062)<.001)
let point=world(actor.head);point.x+=.53;point.y-=.183
ray.set(point.clone().add(new V(0,0,5)),new V(0,0,-1))
let old=actor.lastNear
suppressNearMiss({distance:2.5,object:{}})
assert.equal(actor.lastNear,old)
suppressNearMiss({distance:6.2,object:{}})
assert.equal(actor.lastNear,clock)
assert(actor.under>clock&&actor.wait>=.37&&!actor.salvo)
clock+=1.6
spawn(2,59.9);let buddy=bots[1]
wound(actor,actor.hp,c.position,world(actor.head),'head')
assert(buddy.glance&&buddy.glanceAt>clock&&buddy.replyAt>clock&&buddy.under>clock)
blastReflex(buddy,new V(-4.5,.8,60),6.5)
assert(buddy.blastForce>.76&&buddy.shockAt>clock&&buddy.wait>=.52)
let standing={impulse:new V(0,0,-1),velocity:0,advance:0,position:new V(),duck:0}
for(let [zone,styles] of [['head',[0,1]],['leg',[5,8]],['abdomen',[3,4,5]],['arm',[6,9]],['blast',[10]]]){
 standing.zone=zone
 for(let i=0;i<11;i++)assert(styles.includes(reactionFor(standing)))
}
standing.zone='head';standing.advance=2.4
for(let i=0;i<11;i++)assert([7,0].includes(reactionFor(standing)))
standing.position.y=4;assert.equal(reactionFor(standing),11)
console.log('Rifle alignment, slide and magazine, two hand contacts, moving barrel, blocked near misses, squad reactions and fall selection passed')
`)
