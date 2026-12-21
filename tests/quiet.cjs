const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};damage=()=>{}
function runFor(n){for(let i=0;i<n;i++){simulate(.02);pose(.02)}}
$('campaign').onclick();clearTroops();kit.rifle=true;stored=30
for(let [w,h] of [[390,844],[852,393],[1440,788]]){
 innerWidth=w;innerHeight=h;resize()
 for(let gun of [true,false]){
 if(sidearm!==gun){changeWeapon(gun);runFor(33)}
 let fit=gun?pCan:rCan
 assert(!muted()&&!fit.can.visible)
 let n=totalAmmo()
 if(gun)$('mute').onclick()
 else onkeydown({code:'KeyF'})
 runFor(25)
 assert(inAction()&&fit.can.visible)
 shoot();reload();changeWeapon();throwGrenade()
 assert(!loading&&!swapping()&&totalAmmo()===n&&handling.type==='thread')
 runFor(40)
 assert(muted()&&fit.can.visible)
 assert(fit.can.parent===(gun?pistol.pipe:g))
 assert(fit.can.position.distanceTo(fit.base)<1e-5)
 shoot();runFor(1)
 assert(quietShot&&flashLight.intensity<.13&&flash.position.z<(gun?-.29:-1.03))
 assert.equal(totalAmmo(),n-1)
 assert((gun?pistol.rig:g).visible)
 focusGun(true);runFor(28);assert(ads>.99)
 focusGun(false);changeWeapon();runFor(33)
 if(gun)assert(!muted())
 else assert(muted())
 changeWeapon();runFor(33)
 assert(muted()&&fit.can.visible)
 }
 for(let gun of [false,true]){
 if(sidearm!==gun){changeWeapon(gun);runFor(33)}
 toggleCan();runFor(65);assert(!muted()&&!(gun?pCan:rCan).can.visible)
 }
}
$('campaign').onclick();clearTroops();c.position.set(0,1.62,188)
spawn(0,169);let scout=bots[0]
scout.scanAt=Infinity;scout.visibleTarget=false
clock=.17;firedAt=.16;quietShot=true
steerPatrol(scout,.016);assert(!scout.alert)
quietShot=false;steerPatrol(scout,.016);assert(scout.alert)
console.log('Two suppressors, attachment transforms, independent toggles, fire locks, light and patrol sound range passed')
`)
