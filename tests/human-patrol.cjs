// CPU integration of the shipped meshes, CMU clips, rig, contacts and grip.
// Graphics and audio I/O are stubbed. This is not a GPU benchmark.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.join(__dirname,'../dist'),read=p=>fs.readFileSync(path.join(root,p),'utf8')
const harborModels=JSON.parse(read('rig.js').slice(19,-1))
const THREE=require('../dist/three.js')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{}
const document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
async function fetch(url){
 assert.match(url,/^human\/(motion|gear|body|head)\.bin\?v=\d+$/)
 const b=fs.readFileSync(path.join(root,url.split('?')[0]))
 return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
}
const sources=['dawn/terrain','episode/features','human/appearance','human/uniform','human/kit','human/motion','human/feet','human/locomotion','human/people']
const runScenario=eval(require('./simulation.js')+'\n'+sources.map(k=>read(k+'.js')).join('\n')+'\n'+`
;(async()=>{
 await EchoPeople.load()
 let footfalls=0
 const G={soundscape:{step(){footfalls++}},world:{surface:()=>'soil'},prefs:{preset:2,shadows:1},texture:()=>new T.Texture(),sky:{},skinMaps:{pigment:new T.Texture(),relief:new T.Texture()},
  suppressModel:()=>false,posture:()=>{},floor:p=>.125*p.z+.043*p.x}
 EchoPeople.install(G)
 assert(G.human)
 const squad=[]
 for(let i=0;i<4;i++){
  spawn(1.2*i,1,false,i===3)
  const a=bots.at(-1)
  Object.assign(a,{guardId:'well-'+i,watch:i,station:{id:'well'},patrol:true,canEngage:false,
   period:{lid:new T.Group(),portrait:new T.Group(),hair:new T.Group(),tunic:new T.Group()}})
  a.position.y=G.floor(a.position);a.rotation.y=0
  G.human.attach(a);const h=a.human
  assert(h&&h.feet&&h.motion&&h.face&&h.pack)
  G.human.attach(a);assert.equal(a.human,h)
  squad.push(a)
 }
 for(const extra of [{civil:true},{castRole:'lead'},{team:'ally'},{station:null},{guardId:''}]){
  const a={station:{id:'well'},guardId:'well-5',...extra}
  G.human.attach(a);assert(!a.human)
 }
 assert.equal(new Set(squad.map(a=>a.human.identity)).size,4)
 assert.equal(new Set(squad.map(a=>a.skin.skeleton)).size,4)
 assert.equal(new Set(squad.map(a=>a.human.feet)).size,4)
 assert.equal(new Set(squad.map(a=>a.human.face.face.geometry)).size,4)
 expedition=G
 const clips=new Set(),events=new Set(),rolling=[],hz=30,dt=1/hz
 let maxTilt=0,largestLimp=0,steps=0
 for(let step=0;step<250;step++){
  clock=step*dt
  for(let i=0;i<squad.length;i++){
   const a=squad[i],h=a.human
   if(step===55&&i<3){
    a.struckAt=clock;a.struckSide=i===0?1:-1;a.zone=i===2?'leg':'shoulder';a.lowStrike=i===2
    a.flinch=1;a.impulse=new V(.1*a.struckSide,0,-.95)
   }
   if(step===107&&i===3){a.shockAt=clock+.1;a.blastForce=.72}
   if(step===152&&i===0)a.lastNear=clock
   const speed=step<8||step>=163?0:step<31?1.31:3.12
   G.human.velocity(a,dt,0,speed,false)
   const last=a.position.clone()
   a.position.x+=a.velocity*dt;a.position.z+=a.advance*dt
   const travel=Math.hypot(a.position.x-last.x,a.position.z-last.z)
   G.human.walk(a,dt,travel,8,false)
   a.updateMatrixWorld(true)
   c.position.copy(a.position).add(new V(0,1.7,step<100?1.8:step<161?9:30))
   G.suppressModel(a)
   if(step===30)assert.equal(h.face.lod,0)
   if(step===199)assert.equal(h.face.lod,2)
   for(const o of [a.root,a.head,a.chest,a.rifle,...a.legs.map(l=>l.boot),...h.face.eyes]){
    assert(o.matrixWorld.elements.every(Number.isFinite),'finite animated rig')
   }
   assert(h.face.face.morphTargetInfluences.every(Number.isFinite))
   assert(Math.abs(h.packRoll)<=.127&&Math.abs(h.packPitch)<=.168)
   maxTilt=Math.max(maxTilt,Math.abs(h.kickRoll))
   largestLimp=Math.max(largestLimp,h.limp)
   if(step===58)rolling.push(h.kickRoll)
   if(step===109&&i===3)assert.equal(h.reactionNo,0,'respect delayed blast')
   if(step===55&&i<3)assert.equal(h.reactionNo,0,'respect response latency')
   if(step===90&&i===2)assert(h.limp>.4)
   clips.add(h.clip)
   if(h.reactionClip)events.add(h.reactionClip)
  }
 }
 assert(rolling[0]*rolling[1]<0,'opposite recoil directions')
 assert(maxTilt>.02&&maxTilt<.111)
 assert(largestLimp>.99)
 assert(events.has('stumble')&&events.has('under')&&events.has('catch'))
 assert(clips.has('run')||clips.has('jog')||clips.has('lope'))
 assert.deepEqual(squad.map(a=>a.human.reactionNo),[2,1,1,1])
 for(const a of squad){
  const h=a.human
  steps+=h.feet.step
  assert(h.feet.settled&&h.feet.speed<.01)
  assert(h.limp===0&&Math.abs(h.kickRoll)<.001)
 }
 assert(steps>24&&footfalls>12)
 // Reuse the shipped rig and contact solver to measure steady gait after acceleration.
 const runner=squad[0],bootWorld=new V(),targetWorld=new V()
 for(const hz of [20,30,60,120])for(const grade of [0,.125,-.125])for(const speed of [1.3,3.12]){
  G.floor=p=>grade*p.z+.043*p.x
  runner.position.set(0,0,0)
  runner.rotation.y=0
  runner.velocity=runner.advance=0
  G.human.resetMotion(runner)
  const dt=1/hz
  let frames=0,unsupported=0,airTime=0,peakAirTime=0
  for(let i=0;i<6*hz;i++){
   clock+=dt
   G.human.velocity(runner,dt,0,speed,false)
   const dx=runner.velocity*dt,dz=runner.advance*dt
   runner.position.x+=dx;runner.position.z+=dz
   G.human.walk(runner,dt,Math.hypot(dx,dz),8,false)
   if(i<2*hz)continue
   frames++
   const airborne=runner.legs.every(leg=>leg.step.swing)
   if(airborne)unsupported++
   airTime=airborne?airTime+dt:0
   peakAirTime=Math.max(peakAirTime,airTime)
   runner.updateMatrixWorld(true)
   for(const leg of runner.legs){
    if(leg.step.swing){
     const maxClearance=speed<2?.185:.325
     assert(leg.step.rise<=maxClearance,'swing clearance stays within the gait envelope')
     if(speed>2&&runner.human.pilotGait)
      assert(leg.knee.rotation.x<2.40,'straight loaded running avoids excessive knee flexion')
    }
    if(!leg.step.grip)continue
    runner.localToWorld(targetWorld.copy(leg.step.ankle))
    assert(leg.boot.getWorldPosition(bootWorld).distanceTo(targetWorld)<.002,'loaded ankle reaches its target')
   }
  }
  const label=hz+' Hz, grade '+grade+', speed '+speed
  if(speed<2)assert.equal(unsupported,0,'continuous support in walk at '+label)
  else{
   assert(unsupported/frames>.1&&unsupported/frames<.32,'brief flight during running at '+label)
   assert(peakAirTime<.102,'no extended unsupported interval at '+label)
  }
 }
 console.log(JSON.stringify({guards:squad.length,steps,footfalls,events:[...events],clips:[...clips],maxTilt}))
})()`)
runScenario.catch(error=>{console.error(error);process.exitCode=1})
