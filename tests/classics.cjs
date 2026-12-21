const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}}
frame(0);$('district').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
function tick(n){while(n--)frame(prev+25)}
tick(3)
assert.equal(rounds,60)
assert.equal(weaponScene.children.filter(m=>m===g).length,1)
assert.equal(typeof document.getElementById('swap').onclick,'function')
assert(!sidearm&&stored===12&&g.visible&&!pistol.rig.visible)
assert(document.getElementById('grenade').onclick===throwGrenade)
for(let actor of bots)assert(actor.rifle.children.some(m=>m.geometry===ak.magazineLOD))
for(let i=0;i<4&&cityDoor().visible;i++){
 c.lookAt(cityDoor().position);c.updateMatrixWorld(true);shoot();tick(5)
}
assert(!cityDoor().visible)
reload();tick(27)
assert(ak.spent.visible&&ak.spent.position.y<-.13&&g.rotation.z<-.5)
tick(95);assert(!loading&&rounds===60)
let page=fs.readFileSync(__dirname+'/../dist/index.html','utf8')
assert(!/id="(frag|scope)"|PPSh|M4|شوزن|قنّاصة/.test(page))
assert(!Object.keys(clips).some(key=>/^(carbine|marksman|pp[0-9]|pump|bolt)/.test(key)))
assert.deepStrictEqual(Object.keys(harborModels),['soldier','visor'])
console.log('Single primary, sidearm, guard loadout, action and door passed')
`)
