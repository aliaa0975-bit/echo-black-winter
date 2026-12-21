const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
let events=[]
function stub(){return {gain:{},Q:{},frequency:{},pan:{},playbackRate:{value:1},connect(o){return o},start(t,off,len){events.push({t,off,len,source:this})},stop(){this.stopped=true}}}
ctx={resume(){},currentTime:1,createBufferSource:stub,createGain:stub,createBiquadFilter:stub,createStereoPanner:stub}
samples={};master=stub();
frame(0);$('campaign').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
let tick=t=>{while(t-->0){ctx.currentTime+=.025;frame(prev+25)}}
for(let a of bots)a.wait=200
tick(1)
assert(g.visible&&!pistol.rig.visible);rounds=49
onkeydown({code:'Digit2'})
tick(5);assert(swapping()&&!sidearm)
shoot();assert.equal(rounds,49)
tick(6);assert(sidearm&&pistol.rig.visible&&!g.visible&&rounds===12)
tick(16);assert(!swapping())
assert($('weapon').textContent.includes('P19'))
assert($('ammo').textContent.includes('12 / 36'))
onkeydown({code:'KeyR'});tick(8);assert(pistol.slide.position.z>.028)
tick(16);assert(!loading&&rounds===12&&pistol.slide.position.z===0)
focusGun(true);tick(18)
assert(ads>.998)
for(let joint of [new V(0,.01903,.033),new V(0,.01903,-.1249)]){
 let projected=joint.applyQuaternion(pistol.rig.quaternion).add(pistol.rig.position).project(weaponLens)
 assert(Math.hypot(projected.x,projected.y)<.005)
}
focusGun(false);tick(20)
events=[];shoot();tick(1)
assert(events.some(e=>e.off===clips.p19_0[0])&&events.some(e=>e.off===clips.p19_0R[0]))
assert(pistol.slide.position.z>.034&&pistol.pipe.position.z>0&&flash.parent===pistol.rig&&flash.visible)
assert(bits.some(b=>b.spent&&b.v.x>0))
tick(12);assert(pistol.slide.position.z===0&&rounds===11)
$('swap').onclick();tick(27);assert(!sidearm&&rounds===49&&stored===11&&g.visible&&jet.parent===g)
onkeydown({code:'KeyQ'});tick(27);assert(sidearm&&rounds===11&&stored===49)
events=[];reload();tick(23)
assert(loading&&!rounds&&pistol.spent.visible&&!pistol.mag.visible&&!emptyLoad)
assert(events.some(e=>e.off===clips.p19Top[0]))
onkeydown({code:'Digit1'});assert(!swapping())
tick(14);assert(pistol.mag.visible&&pistol.brass.visible&&pistol.mag.position.y<-.075)
tick(15);assert(rounds===12&&loading&&!pistol.spent.visible&&!pistol.slide.position.z)
tick(24);assert(!loading)
rounds=1;events=[];shoot();tick(7)
assert(!rounds&&loading&&emptyLoad&&pistol.slide.position.z>.032)
assert(events.some(e=>e.off===clips.p19Load[0]))
tick(31)
let age=reloadAge()
finish('pause');tick(18)
assert.equal(reloadAge(),age)
events=[];$('start').onclick();tick(1)
assert(events.some(e=>Math.abs(e.off-clips.p19Load[0]-age)<.0001))
tick(11);assert(loading&&rounds===12&&pistol.slide.position.z>.034)
tick(17);assert(!pistol.slide.position.z)
tick(13);assert(!loading&&sidearm&&stored===49)
onkeydown({code:'Digit1'});tick(27);assert(!sidearm&&rounds===49&&stored===12)
assert([clips.p19Load,clips.p19LoadR,clips.p19Top,clips.p19TopR].every(x=>x[1]===P19.duration))
finish('pause');events=[]
Promise.resolve($('listenP').onclick()).then(()=>{
 assert.equal(events.length,10)
 for(let j=0;j<4;j++){
 assert(Math.abs(events[2*j].t-events[0].t-j*P19.period)<1e-6)
 assert.equal(events[2*j].t,events[2*j+1].t)
 }
 assert.equal(events.at(-1).off,clips.p19LoadR[0])
 ctx.currentTime+=1.993;pose(.1)
 assert(pistol.rig.visible&&!g.visible&&pistol.mag.visible&&pistol.slide.position.z>.034)
 silenceDemo();pose(.1)
 assert.equal(playing.size,0);assert(g.visible&&!pistol.rig.visible)
 console.log('P19 sight picture, independent magazines, swap inputs, ejection, two reloads, pause and audio demo passed')
})
`)
