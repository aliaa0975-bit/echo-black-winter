const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
let takeSeed=139172
Math.random=()=>((takeSeed=(Math.imul(takeSeed,1664525)+1013904223)>>>0)/4294967296)
eval(require('./simulation.js')+`

ctx={resume(){},currentTime:0}; frame(0);$('campaign').onclick()
const actor=bots[0]
assert(actor&&woods)
Object.assign(actor,{face:null,wait:3,patrol:true,alert:false,high:false,takeKnee:false,cover:null,pressTo:-5,home:.31})
// Isolate the rig on a flat track. Navigation and collisions are covered in patrol.cjs.
stepClear=()=>true
const worldPos=n=>new V().setFromMatrixPosition(n.matrixWorld)
const frameRates=[20,30,60,120]
const modes=[[0,1.18,'walk'],[0,3.2,'run'],[2.2,0,'lateral'],[-1.3,2.86,'diagonal'],[0,-1.3,'reverse'],[0,0,'pivot'],[0,0,'kneel'],[0,0,'stop'],[0,0,'switch']]
let results=[]
for(const fps of frameRates)for(const [x,z,tag] of modes){
 const a=actor
 let ts=0,air=0,stepN=0,footDrift=0,minWidth=Infinity,peakWidth=0,minK=Infinity,peakK=0,dy=0,lastY=0,pelvis=1,beat=0,lasts=null
 const dt=1/fps
 a.position.set(0,0,0);a.rotation.y=0
 a.paceState=null;a.velocity=a.advance=a.gait=a.duck=a.runBlend=0
 a.turnRate=0;a.stride=0;a.takeKnee=tag==='kneel'
 a.legs.forEach(l=>l.planted=null)
 let floorMin=10,floorMax=-10,smallest=10,worst=0,flexChange=0
 let prevStep=0
 const angle=tag==='pivot'?3:0
 for(let tick=0;tick<fps*6;tick++){
  const t=tick*dt
  a.vector=tag==='switch'?(t<1?[0,1.1]:t<2?[0,3.32]:t<2.8?[-2.1,1.1]:t<3.7?[1.64,-1.28]:t<4.9?[0,-2.36]:[0,0]):
   tag==='stop'&&t<2.34?[0,3.18]:[x,z]
  a.turnRate=angle
  a.rotation.y+=angle*dt
  c.position.copy(a.position).add(new V(0,1.6,11));clock+=dt;walk(a,dt);a.updateMatrixWorld(true)
  const feet=a.legs.map(l=>worldPos(l.boot)),knees=a.legs.map(l=>worldPos(l.knee))
  const sep=Math.hypot(feet[0].x-feet[1].x,feet[0].z-feet[1].z)
  let high=worldPos(a.head).y
  if(tick<fps)continue
  if(a.paceState.step!==prevStep){beat++;prevStep=a.paceState.step}
  const headgap=lastY?Math.abs(high-lastY):0
  dy=Math.max(dy,headgap)
  lastY=high
  const y=Math.min(...a.legs.map((l,i)=>floorUnderBoot(a,l,i)))
  floorMin=Math.min(floorMin,y);floorMax=Math.max(floorMax,y)
  if(y>.021)air++
  minWidth=Math.min(minWidth,sep);peakWidth=Math.max(peakWidth,sep)
  pelvis=Math.min(a.root.position.y,pelvis)
  let footData=[]
  for(const [i,l] of a.legs.entries()){
   const q=l.step,h=worldPos(l.hip)
   const k=knees[i],b=feet[i],flex=l.knee.rotation.x
   const still=!q.swing&&Math.abs(q.tilt)<.075
   if(!a.duck){
    assert(Math.abs(h.distanceTo(k)-.365)<.00002)
    assert(Math.abs(k.distanceTo(b)-Math.hypot(.407,.01))<.00002)
   }
   minK=Math.min(minK,flex);peakK=Math.max(peakK,flex)
   smallest=Math.min(smallest,k.distanceTo(knees[1-i]))
   if(lasts){
    if(still&&lasts[i].still){
     let gap=Math.hypot(b.x-lasts[i].p.x,b.z-lasts[i].p.z)
     footDrift+=gap;worst=Math.max(worst,gap)
     stepN++
    }
    flexChange=Math.max(flexChange,Math.abs(lasts[i].k-flex))
   }
   footData.push({p:b,k:flex,still})
  }
  lasts=footData;ts++
 }
 const label=tag+' at '+fps+' fps'
 assert(floorMin>-.002&&floorMax<.056,label+' ground')
 assert(minWidth>.105&&peakWidth<.88&&smallest>.16,label+' knee or boot crossing')
 assert(dy<.069&&flexChange<.94,label+' abrupt changes')
 assert(minK>.14&&peakK<2.45,label+' joint limits')
 if(tag==='run'||tag==='diagonal')assert(air>0&&air<ts*.28,label+' flight')
 if(tag==='kneel')assert(pelvis>.29&&pelvis<.55,label+' low cover')
 else assert(pelvis>.74,label+' pelvis')
 if(['walk','reverse','run'].includes(tag)){
  assert(stepN>fps*.6,label+' foot contacts')
  assert(footDrift*fps/stepN<.14&&worst<.018,label+' sliding')
 }
 if(tag==='walk')assert(!air&&beat>=9&&beat<=12,label+' cadence')
 if(tag==='stop')assert(a.paceState.settled&&!a.legs.some(l=>l.step.swing),label+' not settled')
 results.push({tag,fps,beat})
}
for(const [x,z,tag] of modes){
 const steps=results.filter(s=>s.tag===tag).map(s=>s.beat)
 assert(Math.max(...steps)-Math.min(...steps)<=1,tag+' cadence varied by frame rate')
}
console.log('36 infantry tracks passed across 20, 30, 60 and 120 Hz')
`)
