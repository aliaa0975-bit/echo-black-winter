const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};$('campaign').onclick()
clearTroops();clock=4
let testCenter=new V(.1,.77,184.65)
c.position.set(.1,1.62,187.69)
spawn(.1,187.44);let testSheltered=bots[0]
spawn(.1,182.19);let testOpen=bots[1]
let testWall=box(.1,1.49,186,3,3,.247,0x555453)
solid.push(testWall)
s.updateMatrixWorld(true)
assert(shieldedFromBlast(testCenter,testSheltered))
assert(!shieldedFromBlast(testCenter,testOpen))
assert(shieldedFromBlast(testCenter,null))
detonate(testCenter)
assert.equal(hp,100)
assert.equal(testOpen.fallName,'blast')
assert(bots.includes(testSheltered)&&testSheltered.hp===durability(testSheltered).max&&testSheltered.shockAt>clock&&testSheltered.blastForce<.4)
assert(!testSheltered.glance)
testWall.scale.y=.91;testWall.position.y=.455;testWall.updateMatrixWorld()
assert(!shieldedFromBlast(testCenter,testSheltered))
assert(!shieldedFromBlast(testCenter,null))
detonate(testCenter)
assert.equal(hp,75)
assert.equal(testSheltered.fallName,'blast')
console.log('Solid cover blocks the blast and visual reaction while exposed actors, including over a low barrier, take the hit')
`)
