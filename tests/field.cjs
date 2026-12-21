const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// Drive the whole approach, including the shunt round the lorry, using the
// same movement and collision path as the left thumb. Combat has separate tests.
ctx={resume(){}};frame(0)
assert(woods&&grove.visible&&!urban.visible)
$('campaign').onclick()
function tick(n){while(n--)frame(prev+25)}
function go(x,z){
 for(let i=0;i<260;i++){
 let p=c.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
 if(d<.14){jx=jy=0;return}
 jx=dx/d;jy=-dz/d;tick(1)
 }
 throw Error('Blocked at '+c.position.toArray()+' heading for '+[x,z])
}
function clearGroup(){
 for(let a of [...bots])wound(a,a.hp)
 tick(2)
}
function checkForest(){
 assert(city&&woods&&grove.visible&&forestSolid.every(o=>solid.includes(o)))
 assert(!inside(c.position.z))
 assert.equal(new Set(solid).size,solid.length)
 assert(!dome.visible&&!halo.visible)
 assert(!sun.castShadow)
 assert(forestSolid.filter(o=>o.coverKind==='wood').length>20)
 assert(grove.children.some(m=>m.isInstancedMesh&&m.count>45))
 for(let o of grove.children)if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite))
 for(let a of bots)assert(![...solid,...dynamic].some(m=>inWay(m,a.position.x,a.position.z,.34)))
}
tick(1);checkForest()
assert.equal(bots.length,2)
assert($('info').textContent.includes('غابة'))
damage(100);$('start').onclick();tick(1)
assert(woods&&groveStep===0&&c.position.z===forestStart)
clearGroup();go(-1.23,177);go(-1.11,173)
const first=fallen.find(a=>a.loot?.weapon==='ak')
assert(first)
const stepBack=c.position.clone()
c.position.copy(first.loot.pos);c.position.y=1.62
gatherSupplies();assert(offer?.owner===first)
$('use').onclick();tick(27);assert(!sidearm&&kit.rifle)
c.position.copy(stepBack)
assert.equal(groveStep,1);assert.equal(bots.length,3);checkForest()
clearGroup();go(1.05,171);go(1.75,164);go(-.26,160)
go(-.31,157);go(1.34,155.3);go(1.32,149);go(1.54,144.66)
assert(groveSave===1&&groveStep===2);checkForest()
damage(100);$('start').onclick();tick(1)
assert(woods&&groveStep===2&&c.position.z<145&&bots.length===3)
assert(solid.includes(shutterGate))
for(let b of bots)b.wait=100
go(2.31,143.92);go(2.26,139)
clearGroup();go(-.39,135)
go(-1.4,133);go(-1.4,130.5)
assert($('info').textContent.includes('مغلق'))
jy=1;tick(25);jy=0
assert(c.position.z>129&&c.position.z<129.8)
go(-1.37,130.44);go(-5.34,130.4);go(-5.36,125)
go(-.07,123);go(.68,119.17);go(0,112)
assert(!solid.includes(shutterGate)&&gateOpen===1&&groveStep===3)
assert(kit.rifle);rounds=46;changeWeapon(true);tick(28);rounds=7
go(0,108.91);tick(1)
assert(!woods&&city&&cityStep===0&&bots.length===3&&solid.includes(shutterGate))
assert(sidearm&&stored===46&&rounds===7&&pistol.rig.visible)
assert(urban.visible&&!grove.visible&&dome.visible&&sun.castShadow)
assert(!forestSolid.some(o=>solid.includes(o)))
assert(inside(c.position.z)&&cityDoor().visible)
damage(100);$('start').onclick();tick(1)
assert(!woods&&city&&cityStep===0)
for(let i=0;i<2;i++){
 $('campaign').onclick();tick(1);checkForest()
 $('district').onclick();tick(1);assert(!woods&&urban.visible&&!forestSolid.some(o=>solid.includes(o)))
 $('campaign').onclick();tick(1);checkForest()
 $('start').onclick();tick(1);assert(!woods&&!city&&!grove.visible&&!forestSolid.some(o=>solid.includes(o)))
}
console.log('Forest, arch, checkpoint, blockade, guardroom crossing, district and port resets passed')
`)
