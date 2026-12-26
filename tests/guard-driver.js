const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
// Deterministic integration fixture for rapid CPU diagnostics only. A real
// player and the WebGL scene are exercised separately by tools/npc/field.py.
const path=require('node:path'),read=name=>fs.readFileSync(path.join(__dirname,'..','dist',name),'utf8')
const fetch=async url=>{
 assert(/^human\/[a-z]+\.bin\?v=[0-9]+$/.test(url))
 const bin=fs.readFileSync(path.join(__dirname,'../dist',url.split('?')[0]))
 return {ok:true,arrayBuffer:()=>bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.byteLength)}
}
const files=['episode/features','dawn/terrain','dawn/tactics','dawn/actor-motion','dawn/actor-dynamics','dawn/patrol',
 ...Array.from(read('index.html').matchAll(/src="(human\/\w+)\.js/g),m=>m[1])]
const environment=`
ctx={resume(){}}
frame(0)
woods=true
clock=18
const G=expedition={
 dawn:true,trial:true,prefs:{preset:1,shadows:0},skinMaps:{pigment:null,relief:null},sky:{},texture:()=>null,
 soundscape:{step(){}},world:{camps:[{x:-31,z:666,q:{id:'well',unit:args.id==='well-1'||args.pair?2:1}}],clear:()=>true,
  occluded:()=>false,surface:()=>null,covers:[]},floor:()=>0,bridge:()=>false,
 period:{soldier(a){
  const head=new T.Group()
  a.period={hair:head,portrait:new T.Group(),lid:new T.Group(),tunic:new T.Group(),manner:.5}
  a.scale.set(.994,1.025,.994)
 }},suppressModel:()=>false,data:{done:{},defeated:{}}
}
dawnPatrol(G)
await EchoPeople.load()
EchoPeople.install(G)
c.position.set(-31,1.57,680)
G.patrolTick(.016)
const actor=bots[0]
assert(actor?.human)
`
module.exports=function probe(src,args={}){
 return eval('(async()=>{\n'+[require('./simulation.js'),...files.map(f=>read(f+'.js')),environment,src].join('\n;\n')+'\n})()')
}
