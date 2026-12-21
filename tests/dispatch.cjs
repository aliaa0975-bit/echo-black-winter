const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
audioFrame=()=>{};ctx={resume(){},currentTime:0};damage=()=>{}
$('campaign').onclick()
samples={};lineBank={}
const heard35=[]
clip=(k,g,pan=0,rate=1,lag=0)=>{
 if(!lineTimes[k])return true
 assert(rate>0&&g>0&&Math.abs(pan)<=1&&vox[k])
 let part={k,g,pan,rate,at:clock+lag,stop(){this.stopped=true}}
 heard35.push(part);playing.add(part);return part
}
assert(Object.keys(vox).length>=100)
assert.equal(new Set(Object.values(vox).map(row=>row[1])).size,Object.keys(vox).length)
for(let base of ['wood','port','arch','ruins','gateClear','station','evac','dock','last','inbound','lock','arrive','relay','power','send','truck','front','right','frontL','frontR','back','backR','backL','left','armour','bridge','tower','balcony','jump','rush','close','empty','low','wounded','ambush','radioYes']){
 let key=chooseLine(base)
 assert(lineTimes[key]&&vox[key],base)
 let second=chooseLine(base)
 assert(lineTimes[second]&&vox[second]&&second!==key,base)
}
clock=.41;dispatchTick()
assert(/^(wood|bridge)/.test(voiceCard.id)&&!$('comms').hidden)
let first35=heard35.at(-1)
let target35=bots[0];c.position.z=188;target35.position.set(.23,0,182.4)
s.updateMatrixWorld(true)
assert(observes(target35))
launchFrag(clock)
let frag35=shells.find(f=>f.active)
assert(frag35.warning==='danger1'&&first35.stopped)
assert.equal(net.active,null)
assert(voiceCard.actor===target35&&voiceCard.id===frag35.warning)
assert(heard35.at(-2).g>.93)
for(let i=0;i<12;i++){clock+=.095;stepFrags();dispatchTick()}
assert.equal(heard35.filter(r=>r.k==='danger1').length,2)
assert.equal(voiceCard.id,'danger1')
clearFrags();clearTroops()
clock+=2;launchFrag(clock)
assert(/^throw/.test(net.active.id))
assert($('message').textContent.toLowerCase().match(/grenade|frag/))
clearFrags();finish('pause');assert(!voiceCard&&!net.active&&$('comms').hidden)
$('start').onclick();clock+=4
c.position.set(0,1.62,188);yaw=0
spawn(0,183)
let g35=bots[0]
s.updateMatrixWorld(true)
assert.equal(bearings(g35),0)
for(let j=0;j<8;j++){
 yaw=j*Math.PI/4
 assert.equal(bearings(g35),j)
}
yaw=Math.PI/2
resetDispatch();net.phase=phaseName()
let info35=threatPacket()
assert(info35?.base==='right'&&info35.a===g35)
yaw=-Math.PI/2
dispatchTick()
assert(/^left/.test(net.active.id))
let length35=heard35.length
for(let i=0;i<10;i++){clock+=.19;dispatchTick()}
assert.equal(heard35.length,length35)
yaw=Math.PI;clock+=4.45;dispatchTick()
assert(/^back[12]$/.test(net.active.id))
clock+=5.7;resetDispatch()
const wall35=box(0,1,185.5,3,2.5,.24,wood)
solid.push(wall35);wall35.updateMatrixWorld()
assert(!threatPacket())
solid.pop();s.remove(wall35);assert(threatPacket())
wound(g35,g35.hp);assert(!threatPacket())
console.log('English radio, report rotation, occlusion, all bearings, priority, actor and fallback grenade calls, pause and no repeats passed')
`)
