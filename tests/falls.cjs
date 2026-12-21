const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};$('campaign').onclick()
damage=()=>{}
const cases=new Set(),finished=new Map(),world=(o)=>o.getWorldPosition(new V())
const zones=['head','head','chest','abdomen','abdomen','leg','arm','leg','leg','shoulder','blast','head']
for(let side of [-1,1])for(let kind=0;kind<12;kind++){
 clearTroops()
 c.position.set(0,1.62,189);clock=2
 spawn(.15,184.62)
 let actor=bots[0]
 actor.alert=actor.visibleTarget=true;actor.reactAt=-1;actor.wait=.167
 actor.watch=1;actor.changeAt=99;actor.high=true
 actor.rotation.y=side*.34
 for(let l=0;l<18;l++){clock+=.025;walk(actor,.025)}
 actor.high=kind===11
 if(actor.high){actor.position.y=3.48;actor.lip=actor.position.z+.231}
 actor.impulse=new V(side*.55,0,-.8).normalize()
 actor.struckSide=actor.side=side;actor.force=.33;actor.zone=zones[kind]
 actor.hp=0
 let bones=actor.skin.skeleton.bones
 const from=bones.map(world),gunStart=world(actor.rifle)
 let pre=clock
 startFall(actor,kind)
 let f=actor.motion
 let prevQ=bones.map(b=>b.quaternion.clone())
 assert.equal(actor.rifle.parent,actor)
 assert(world(actor.rifle).distanceTo(gunStart)<.001)
 assert(bones.every((b,i)=>world(b).distanceTo(from[i])<.001))
 cases.add(actor.fallName)
 assert(!actor.flash.visible&&!actor.halo.visible)
 let airborne=false,flex=false,contact=0
 for(let tick=1;tick<=120;tick++){
 clock=pre+tick/60;fall(actor);droppedGun(actor,1/60)
 const gaps=floorSkin(actor,true)
 assert(Math.min(...gaps)>-.026)
 assert(bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)))
 for(let j of [3,4,11,12,13,14]){
 assert(prevQ[j].angleTo(bones[j].quaternion)<1.03,actor.fallName+' elbow '+j)
 prevQ[j].copy(bones[j].quaternion)
 }
 if(f.airway&&clock-pre>.41&&clock-pre<f.touchdown-.32&&Math.min(...gaps)>.59)airborne=true
 if(clock-pre>=f.touchdown&&!contact)contact=clock-pre
 if(actor.chest.quaternion.angleTo(f.chest)>.064&&actor.legs.some(l=>Math.abs(l.knee.rotation.x)>.4))flex=true
 }
 assert(actor.landed&&!actor.drop&&flex)
 assert.equal(f.bump,1);assert(f.cloth)
 assert(contact>=f.touchdown&&contact-f.touchdown<.017)
 assert(Math.abs(Math.min(...floorSkin(actor,true))-.003)<.001)
 assert(helmetGap(actor)>-.004)
 let base=new T.Box3();actor.rifle.updateWorldMatrix(true,true);for(let m of actor.rifle.children)if(m.isMesh)base.expandByObject(m,true);assert(Math.abs(base.min.y-.0032)<.001)
 assert(actor.rifle.scale.distanceTo(new V(1,1,1))<.001)
 if(f.airway){
 assert(airborne&&actor.fallDuration>1.2)
 for(let bone of [actor.root,actor.head,...actor.legs.map(l=>l.boot)])assert(world(bone).z>actor.lip)
 }
 if(side===1)finished.set(actor.fallName,bones.map(world))
}
assert.equal(cases.size,12)
let landings=[...finished.values()]
for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
 let separation=landings[i].reduce((n,v,k)=>n+v.distanceTo(landings[j][k]),0)
 assert(separation>1.19,'duplicate pose '+i+'/'+j)
}
console.log('Ten distinct collapses, blast and elevated fall on both sides, joint continuity, weapon and ground contacts passed')
`)
