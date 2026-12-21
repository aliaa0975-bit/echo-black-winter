const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
$('campaign').onclick();clearTroops()
function tick(seconds){for(let i=0;i<Math.round(seconds*100);i++)simulate(.01)}
let realBlast=detonate,impacts=[]
detonate=p=>impacts.push(p.clone())
for(let range of [0,.32,1.07,2.85,8.3]){
 let landing=null
 for(let fps of [20,30,60,120]){
 clearFrags();kit.grenades=3
 c.position.set(0,1.62,188);yaw=pitch=0;c.rotation.set(0,0,0)
 let wall
 if(range){wall=box(0,1.32,188-range,8,3.2,.06,wood);wall.updateMatrixWorld();solid.push(wall)}
 let now=clock,n=impacts.length
 $('grenade').onclick()
 assert(handling?.type==='throw')
 for(let i=0;i<fps*2.8;i++){
 clock+=1/fps;stepHandling();stepFrags()
 if(clock-now<releaseTime)assert(kit.grenades===3)
 if(clock-now<2.7)assert.equal(impacts.length,n)
 }
 let pos=impacts.at(-1)
 assert.equal(impacts.length,n+1);assert(!shells.some(f=>f.active||f.shell.parent))
 assert.equal(kit.grenades,2)
 if(range){assert(pos.z>188-range);solid.pop();s.remove(wall)}
 if(landing)assert(pos.distanceTo(landing)<1e-5)
 else landing=pos
 }
}
detonate=realBlast
for(let [w,h] of [[844,390],[390,844],[1366,768]]){
 $('campaign').onclick();clearTroops();innerWidth=w;innerHeight=h;resize()
 yaw=0;pitch=-.04
 spawn(0,177.97)
 let guard=bots[0];guard.wait=99;guard.high=true;guard.alert=true;guard.watch=0
 onkeydown({code:'KeyG'});assert(inAction())
 reload();toggleCan();changeWeapon();shoot()
 assert.equal(rounds,12);assert(!loading&&!swapping()&&handling.type==='throw')
 tick(.37);pose(.04);weaponScene.updateMatrixWorld(true)
 assert(tossRig.visible&&heldFrag.shell.visible&&heldFrag.ring.visible&&pinArm.visible)
 let coords=heldFrag.shell.getWorldPosition(new V()).project(weaponLens)
 assert(Math.abs(coords.x)<.8&&Math.abs(coords.y)<.8)
 tick(.43);pose(.016);assert(!heldFrag.ring.visible)
 tick(.11)
 let stamp=clock
 finish('pause');frame(prev+250);assert.equal(clock,stamp)
 $('start').onclick();tick(.02);pose(.016)
 assert(!heldFrag.shell.visible&&kit.grenades===2)
 let f=shells.find(f=>f.active)
 assert(f&&f.shell.position.distanceTo(c.position)<.91)
 tick(.65);pose(.016)
 assert(!tossRig.visible&&!inAction()&&pistol.rig.visible)
 tick(1.31);assert(!f.active)
 assert(guard.hp<=0&&guard.zone==='blast')
 kit.grenades=0;throwGrenade();assert(!inAction())
}
console.log('Visible hand and pin, weapon locks, pause, timed fuse, wall sweep at four frame rates, blast hits and three viewports passed')
`)
