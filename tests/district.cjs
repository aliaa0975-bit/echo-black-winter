const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('district').onclick();clock=next
function tick(n=1){while(n--)frame(prev+25)}
function go(x,z){
 for(let i=0;i<300;i++){
 let dx=x-c.position.x,dz=z-c.position.z,n=Math.hypot(dx,dz)
 if(n<.13){jy=jx=0;return}
 jx=dx/n;jy=-dz/n;move(.025)
 }
 throw Error('blocked to '+[x,z]+' at '+c.position.toArray())
}
function balcony(x,z){
 s.updateMatrixWorld(true)
 let a=bots.find(a=>a.high),from=new V(x,1.62,z)
 ray.set(from,a.position.clone().add(new V(0,1.58,0)).sub(from).normalize())
 assert(ray.intersectObjects([...solid,...dynamic,a.body],false)[0]?.object===a.body,'balcony at '+z)
}
tick(2);balcony(0,93);assert(city&&sidearm&&rounds===12)
for(let a of bots)a.wait=999
s.updateMatrixWorld(true);c.lookAt(new V(0,1.7,100));c.updateMatrixWorld(true);shoot()
assert(paneDebris.length>=1);tick(33)
for(let i=0;i<4&&cityDoor().visible;i++){c.lookAt(cityDoor().position);c.updateMatrixWorld(true);shoot();tick(5)}assert(!cityDoor().visible)
tick(34);assert(rounds<12)
$('crouch').onclick();tick(15);assert(c.position.y<1.4);$('crouch').onclick()
go(2.19,98);tick();assert.equal(cityStep,1)
for(let a of [...bots])wound(a,a.hp)
tick(45);go(0,97);go(0,90);go(-1.75,89);tick()
assert(ambushed&&bots.length===2&&paneDebris.length>=4)
tick(54);assert(bots.some(e=>e.position.z>70&&e.position.z<75))
for(let a of [...bots])wound(a,a.hp)
tick(38);go(-1.75,86);go(0,85);go(0,74);go(2.2,72);go(2.2,68.7);go(4.88,68.7);go(4.88,66.33);tick(54)
assert.equal(cityStep,2);balcony(0,61);damage(100);$('start').onclick();assert(city&&cityStep===2&&bots.length===3)
for(let a of [...bots])wound(a,a.hp)
tick(43);go(0,68.7);go(0,62);go(0,54);go(-1.46,53);go(-1.46,48);go(-2,47);go(-2,43.15);go(0,43.15);tick();assert(lastStand&&bots.length===2)
for(let a of [...bots])wound(a,a.hp)
tick(4);go(0,23);tick(2)
assert(!city&&bots.length===3&&stage===0)
console.log('District, breakables, weapons, checkpoint and port transition passed')
`)
