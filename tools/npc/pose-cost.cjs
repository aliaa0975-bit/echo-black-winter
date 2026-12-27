// Paired main-thread CPU check for the forest rigs. The browser field pass
// measures everything on screen. This isolates the existing controllers from
// the software rasterizer, VSync and time the VM spent waiting for a CPU.
// Run from the current checkout with the path to a second, trusted tree.
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {performance}=require('node:perf_hooks')
const here=path.resolve(__dirname,'../..')
const [before,report,samples='24',second=here,pre='20']=process.argv.slice(2)
const blocks=Number(samples),warm=Number(pre),count=600
assert(Number.isInteger(warm)&&warm>=4&&warm%2===0,'Use an even warmup count of at least four pairs')
assert(before&&report&&Number.isInteger(blocks)&&blocks>=4&&blocks%2===0,
 'pose-cost.cjs <reference directory> <output.json> [even pairs >=4] [candidate directory] [even warmup pairs >=4]')
assert.equal(typeof process.threadCpuUsage,'function','Node.js with process.threadCpuUsage is required')
function seeded(key){
 let s=key
 return ()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
}
async function load(base){
 const probe=require(path.resolve(base,'tests/guard-driver.js'))
 const original=Math.random
 Math.random=seeded(590305)
 try{
  return await probe(`
   assert.equal(bots.length,2,'Copy the current tests/guard-driver.js into the comparison checkout first')
   const list=bots.slice(),dt=1/60
   G.stepClear=()=>true;G.floor=()=>0
   function reset(){
    clock=18;c.position.set(-31,1.57,647)
    for(const [i,a] of list.entries()){
     Object.assign(a,{takeKnee:false,magTime:0,advance:0,velocity:0,lastNear:-10,lastStartle:-10,wait:0,
      flinch:0,lookLead:0,torsoLead:0,signal:0,warm:0,talking:0,evadeUntil:0,gesture:false,fireAt:-5,
      under:0,pressTo:0,canEngage:false,visibleTarget:false,alert:false,patrol:true,duck:0,ready:0,
      activityName:'patrol',startle:-6,struckAt:-6,salvo:0,changeAt:Infinity,cover:null})
     a.position.set(-33+4*i,0,650)
     a.rotation.set(0,0,0);a.root.rotation.set(0,0,0);a.root.scale.y=1
     Object.assign(a.human,{posture:null,limp:0,fatigue:0,seatPosition:undefined,seatHeight:undefined})
     G.human.resetMotion(a)
    }
   }
   function tick(n){
    clock+=dt
    for(let i=0;i<2;i++){
     const a=list[i],t=n*dt,turn=(i?1:-1)*1.35*clamp((t-2.7)/1.12,0,1)
     const speed=t<.58?0:t<4.02?1.15:t<5.67?0:t<8.91?2.78:0
     a.rotation.y=turn
     a.vector=[speed*Math.sin(turn),speed*Math.cos(turn)]
     a.takeKnee=t>4.23&&t<5.53
     walk(a,dt);G.afterGuard(a,dt);a.updateMatrixWorld(true)
    }
   }
   function finish(){return list.map(a=>({
    id:a.guardId,identity:a.human.identity,steps:a.human.feet.footfalls,
    head:a.head.matrixWorld.elements[13],travel:a.position.z-650,
    stable:a.legs.every(l=>l.step.grip&&!l.step.swing),speed:a.human.feet.speed
   }))}
   return {tick,reset,finish}
  `,{pair:true})
 }finally{Math.random=original}
}
function sample(rig,index){
 const rng=Math.random
 Math.random=seeded(590305+index)
 try{
  rig.reset()
  const t0=performance.now(),start=process.threadCpuUsage()
  for(let n=0;n<count;n++)rig.tick(n)
  const used=process.threadCpuUsage(start),elapsed=performance.now()-t0
  const actors=rig.finish()
  for(const q of actors){
   assert(Number.isFinite(q.head)&&q.travel>2&&q.steps>=7&&q.stable&&q.speed===0,JSON.stringify(q))
  }
  return {cpuUsPerTick:(used.user+used.system)/count,wallUsPerTick:elapsed*1e3/count,actors}
 }finally{Math.random=rng}
}
function median(data){
 const s=[...data].sort((a,b)=>a-b)
 return .5*(s[(s.length-1)>>1]+s[s.length>>1])
}
async function run(){
 const rigs=[await load(before),await load(second)]
 const pairs=[]
 for(let p=-warm;p<blocks;p++){
  const order=p%2?[1,0]:[0,1],measured=[]
  for(const k of order)measured[k]=sample(rigs[k],p)
  const [a,b]=measured
  assert.deepEqual(a.actors.map(q=>[q.id,q.identity]),b.actors.map(q=>[q.id,q.identity]))
  if(p>=0)pairs.push({first:order[0],reference:a,candidate:b,difference:b.cpuUsPerTick-a.cpuUsPerTick})
 }
 const stats={
  reference:median(pairs.map(r=>r.reference.cpuUsPerTick)),
  candidate:median(pairs.map(r=>r.candidate.cpuUsPerTick)),
  difference:median(pairs.map(r=>r.difference)),
  relative:median(pairs.map(r=>r.difference/r.reference.cpuUsPerTick)),
  referenceWall:median(pairs.map(r=>r.reference.wallUsPerTick)),
  candidateWall:median(pairs.map(r=>r.candidate.wallUsPerTick))
 }
 const result={version:process.version,os:process.platform,arch:process.arch,measuredPairs:blocks,warmupPairs:warm,
  ticksPerBlock:count,simulationHz:60,method:'Alternating order, 2 well guards on level ground. Includes walk, post-pose and matrix updates. No rendering or full patrol decisions. CPU times measured on the calling thread in microseconds per tick for the pair. Relative is a fraction.',
  medians:stats,pairs}
 fs.writeFileSync(report,JSON.stringify(result,null,2)+'\n')
 console.log('2 guards, paired main-thread timing',stats)
}
run().catch(e=>{console.error(e);process.exitCode=1})
