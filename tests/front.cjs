const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
let events=[],near=[],dry=0
const param=()=>({value:0,setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}})
function stub(){return {gain:param(),pan:param(),Q:param(),frequency:param(),playbackRate:param(),connect(o){return o},start(at,offset,duration){events.push({at,offset,duration,src:this})},stop(){this.onended?.()}}}
ctx={state:'running',currentTime:0,resume(){},createBufferSource:stub,createGain:stub,createBiquadFilter:stub,createStereoPanner:stub}
master=stub();samples={};akBank={};fieldBank={};lineBank={};
$('start').onclick()
assert(!front.bed&&!front.flight)
frontMix();assert(!front.bed)
const oldClip=clip
clip=(name,...args)=>{if(name.startsWith('near')||name==='whizz')near.push([name,...args]);return oldClip(name,...args)}
for(const a of bots){
 events=[];reportGun(a,a.position,clock)
 assert(events.some(e=>[0,1,2].some(j=>e.offset===akTimes['ak'+j][0])&&e.src.buffer===akBank&&e.src.playbackRate.value===1))
 events=[];reportGun(a,a.position,clock+AK.period)
 assert(events.some(e=>[0,1,2].some(j=>e.offset===akTimes['ak'+j][0])&&e.src.buffer===akBank&&e.src.playbackRate.value===1))
}
events=[]
frontMix()
assert(front.bed?.src?.loop&&front.until>6)
let gain=front.bed.amp.gain.value
voiceUntil=2;clock=ctx.currentTime=.19;frontMix()
assert(front.bed.amp.gain.value<gain*.8)
for(let i=0;i<800;i++){
 clock+=.0225;ctx.currentTime=clock
 if(clock<3)combatContact()
 raidStep();frontMix()
 if(front.flight){assert(front.flight.impacts<=3);if(front.flight.impacts===3)dry++}
}
assert(dry>0)
assert(!skyRaid.stage.visible&&!front.bed&&front.raids===1)
for(let key of ['pass','thunder'])assert.equal(events.filter(e=>Math.abs(e.offset-fieldTimes[key][0])<.026).length,key==='pass'?1:3)
function flyby(x,z=2.14){
 let b=mesh(oval,x,1.62,3.58,.02,.02,.8,tracerMaterial)
 b.v=new V(0,0,39);b.travel=0
 advanceShot(b,(3.58-z)/39)
}
c.position.set(0,1.62,3);yaw=0
flyby(-.71);assert(near[0][2][2]<-.91)
flyby(1.08);assert(near[2][2][2]>.91)
let slab36=box(1,1,2.61,1.6,2,.14,wood);solid.push(slab36);slab36.updateMatrixWorld(true)
let count=near.length;flyby(1.08)
assert(near.length===count)
pickupNoise('frag');pickupNoise('ammo')
for(let k of ['tin','ammo','cStock'])assert(events.some(e=>e.offset===fieldTimes[k][0]))
resetFront()
clearTroops()
assert(!nearbyFight(c.position))
reportGun(null,c.position)
frontMix();raidStep()
assert(!front.bed&&!front.flight&&front.until<clock)
spawn(2,-3)
const rifleman=bots[0];rifleman.alert=rifleman.seen=false
kit.canP=true;sidearm=true;reportGun(null,c.position)
assert(!front.bed&&front.until<clock)
kit.canP=false;events=[];reportGun(rifleman,rifleman.position)
assert(events.some(e=>[0,1,2].some(k=>clips['ak'+k][0]===e.offset)))
frontMix();assert(front.bed)
const initialVolume=front.bed.amp.gain.value
pickupNoise('ammo');frontMix()
assert(front.bed.amp.gain.value<initialVolume*.5)
finish('pause');assert(!playing.size)
console.log('Original AK reports on every burst beat, combat-only tank bed, radio ducking, F-35 flyby and three delayed charges, ballistic left/right, occlusion and distinct pickup cues passed')
`)
