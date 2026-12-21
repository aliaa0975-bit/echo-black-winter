const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('start').onclick();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity;frame(16)
function contacts(a){
 a.updateMatrixWorld(true);a.skin.skeleton.update()
 let low=[5,5,5],v=new V(),pos=bodyGeo.attributes.position
 for(let i=0;i<pos.count;i++){
 let zone=pos.getY(i)<.25?0:pos.getY(i)<1.05?1:2
 v.fromBufferAttribute(pos,i);a.skin.applyBoneTransform(i,v)
 low[zone]=Math.min(low[zone],v.y)
 }
 return low
}
for(let i=2;i<44;i++)frame(i*16)
assert(bots[0].position.z>-7)
let guard=bots[1];guard.hideUntil=clock+1.5
for(let i=44;i<78;i++)frame(i*16)
assert(guard.duck>.8)
for(let a of [...bots])wound(a,a.hp)
for(let i=78;i<=137;i++)frame(i*16)
for(let a of fallen){
 let gaps=contacts(a)
 assert(a.landed&&Math.abs(Math.min(...gaps)-.003)<.001)
 assert(Math.max(...gaps)<.065)
 console.log('foot, leg and torso gaps in metres',gaps.map(x=>x.toFixed(3)))
}
let initial=g.position.y;keys.KeyW=true
for(let i=138;i<154;i++)frame(i*16)
assert(pace>.7&&g.position.y<initial)
keys={};for(let i=154;i<198;i++)frame(i*16)
assert(pace<.02)
assert(embersGeo.drawRange.count<=70)
document.body.clientHeight=720;document.body.clientWidth=390;resize()
innerHeight=800;resize();assert.equal(c.aspect,390/720)
document.body.clientHeight=390;document.body.clientWidth=800;resize()
assert.equal(c.aspect,800/390)
console.log('Advance, duck, ground contact, movement, sparks and viewport passed')
`)
