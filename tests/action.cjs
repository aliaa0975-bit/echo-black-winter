const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
;(async()=>{
let voices=[],renders=[],target=null
function stub(){return {gain:{},Q:{},frequency:{},pan:{},playbackRate:{},connect(n){return n},start(at,off,len){this.at=at;this.off=off;this.len=len;voices.push(this)},stop(){this.stopped=true}}}
ctx={resume(){},currentTime:0,createGain:stub,createBufferSource:stub,createBiquadFilter:stub,createStereoPanner:stub}
samples={};akBank={};master=stub();
r.setRenderTarget=t=>target=t;r.autoClear=true;r.clearDepth=()=>renders.push('depth')
r.render=(scene,camera)=>{renders.push([scene,camera,target,r.autoClear]);scene.updateMatrixWorld()}
frame(0)
assert.equal(renders[0][0],s);assert.equal(renders[1],'depth')
assert.equal(renders[2][0],weaponScene);assert.equal(renders[2][1],weaponLens)
assert(!renders[2][3]&&r.autoClear)
let initial=rounds
await $('listen').onclick()
assert(demo&&demoAt===0)
ctx.currentTime=.037;pose(1/60)
assert(jet.visible&&ak.carrier.position.z>.12)
ctx.currentTime=2.75;pose(1/60);renders=[];renderEcho()
assert(ak.spent.visible&&!ak.mag.visible)
assert(renders[0][2]===defocus.target&&renders[1][0]===defocus.pass)
assert(target===null&&rounds===initial)
ctx.currentTime=4.416;pose(1/60)
assert(ak.feed.visible&&ak.carrier.position.z>.15)
silenceDemo();assert(!demo&&!playing.size)
$('campaign').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
assert.equal(rounds,60)
reload();assert.equal(checkAt,clock);assert(!loading)
let check=checkAudio.slice()
assert.equal(check.length,2);assert.equal(check[0].at,check[1].at)
clock+=.245;pose(.016)
assert(ak.carrier.position.z>.15&&ak.feed.visible&&rounds===60)
focusGun(true);pose(1);assert(check.every(x=>x.stopped));assert.equal(ak.carrier.position.z,0)
focusGun(false);reload();clock+=.2;shoot()
assert.equal(rounds,59);assert(!checkAudio.length)
assert(flash.material!==bots[0].flash.material)
clock+=1;reload()
clock+=1.3;impulseStep(.016);pose(.016)
assert.equal(rounds,0)
let pausedAt=reloadAge()
finish('pause');$('start').onclick();audioFrame()
assert.equal(reloadAudio.length,2)
assert(Math.abs(reloadAudio[0].off-clips.akReload[0]-pausedAt)<1e-6)
assert.equal(reloadAudio[0].len,reloadAudio[1].len)
clock+=2;impulseStep(.016);pose(.016);assert.equal(rounds,60)
assert(!loading&&!ak.feed.visible&&!jet.visible)
assert.equal(bots[0].flash.material.opacity,1)
console.log('World / rifle passes, demo, full-mag check, interruption and synced resume passed')
})().catch(e=>{console.error(e);process.exitCode=1})
`)
