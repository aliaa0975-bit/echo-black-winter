const harborModels=JSON.parse(require('fs').readFileSync(__dirname+'/../dist/rig.js','utf8').slice(19,-1))
const THREE=require('../dist/three.js'),assert=require('assert'),fs=require('fs')
THREE.TextureLoader=class{load(){return new THREE.Texture()}}
THREE.WebGLRenderer=class{shadowMap={};domElement={};setPixelRatio(){}setSize(){}render(s,c){s.updateMatrixWorld()}}
let devicePixelRatio=1,elements={},innerWidth=800,innerHeight=390,matchMedia=()=>({matches:true}),requestAnimationFrame=()=>{},document={body:{prepend(){}},getElementById:id=>elements[id]??={style:{}},createElement:()=>({getContext:()=>({fillRect(){},fillText(){},createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})})})}
eval(require('./simulation.js')+`
ctx={resume(){}};frame(0);$('campaign').onclick()
let timestamps=[],baseShoot=shoot,loads=0,baseReload=reload
shoot=beat=>{timestamps.push(beat);baseShoot(beat)}
reload=()=>{baseReload();if(loading)loads++}
for(let fps of [12,30,60,120]){
 enterDistrict();kit.rifle=true;kit.ak=180;sidearm=false;stored=P19.capacity;rounds=AK.capacity
 // Fire at the ceiling in the safe room without moving through the exit.
 pitch=.79;for(let bot of bots)bot.wait=1e4
 let runningFrames=0,casings=0
 timestamps=[];loads=0;held=queued=true
 while(timestamps.length<122&&runningFrames++<fps*18){
 const dt=1/fps,n=Math.ceil(dt/.05)
 for(let i=0;i<n;i++)simulate(dt/n)
 pose(dt);renderCases();assert.equal(caseCloud.count,bits.filter(m=>m.spent).length)
 assert(run&&rounds>=0&&rounds<=60)
 for(let obj of bits.filter(m=>m.spent)){
 assert(obj.position.toArray().every(Number.isFinite))
 assert(obj.v.x<0)
 }
 casings=Math.max(casings,bits.filter(m=>m.spent).length)
 }
 assert.equal(loads,2);assert.equal(timestamps.length,122)
 assert(casings>2&&casings<=caseCloud.instanceMatrix.count)
 for(let i=1;i<timestamps.length;i++){
 let gap=timestamps[i]-timestamps[i-1]
 if(i%60)assert(Math.abs(gap-.088)<1e-7)
 else assert(gap>=AK.duration-1e-7&&gap<AK.duration+.05)
 }
 held=false
 for(let i=0;i<50;i++)simulate(.04)
 assert(!bits.some(b=>b.spent))
 assert(Math.abs(climb)<1e-6)
}
console.log('Two full magazines, sustained fire, ejection, recoil recovery and cleanup passed at 12/30/60/120 Hz')
`)
