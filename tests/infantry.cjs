const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('district').onclick()
function tick(n){while(n--)frame(prev+25)}
tick(20)
assert(new Set(bots.map(a=>a.skin.material)).size===3)
assert(motes.visible&&motePos.array.every(Number.isFinite)&&adaptation>.58)
let sentry=bots[0]
sentry.flash.visible=true
districtLight(.016,true);animateActors()
assert(sentry.halo.visible&&bayLights[1].intensity>2&&bayLights[1].intensity<=5.2)
assert(bayLights[1].position.distanceTo(sentry.flash.getWorldPosition(new V()))<.001)
sentry.flash.visible=false
let helmetPiece=sentry.parts.find(q=>q.m.geometry===softPanel&&q.m.parent===sentry.head)
assert(helmetPiece&&helmetPiece.m.visible===false)
let p=helmetPiece.m.getWorldPosition(new V())
sentry.rotation.y=Math.PI-.01;sentry.wait=0;sentry.ready=1
cityStep=1
tick(1)
assert(Math.abs(sentry.rotation.y-Math.PI)<.14&&Math.abs(sentry.torsoLead)>.04&&!sentry.salvo)
tick(3)
assert(helmetPiece.m.getWorldPosition(new V()).distanceTo(p)>.02)
tick(50)
assert(Math.abs(sentry.turnError)<.07)
for(let a of bots)for(let hand of a.hands)assert(hand.position.distanceTo(hand.anchor.clone().applyQuaternion(a.rifle.quaternion).add(a.rifle.position))<.001)
switchDistrict(false);setup();tick(3)
assert(!urban.visible&&bayLights.every((l,i)=>l.color.equals(originalLights[i].color)&&l.distance===originalLights[i].range))
console.log('Outfits, head tracking, torso lead, fire gating, window fill, flash and light reset passed')
`)
