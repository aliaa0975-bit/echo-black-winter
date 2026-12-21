const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};
frame(0);$('district').onclick();s.updateMatrixWorld(true)
let events=[]
located=(key)=>{events.push(key);return true}
function check(obj,expected,damage=0){
 events=[]
 if(obj.fragile!=='glass')impact({object:obj,point:obj.position.clone(),face:{normal:new V(0,0,1)}})
 if(damage)smash(obj,obj.position,damage)
 assert.deepStrictEqual(events,expected)
}
let door=cityDoor(),concrete=fragile.find(o=>o.fragile==='cover'),windowPane=fragile.find(o=>o.fragile==='glass')
check(door,['woodHit'],1)
check(door,['woodHit','woodBreak'],1)
check(concrete,['stoneHit','stoneBreak'],5)
check(box(0,0,0,1,1,1,wood),['woodHit'])
check(box(0,0,0,1,1,1,iron),['steel'])
assert.equal(paneDebris.length,0)
check(windowPane,['shatter'],1)
assert.equal(paneDebris.length,1)
events=[];smash(windowPane,windowPane.position);assert(!events.length)
console.log('Wood, concrete, steel and glass material routing passed')
`)
