const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('start').onclick()
for(let fps of [10,15,24,30,60,90,120]){
 setup();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
 for(let i=0;i<=fps*3.2;i++){
 if(!i){rounds=0;reload();held=true}
 clock=i/fps;impulseStep(1/fps);pose(1/fps)
 if(clock<AK.duration){
 assert(loading)
 assert.equal(rounds,clock<AK.seat?0:60)
 }else assert(!loading)
 }
 held=false
}
console.log('AK magazine and bolt timings through slow frames passed')
`)
