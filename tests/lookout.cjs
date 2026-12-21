const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};damage=()=>{}
let towerTiming=[]
for(let town of [false,true])for(let fps of [24,30,60,120]){
 $(town?'district':'campaign').onclick()
 if(!town){
 clearTroops()
 c.position.set(.18,1.62,173.35);groveMission(.01)
 }else cityStep=1
 let a=bots.find(a=>a.high)
 assert(a&&a.position.y>3)
 assert(Math.abs(a.position.z-a.lip+.231)<.001)
 for(let other of bots.filter(o=>o!==a)){
 other.skin.skeleton.dispose();s.remove(other);bots.splice(bots.indexOf(other),1)
 }
 c.position.set(...(town?[.12,1.62,85.4]:[.29,1.62,164.89]))
 for(let j=0;j<Math.ceil(fps*4.25);j++)simulate(1/fps)
 assert(a.bursts>0||a.salvo)
 c.lookAt(a.head.getWorldPosition(new V()).add(new V(0,.039,0)));c.updateMatrixWorld(true)
 ray.setFromCamera({x:0,y:0},c)
 let h=ray.intersectObjects([...solid,...dynamic,a.body],false)[0]
 assert(h?.zone==='head'&&h.object.bot===a)
 let start=clock
 shoot()
 assert(a.hp===0&&fallen.includes(a)&&!bots.includes(a)&&a.fallName==='ledge')
 let f=a.motion,impact=null,z=a.position.z
 for(let j=0;j<2*fps;j++){
 simulate(1/fps)
 if(f.bump&&!impact)impact=clock-start
 }
 assert(a.landed&&!a.drop&&!a.high&&impact)
 assert(Math.abs(impact-f.touchdown)<=1/fps+.001)
 let ground=a.root.getWorldPosition(new V())
 assert(ground.z>a.lip+1.16&&ground.y<.35)
 assert(a.rifle.getWorldPosition(new V()).z>z+.1)
 towerTiming.push(impact)
}
for(let i of [0,4]){
 let block=towerTiming.slice(i,i+4)
 assert(Math.max(...block)-Math.min(...block)<.06)
}
console.log('Forest tower and district ledge hit by live ray, unsupported fall, timing and contact passed at 24/30/60/120 FPS',towerTiming.map(n=>n.toFixed(3)))
`)
