const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
const tick=t=>{for(let i=0;i<t;i++)simulate(.025)}
for(let entry of ['start','district','campaign']){
 $(entry).onclick()
 assert(sidearm&&!kit.rifle&&stored===0&&rounds===12&&kit.pistol===36&&kit.ak===0&&kit.grenades===3)
 onkeydown({code:'KeyQ'});assert(!swapping())
 onkeydown({code:'Digit1'});assert(!swapping())
}
damage=()=>{}
tick(4)
let dead=bots[0],elite=bots[1]
// Drop a real, held rifle. A screen between the weapon and the player
// should stop auto-pickup even if their horizontal positions are close.
wound(dead,dead.hp)
tick(4);assert(!dead.loot)
tick(82)
let loot=dead.loot
assert(loot&&!dead.drop&&loot.pos.distanceTo(dead.rifle.getWorldPosition(new V()))<.001)
c.position.copy(loot.pos);c.position.y=1.62;c.position.z+=.92
let wallPanel=box(c.position.x,1,c.position.z-.44,1,2,.071,wood)
solid.push(wallPanel);wallPanel.updateMatrixWorld()
gatherSupplies();assert(!kit.rifle&&!swapping())
solid.pop();s.remove(wallPanel)
gatherSupplies()
assert(!kit.rifle&&sidearm&&!swapping()&&offer.owner===dead)
assert.equal(kit.ak,30)
assert($('actionText').textContent.includes('AK-47'))
assert(!dead.collected)
onkeydown({code:'KeyE'});assert(swapping()&&kit.rifle&&!swapTo)
assert.equal(totalAmmo(),84)
assert(dead.collected&&!dead.loot&&!loot.icon.parent)
tick(28);assert(!sidearm&&rounds===30&&stored===12&&kit.pistol===42)
tick(10);assert.equal(totalAmmo(),84)
$('swap').onclick();tick(28);assert(sidearm&&rounds===12&&stored===30)
kit.pistol=2
rounds=3
reload();assert(loading)
let total=totalAmmo()
for(let i=0;i<85;i++){clock+=.024;impulseStep(.024);assert.equal(totalAmmo(),total)}
assert(rounds===5&&!reserve()&&!loading)
reload();assert(!loading)
// Interrupted reloads must conserve the partial magazine on resume.
kit.pistol=15;reload();clock+=.65;impulseStep(.016)
assert(rounds===0&&kit.pistol===20)
let freeze=clock;finish('pause');frame(prev+250)
assert(clock===freeze&&totalAmmo()===50)
$('start').onclick();clock+=1.48;impulseStep(.025)
assert(!loading&&rounds===12&&kit.pistol===8)
let remaining=carryLimit-totalAmmo()
kit.ak=remaining-1
assert(kit.ak>=0&&totalAmmo()===599)
kit.grenades=1
wound(elite,elite.hp);tick(122)
assert(elite.loot&&elite.elite)
takeSupply(elite)
assert(totalAmmo()===600&&elite.loot.ak===47&&elite.loot.pistol===12)
assert(kit.grenades===2&&!elite.loot.frag)
takeSupply(elite);assert(totalAmmo()===600&&kit.grenades===2)
kit.ak-=59
takeSupply(elite);assert(elite.loot?.weapon&&!elite.loot.ak&&!elite.loot.frag&&totalAmmo()===600)
kit.canAK=true;kit.canP=false;rememberKit()
let keep=JSON.stringify(kit)
kit.grenades=0;kit.ak-=91;kit.canP=true
setup(0,true)
assert.equal(JSON.stringify(kit),keep)
assert(sidearm&&totalAmmo()===600)
$('start').onclick();assert(totalAmmo()===48&&sidearm&&!kit.rifle)
// A completely empty checkpoint must still be playable on retry.
rounds=kit.pistol=0;rememberKit();issueKit(true)
assert(sidearm&&rounds===P19.capacity&&totalAmmo()===12)
// Collecting an elite's rifle with a full belt leaves the grenade behind.
let spare=bots.find(a=>a.elite)
kit.grenades=12
wound(spare,spare.hp);tick(122)
c.position.copy(spare.loot.pos);c.position.y=1.62
gatherSupplies()
$('use').onclick()
assert(spare.collected&&spare.loot.spare.visible&&spare.loot.icon.material===fragMarker)
kit.grenades--
takeSupply(spare)
assert(!spare.loot&&kit.grenades===12)
console.log('Starting pistol, gated swap, dropped gun, cover, reserves, paused reload, partial pickup up to 600, grenade belt and saved kit passed')
`)
