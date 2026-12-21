const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
{
audioFrame=()=>{};ctx={resume(){},currentTime:0}
$('campaign').onclick()
samples={};lineBank={};akBank={}
const heard=[]
clip=(id,g,pan=0,rate=1)=>{
 assert(clips[id],id)
 assert(Number.isFinite(g)&&g>0&&Number.isFinite(pan)&&rate>0,id)
 heard.push({id,g,when:clock})
 return {stop(){this.stopped=true}}
}
assert.equal(Object.keys(vox).length,173)
assert.deepEqual(new Set(Object.keys(lineTimes)),new Set(Object.keys(vox)))
for(const [id,[voice,text]] of Object.entries(vox)){
 assert(callSigns[voice[0]],id)
 assert(/[A-Za-z]/.test(text)&&!/[\u0600-\u06ff]/.test(text),id)
}
let soldier=bots.find(a=>!a.elite)
assert(soldier&&!strainState.hot&&sidearm&&!kit.rifle)
function advance(t){
 for(let j=0;j<Math.round(t*50);j++){
  clock+=.02
  stressStep(.02);stressSound()
 }
}
advance(.56)
assert(!heard.length)
let view=c.quaternion.clone(),aimBefore=[pitch,yaw]
reportGun(null,c.position)
assert.equal(strainState.heat,0)
for(let j=0;j<10;j++){
 advance(.1)
 reportGun(soldier,c.position.clone().add(new V(1,0,0)))
}
blastReport(c.position.clone().add(new V(3,0,0)))
advance(.45)
const p=strainState
assert(p.level>.81&&p.hot)
assert(net.jobs.some(j=>j.base==='pin'&&j.priority===7))
assert(heard.some(e=>e.id==='ring'))
assert(heard.some(e=>e.id.startsWith('pant')))
assert(heard.some(e=>e.id==='heartbeat'&&e.g>.21))
for(const call of [...compass,'pin','rush','close','cross','wounded']){
 const id=chooseLine(call)
 assert(id.startsWith('wild')&&lineTimes[id],call+' '+id)
}
for(const [event,wild] of Object.entries(urgentShouts)){
 assert.equal(voiceFor(soldier,event),wild)
}
const stressedGun=new T.Group()
stressedMotion(stressedGun)
assert(stressedGun.position.length()>0&&stressedGun.position.length()<.01)
assert.deepEqual([pitch,yaw],aimBefore)
assert(c.quaternion.equals(view))
let before=soldier.chest.rotation.x
soldierStress(soldier,.89)
braceGuard(soldier,.02)
assert(soldier.shaken>.6&&Number.isFinite(soldier.chest.rotation.x)&&before!==soldier.chest.rotation.x)
resetDispatch()
p.panic=clock;stressStep(.02)
assert.equal(net.active.id,'panic1')
assert($('message').textContent===vox.panic1[1])
// A witnessed throw must immediately interrupt all lower priorities.
c.position.z=188;soldier.position.set(.23,0,182.4)
s.updateMatrixWorld(true)
assert(observes(soldier))
launchFrag(clock)
const warning=shells.find(f=>f.active).warning
assert(/^wildFrag[12]$/.test(warning))
assert.equal(net.active,null)
assert(voiceCard.actor===soldier&&voiceCard.id===warning)
assert.equal(heard.filter(e=>e.id===warning).length,2)
clearFrags()
advance(1.3);assert(p.hot)
advance(10);braceGuard(soldier,3)
assert(!p.hot&&p.level<.01&&p.heat===0&&soldier.shaken===0)
assert(net.jobs.some(j=>j.base==='steady'))
assert(!chooseLine('back').startsWith('wild'))
let length=heard.length
advance(2)
assert.equal(heard.length,length)
expose(1);advance(.45)
assert(p.hot)
finish('pause');$('campaign').onclick()
assert(!p.hot&&p.level===0&&!p.heat&&!p.ring)
console.log('English voice coverage, stress, shaken guard, aim isolation, grenade priority, recovery and solo restart OK')
}
`)
