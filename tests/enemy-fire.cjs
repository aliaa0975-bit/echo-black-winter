const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
let shots=0,flashes=0
r.render=(scene,camera)=>{
 scene.updateMatrixWorld()
 scene.traverseVisible(m=>{
 if(m.material?.isSpriteMaterial)assert(m.center?.isVector2,'sprite shader requires center on '+m.type+' at '+clock.toFixed(3)+' seconds')
 if(m.shot)shots++
 if(bots.some(a=>a.flash===m))flashes++
 })
}
frame(0);$('start').onclick()
for(let i=1;i<=3600;i++){frame(i*16.67);if(!run)$('start').onclick()}
assert(shots>0&&flashes>0);console.log('60 seconds of enemy fire passed',shots)
`)
