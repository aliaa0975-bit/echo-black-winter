const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
// Test an alternative approach to the road through the window of the sentry booth.
ctx={resume(){},currentTime:0};frame(0)
$('campaign').onclick()
for(let a of [...bots])wound(a,a.hp)
c.position.set(-4.283,1.62,147.601);yaw=0;pitch=-.021;groveStep=1
jy=1
for(let i=0;i<23;i++)simulate(.025)
jy=0
assert(atBooth(c.position)&&inside(c.position.z))
assert.equal(groveStep,2);assert.equal(groveSave,1)
for(let a of bots)a.wait=50
assert(!inside(c.position.z,0))
assert(watchGlass.length===4&&watchGlass.every(g=>solid.includes(g)&&g.visible))
let guard=bots[0]
guard.position.set(-2.12,0,134.5)
guard.duck=0
assert(observes(guard))
for(let a of [...bots])wound(a,a.hp)
c.position.set(-4.826,1.62,144.72);yaw=-.238;pitch=-.027
let foley=[]
located=(name)=>{foley.push(name);return true}
changeWeapon(true)
for(let i=0;i<27;i++)simulate(.025)
shoot()
assert(foley.includes('shatter'))
let broken=watchGlass.filter(g=>!g.visible)
assert.equal(broken.length,1);assert(!solid.includes(broken[0]))
assert.equal(paneDebris.length,1);assert.equal(bits.filter(o=>o.shard).length,23)
assert(broken[0].position.x>-5.455&&broken[0].position.y<2)
foley=[]
crouched=true
for(let i=0;i<24;i++)simulate(.025)
shoot()
assert(foley.includes('stoneHit')&&!foley.includes('shatter'))
assert.equal(watchGlass.filter(g=>!g.visible).length,1)
jy=1
for(let i=0;i<26;i++)simulate(.025)
assert(c.position.z>143)
jy=0
damage(100)
assert($('start').textContent.includes('نقطة حفظ'))
$('start').onclick()
assert(woods&&watchGlass.every(g=>solid.includes(g)&&g.visible)&&!paneDebris.length)
$('district').onclick()
assert(!watchGlass.some(g=>solid.includes(g)))
assert(sun.position.x===11&&sun.position.y===24)
console.log('Sentry booth approach, cover, breakable panes, impact sounds, retries and teardown passed')
`)
