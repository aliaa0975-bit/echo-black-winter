const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('campaign').onclick()
const fireControl=$('fire')
fireControl.setPointerCapture=()=>{}
let down={pointerType:'touch',clientX:220,clientY:452,target:fireControl,pointerId:4}
let mouse={pointerType:'mouse',button:0,pointerId:6}
function tick(n){for(let i=0;i<n;i++)frame(prev+16)}
for(let [width,height] of [[844,390],[390,844],[768,1024],[1366,768]]){
 innerWidth=width;innerHeight=height;resize()
 assert.equal(c.aspect,width/height)
 enterDistrict();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;pitch=.65;tick(1)
 if(width>1000)r.domElement.onpointerdown(mouse)
 else fireControl.onpointerdown(down)
 tick(20)
 onpointerup(width>1000?mouse:down)
 assert.equal(rounds,56);assert(!held)
 tick(10)
 $('reload').onclick();tick(45)
 assert(!rounds&&loading)
 fireControl.onpointerdown(down);tick(4);onpointercancel(down);tick(150)
 assert.equal(rounds,60);assert(!loading&&!held&&!queued)
 $('zoom').onclick();tick(36);assert(ads>.99)
 $('zoom').onclick();tick(36);assert(ads<.01)
 onkeydown({code:'KeyR'});assert.equal(checkAt,clock)
 tick(50);assert(!ak.feed.visible&&rounds===60)
 assert.equal(weaponLens.aspect,c.aspect)
}
console.log('Touch capture, cancellation, mouse, R and rotation passed')
`)
