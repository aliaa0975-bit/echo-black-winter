const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('start').onclick()
function tick(n){for(let i=0;i<n;i++)frame(prev+25)}
function clearRoom(){assert(bots.length===3);for(let a of [...bots])wound(a,a.hp);tick(2)}
function walkTo(x,z){
 for(let i=0;i<350;i++){
 let dx=x-c.position.x,dz=z-c.position.z
 if(Math.hypot(dx,dz)<.1){jx=jy=0;return}
 let n=Math.hypot(dx,dz);jx=dx/n;jy=-dz/n;tick(1)
 }
 throw Error('Blocked '+JSON.stringify(c.position)+' to '+x+','+z)
}
clearRoom();clearRoom()
walkTo(0,-35);tick(45);assert.equal(stage,1)
for(let part=1;part<=3;part++){
 assert(!solid.includes(shutters[part-1]))
 damage(100);assert.equal(mode,'lost')
 $('start').onclick();assert.equal(stage,part);assert.equal(hp,100)
 assert.equal(bots.length,3);assert.equal(hold,0)
 if(part<3)assert(solid.includes(shutters[part]))
 clearRoom()
 let [x,z]=goals[part]
 walkTo(0,z);walkTo(x,z);tick(94)
 if(part<3){
 assert.equal(stage,part+1)
 walkTo(0,z);walkTo(0,shutters[part].position.z-1)
 }
}
assert.equal(mode,'won');$('start').onclick();assert.equal(stage,0);assert(shutters.every(a=>solid.includes(a)))
// Walk the entire route again, without checkpoint resets.
clearRoom();clearRoom();walkTo(0,-35);tick(48)
for(let part=1;part<=3;part++){
 assert.equal(stage,part);clearRoom();let [x,z]=goals[part];walkTo(0,z);walkTo(x,z);tick(94);if(part<3)walkTo(0,z)
}
assert.equal(mode,"won")
console.log('All areas, objectives, checkpoints and restart passed')
`)
