const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
const checkTeam=()=>assert.equal(bots.filter(a=>a.elite).length,1)
$('campaign').onclick();checkTeam()
assert(bots.find(a=>a.elite).perch==='trail')
clearTroops();c.position.z=173;groveMission(.02);checkTeam()
clearTroops();brokenStreet();checkTeam()
throughGate();checkTeam()
clearTroops();plaza();checkTeam()
$('start').onclick();checkTeam()
for(let part of [1,2,3]){setup(part);checkTeam()}
$('campaign').onclick()
for(let heavy of [false,true])for(let pistolShot of [false,true])for(let head of [false,true]){
 clearTroops();c.position.set(0,1.62,188.57)
 spawn(.06,183.71,false,heavy)
 let target=bots[0]
 assert(target.parts.some(q=>q.m.geometry===plateShapes.collar)===heavy)
 sidearm=pistolShot;rounds=equipped().capacity
 target.wait=999;target.watch=0;target.high=true;target.reactionAt=0
 for(let i=0;i<18;i++){clock+=.02;walk(target,.02)}
 s.updateMatrixWorld(true)
 let mark=head?target.head.getWorldPosition(new V()).add(new V(0,.059,0)):target.chest.localToWorld(new V(0,.162,0))
 let shots=0,expected=head?1:heavy?(pistolShot?7:15):(pistolShot?5:10)
 while(target.hp>0&&shots<16){
 c.lookAt(mark);c.updateMatrixWorld(true)
 clock+=equipped().period
 shoot();shots++
 assert.strictEqual(target.zone==='head',head)
 if(shots<expected)assert(bots.includes(target)&&target.flinch)
 impactFilm.draw();assert(impactFilm.mesh.visible&&impactFilm.mesh.count>0&&impactFilm.mesh.count<=200)
 }
 assert.equal(shots,expected);assert(fallen.includes(target))
 assert(target.rifle.parent===target)
 clock+=22;impactFilm.draw();assert(!impactFilm.mesh.visible)
}
for(let heavy of [false,true]){
 clearTroops();spawn(0,184,false,heavy)
 let e=bots[0],p=e.position.clone().setY(c.position.y)
 e.salvo=2;e.track=c.position.clone();e.sweep=0
 roundsIncoming(e,p,new V(0,0,1),4)
 let shot=bits.at(-1)
 assert(shot.shot&&shot.power===(heavy?13:7))
 let oldHP=hp
 for(let i=0;i<9&&shot.parent;i++){
 shot.position.addScaledVector(shot.v,.02)
 advanceShot(shot,.02)
 }
 assert.equal(oldHP-hp,heavy?13:7)
}
console.log('One elite per post, armor follows the skeleton, actual body and head hits, 7 vs 13 damage and bounded blood effects passed')
`)
