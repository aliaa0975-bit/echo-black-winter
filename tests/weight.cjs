const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('district').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;clock=next
function tick(n){while(n--)frame(prev+25)}
tick(3);shoot()
assert(rounds===59&&bits.some(b=>b.spent))
tick(3);assert(climb>.018)
tick(10);assert(bits.some(b=>b.spent))
tick(25);assert(climb<.001)
rounds=2;reload();tick(10);assert(rounds===2)
tick(15);assert(rounds===0&&loading)
tick(49);assert(rounds===60&&loading)
tick(48);assert(!loading&&rounds===60)
let enemy=bots[0]
wound(enemy,1,c.position,enemy.position.clone().add(new V(.16,.39,0)))
tick(7)
assert(enemy.lowStrike&&enemy.struckSide===1&&enemy.root.position.y<.83)
assert(enemy.hands.every(hand=>hand.position.distanceTo(hand.anchor.clone().applyQuaternion(enemy.rifle.quaternion).add(enemy.rifle.position))<.001))
for(let i=0;i<120;i++){
 scatter(new V(0,1,100),new V(0,0,1),wood,false)
 scatter(new V(0,1,100),new V(0,0,1),iron,true)
}
updateScatter(.016)
assert(spall.count===chipLimit&&hotTrails.length===chipLimit&&streaks.visible)
assert(spall.instanceMatrix.array.every(Number.isFinite)&&streakXYZ.array.every(Number.isFinite))
tick(70);assert(!spall.visible&&!streaks.visible)
console.log('Recoil return, casing, staged AK reload, leg reaction and impact limits passed')
`)
