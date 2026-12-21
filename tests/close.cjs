const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick()
function tick(n){for(let i=0;i<n;i++)frame(prev+25)}
// Walk straight into an approaching guard while reloading at different frame times.
for(let dt of [.016,.033,.065]){
 setup();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
 let guard=bots[0]
 guard.position.set(0,0,.9);guard.cover=null
 guard.advance=2.5
 rounds=0;reload()
 jy=1
 for(let i=0;i<Math.ceil(1.72/dt);i++){
 clock+=dt;move(dt);walk(guard,dt);pose(dt)
 assert(separated(c.position.x,c.position.z,guard.position))
 assert(Number.isFinite(ak.palm.position.y))
 if(i===1)assert(guard.arms[0].rotation.y!==guard.arms[1].rotation.y)
 }
 assert(Math.abs(guard.position.x)>.2)
 jy=0
}
setup()
c.position.set(2,1.62,-25)
for(let a of [...bots])wound(a,a.hp)
tick(1)
assert.equal(wave,2)
assert(bots.every(a=>separated(2,-25,a.position)))
let pair=bots.slice(0,2)
for(let [i,a] of pair.entries()){
 a.rotation.y=0
 let src=a.position.clone()
 src.x+=i?2:-2
 wound(a,a.hp,src)
}
tick(34)
assert(pair.every(a=>a.landed))
assert(pair[0].root.position.x>0&&pair[1].root.position.x<0)
console.log('Close reload, sidesteps, reinforcement spacing and directional falls passed')
`)
