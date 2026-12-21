const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
let takeSeed=139172
Math.random=()=>((takeSeed=(Math.imul(takeSeed,1664525)+1013904223)>>>0)/4294967296)
eval(require('./simulation.js')+`
// Move the first patrol through a simulated firefight with deterministic reactions.
ctx={resume(){},currentTime:0};frame(0)
$('campaign').onclick()
let dialogue=[],reports=[],loadedAt=[],blockedShots=0,previousVoice=-1
damage=()=>{};samples={};audioFrame=()=>{}
clip=(name,level,pan,rate,delay,cutoff)=>{
 assert(clips[name],name)
 if(name==='clipSeat'||name==='clipBolt'||name==='clipOut')loadedAt.push([name,clock+delay])
 return true
}
const tell=callout
callout=(a,key)=>{
 if(!tell(a,key))return false
 assert(a.hp>0)
 assert(clock>=previousVoice,'overlapping calls')
 previousVoice=a.speaking
 dialogue.push([key,a,clock])
 return true
}
let originalShot=roundsIncoming
roundsIncoming=(a,pt,dir,d)=>{
 assert(a.ready>.7&&a.duck<=.16&&a.magTime<=clock&&a.alert)
 if(!a.visibleTarget)blockedShots++
 reports.push([clock,a])
 originalShot(a,pt,dir,d)
}
let glider=bots[0],initial=glider.position.clone(),states=new Set(),angle0=glider.head.rotation.y,peakYaw=0
let soles=bodyGeo.attributes.position,indices=[],footPoint=new V(),liftSeen=false
for(let k=0;k<soles.count;k++)if(soles.getY(k)<.022)indices.push(k)
assert(indices.length>22)
function checkGround(a){
 a.updateMatrixWorld(true);a.skin.skeleton.update()
 let soleY=1
 for(let k of indices){
 footPoint.fromBufferAttribute(soles,k)
 a.skin.applyBoneTransform(k,footPoint)
 soleY=Math.min(soleY,footPoint.y)
 }
 if(a.jump?.airborne&&!a.jump.grounded){
 assert(soleY>=-.009&&soleY<=.399,soleY)
 assert(a.position.y>=0)
 if(a.position.y>1&&a.jump.reach>.69)states.add('leap')
 return
 }
 assert(soleY>=-.009&&soleY<=.063,soleY)
 if(a.runBlend<.43)assert(soleY<.013,soleY)
 if(soleY>.025&&a.runBlend>.5)liftSeen=true
}
function runFrames(n){
 for(let i=0;i<n;i++){
 simulate(.025);peakYaw=Math.max(peakYaw,Math.abs(glider.head.rotation.y-angle0))
 for(let a of bots){
 if(i%3===0)checkGround(a)
 assert(Number.isFinite(a.root.position.y+a.chest.rotation.x+a.head.rotation.x))
 if(a.patrol&&a.gait>.215)states.add('walk')
 if(a.alert&&a.runBlend>.63)states.add('run')
 if(a.ready>.87&&a.gait<.18)states.add('aim')
 if(a.duck>.75)states.add('hide')
 if(a.talking>.42)states.add('call')
 if(a.boxMag.position.y<-.221)states.add('load')
 if(a.magTime<=clock){
 for(let [i,hand] of a.hands.entries()){
 const separation=hand.position.distanceTo(hand.anchor.clone().applyQuaternion(a.rifle.quaternion).add(a.rifle.position))
 if(i&&a.jump?.reach){
 assert(separation<1.51&&Number.isFinite(separation))
 if(a.jump.reach>.9)assert(separation>.28)
 }else assert(separation<1e-5)
 }
 }
 assert(![...forestSolid,...dynamic].some(o=>inWay(o,a.position.x,a.position.z,.339)))
 }
 }
}
runFrames(28)
assert(!reports.length&&states.has('walk')&&glider.position.distanceTo(initial)>.114)
assert(peakYaw>.055)
runFrames(58)
assert(glider.alert)
runFrames(634)
assert.equal(dialogue[0][0],'contact')
assert(dialogue[1][0]==='answer'&&dialogue[1][1]!==dialogue[0][1])
assert.equal(blockedShots,0)
assert(liftSeen)
for(let name of ['walk','run','aim','hide','call','load','leap'])assert(states.has(name),name)
assert(reports.length>=15&&loadedAt.length>=3)
assert(loadedAt[0][1]<loadedAt[1][1]&&loadedAt[1][1]<loadedAt[2][1])
// A different step cadence can leave a legitimate line in progress at
// the end of the fixed-length sample. Wait for its actual end before
// starting the isolated voice-interruption test. Keep overlap checks on.
for(let i=0;i<200&&clock<previousVoice;i++)runFrames(1)
assert(clock>=previousVoice)
let left=bots[0]
voiceUntil=0;lastCall='';squadReply=null;saidAt.clear();left.restVoice=0;left.reportAfter=left.breathUntil=0
assert(callout(left,'gate'))
let t=left.speaking
wound(left,left.hp);assert(left.speaking===0&&voiceUntil<t&&!squadReply)
assert(!callout(left,'cover'))
// A position behind the lorry is not visible. The path finder must
// return a sequence of walkable points that goes around its left end.
clearTroops();c.position.set(0,1.62,135.78)
brokenStreet();let scout=bots[2]
assert(!observes(scout))
let minX=scout.position.x
for(let i=0;i<440;i++){
 clock+=.08
 let [x,z]=navigate(scout,0,135.78)
 let delta=new V(x,0,z).sub(scout.position);delta.clampLength(0,.161)
 scout.position.add(delta)
 minX=Math.min(minX,scout.position.x)
 assert(![...forestSolid,...dynamic].some(o=>inWay(o,scout.position.x,scout.position.z,.34)))
 if(scout.position.distanceToSquared(c.position)<2.8)break
}
assert(minX<-4.05&&scout.position.z>134)
console.log('Patrol detection, gait changes, reply, cover, physical reload, blocked sight and navigation passed')
`)
