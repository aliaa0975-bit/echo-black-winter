const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const T = require('../dist/three.js')
const dist = path.join(__dirname, '../dist')
const bytes = fs.readFileSync(path.join(dist, 'human/motion.bin'))
const headerLength = bytes.readUInt32LE()
const dataStart = 4 + headerLength
const table = JSON.parse(bytes.toString('utf8', 4, dataStart))
const read = (Type, offset, length) => new Type(bytes.buffer, bytes.byteOffset + dataStart + offset, length)
const createPerformance = new Function('T', 'clamp',
 fs.readFileSync(path.join(dist, 'human/motion.js'), 'utf8') + ';return echoPerformance')(T, T.MathUtils.clamp)
const performance = createPerformance({table, read, length: bytes.length - dataStart})

const makeGuard = pilotGait => {
 const human = {seed: .31, variant: 0, load: .4, caution: .4, limp: 0, pilotGait,
  feet: {phase: 0, speed: 1.35, side: 0, forward: 1, move: 1}}
 performance.init(human)
 return human
}
const actor = {scale: {y: 1}, alert: false}
const backwardRun = table.clips.backRun
assert.equal(backwardRun.source, 'Male2_C7_RunBackwards')
assert.deepEqual(backwardRun.frames,[35,45,56])
assert(backwardRun.loop && backwardRun.metres/backwardRun.duration>2.5)
for(const hz of [20,30,60,120]){
 const dt=1/hz
 for(const pilot of [false,true]){
  const guard=makeGuard(pilot)
  for(let i=0;i<2*hz;i++){
   const speed=i<hz/2?1.35:i<1.5*hz?2.9:1.35
   play(guard,speed,-1,i/(hz*backwardRun.duration),dt)
   const selected=guard.motion.b==='backRun' && guard.motion.mix>.52
   assert.equal(selected,pilot && speed>2.54)
   assert.equal(guard.motion.direction,-1)
   assert(guard.motion.cycle.every(Number.isFinite),'Backward pose must remain finite')
  }
 }
}
function play(human, speed, forward, phase, dt) {
 Object.assign(human.feet, {speed, forward, phase})
 performance.choose(human, actor)
 return performance.play(human, actor, dt)
}
function displacement(before, after) {
 return Math.max(...[1, 16, 17, 18, 28, 29, 30].map(i => Math.abs(before[i] - after[i])))
}

let oldPeak = 0, newPeak = 0
for (const hz of [20, 30, 60, 120]) {
 for (let phaseIndex = 0; phaseIndex < 24; phaseIndex++) {
  const dt = 1 / hz, phase = phaseIndex / 24
  for (const pilotGait of [false, true]) {
   const human = makeGuard(pilotGait)
   play(human, 1.35, 1, phase, dt)
   for (let i = 0; i < 2; i++) play(human, 3.12, 1, phase, dt)
   const before = play(human, 3.12, 1, phase, 0).cycle.slice()
   // Hold phase for this sample to isolate the jump from normal playback.
   const after = play(human, 1.35, -1, phase, 0).cycle
   const gap = displacement(before, after)
   if (pilotGait) newPeak = Math.max(newPeak, gap)
   else oldPeak = Math.max(oldPeak, gap)
   for (let i = 0; i < hz; i++) play(human, 1.35, -1, phase, dt)
   assert.equal(human.motion.cross, 1)
   const expected = performance.sample('back', phase, new Float32Array(table.fields.length))
   assert(displacement(expected, human.motion.cycle) < .00001, 'Recorded pose takes over after the blend')
  }
 }
}
console.log(JSON.stringify({oldPeakMm: oldPeak * 1000, pilotPeakMm: newPeak * 1000}))
assert(oldPeak > .10, 'control reproduces the interrupted blend jump')
assert(newPeak < .00001, 'interrupting a blend starts from the displayed pose')

function reactionJump(pilotGait) {
 const human = makeGuard(pilotGait)
 performance.event(human, 'bank', 1, 1, .8)
 play(human, 2.1, 1, .5, human.motion.action.duration * .4)
 const motion = human.motion
 const previous = motion.overlay.map(value => value * motion.strength)
 assert(performance.event(human, 'stumble', 6, 1, .8))
 play(human, 2.1, 1, .5, 0)
 assert.equal(motion.action.key, 'stumble', 'higher-priority action starts immediately')
 const current = motion.overlay.map(value => value * motion.strength)
 const jump = Math.max(...previous.map((value, i) => Math.abs(value - current[i])))
 for (let i = 0; i < 150; i++) play(human, 2.1, 1, .5, 1/60)
 assert.equal(motion.action, null)
 assert.equal(motion.strength, 0)
 return jump
}

const priorReactionJump = reactionJump(false)
const pilotReactionJump = reactionJump(true)
console.log(JSON.stringify({priorReactionJump, pilotReactionJump}))
assert(priorReactionJump > .08, 'control reproduces the reaction interruption')
assert(pilotReactionJump < .00001, 'reaction interruption preserves the effective additive pose')

// A foot airborne during a direction change must continue its recorded
// trajectory. The opposite take becomes available on the next lift-off.
{
 const guard=makeGuard(true),step={},m=guard.motion
 guard.feet.side=.97
 play(guard,3.12,.18,.19,1/60)
 assert(performance.lockSwing(m,0,step)>0)
 assert.equal(step.b,'sideRunLeft')
 const before=new Float32Array(5),after=new Float32Array(5)
 performance.lockedSwing(m,step,0,.51,before)
 const body=m.cycle.slice()
 guard.feet.side=-.97
 play(guard,3.12,.18,.19,0)
 assert.equal(m.b,'sideRunRight')
 assert(displacement(body,m.cycle)<.00001,'opposite side blend must start without a pose jump')
 performance.lockedSwing(m,step,0,.51,after)
 assert.deepEqual(after,before)
 assert(Math.hypot(after[2],after[3])>.01&&after[4]>0,'recording guides lateral path and knee flex')
 performance.lockSwing(m,0,step)
 assert.equal(step.b,'sideRunRight')
 performance.lockedSwing(m,step,0,.51,after)
 assert.notDeepEqual(after,before)
 for (const phase of [0,1]) {
  performance.lockedSwing(m,step,0,phase,after)
  assert(after.slice(0,4).every(v=>Math.abs(v)<.00001))
 }
}

// Captured turns may bend the upper body. They must never displace an
// anchor or inject a world-space rotation into the existing controller.
const turnChannels = new Set(['lean','spine','shoulderRoll','chin','look','ear'])
for (const [key, source] of [
 ['runTurnLeft','Male2_C11_RunTurnLeft90'],
 ['runTurnRight','Male2_C14_RunTurnRight90']
]) {
 const clip = table.clips[key]
 assert.equal(clip.source, source)
 assert.equal(clip.loop, false)
 const sample = new Float32Array(table.fields.length)
 let bend = 0
 for (let i = 0; i <= 30; i++) {
  performance.sample(key, i / 30, sample)
  sample.forEach((value, index) => {
   if (turnChannels.has(table.fields[index])) bend = Math.max(bend, Math.abs(value))
   else assert.equal(value, 0)
  })
 }
 assert(bend > .10, 'Recorded turn has a measurable upper-body pose')
}

// Each movement context must pick its own measured source through the
// runtime selector. Diagonals keep the forward/backward and side sources.
for(const [label,speed,forward,side,knee,limp,limpSide,fatigue,expected] of [
 ['forward',3.12,1,0,0,0,0,0,['runAccad']],
 ['sprint',4.28,1,0,0,0,0,0,['sprintAccad','runLoaded']],
 ['lateral left',2.42,.09,1,0,0,0,0,['sideRunLeft']],
 ['lateral right',2.42,.09,-1,0,0,0,0,['sideRunRight']],
 ['diagonal forward',2.85,.88,.47,0,0,0,0,['runAccad','sideRunLeft']],
 ['diagonal back',2.85,-.88,-.47,0,0,0,0,['backRun','sideRunRight']],
 ['crouched',1.75,1,0,.8,0,0,0,['crouchedRun']],
 ['limping left',2.45,1,0,0,.85,1,0,['limpRunLeft']],
 ['limping right',2.45,1,0,0,.85,-1,0,['limpRunRight']],
 ['tired posture',2.6,1,0,0,0,0,.9,['bentRun']]
]){
 const guard=makeGuard(true)
 Object.assign(guard,{limp,limpSide,fatigue})
 Object.assign(guard.feet,{speed,forward,side,knee})
 const chosen=performance.choose(guard,actor)
 for(const clip of expected)assert(chosen.a===clip||chosen.b===clip,label+' selects '+clip)
 assert(guard.pilotGait&&chosen.metres>0&&chosen.duration>0)
}
for(const name of ['runFromIdle','runToIdle','runToWalk','walkToRun','runToCrouch','crouchToRun','backFromIdle','backToIdle']){
 assert(table.clips[name].source.startsWith('Male2_')&&!table.clips[name].loop)
 const sample=performance.sample(name,.48,new Float32Array(table.fields.length))
 assert(sample.slice(16).every(v=>v===0),'transition cannot move a foot anchor')
}
for(const [variant,speed,forward,expected] of [
 [0,2.08,1,'jogLoaded'],[3,2.08,1,'jogNeutral'],
 [3,3.6,1,'runOpen'],[3,2.85,-1,'backRunOpen']
]){
 const guard=makeGuard(true)
 guard.variant=variant
 Object.assign(guard.feet,{speed,forward})
 const motion=performance.choose(guard,actor)
 assert(motion.a===expected||motion.b===expected,expected+' is selected by a guard profile')
}

// A foot must use its own captured swing, even when the upper body changes
// clip timing independently. Both ends meet the planted boot without a jump.
for (const name of ['jog','runAccad','rush','backRun','sideRunLeft','sideRunRight','runOpen','backRunOpen','runLoaded','sprintAccad','jogNeutral','jogLoaded',
 'crouchedRun','limpRunLeft','limpRunRight','bentRun']) {
 const guard=makeGuard(true)
 const m=guard.motion
 Object.assign(m,{a:name,b:null})
 const output=new Float32Array(2)
 for(let leg=0;leg<2;leg++){
  let peak=0
  for(let i=0;i<=20;i++){
   performance.swingPose(m,leg,i/20,output)
   assert(output.every(Number.isFinite))
   if(i===0||i===20)assert(Math.abs(output[0])+Math.abs(output[1])<.00001,name+' joins the contact pose')
   peak=Math.max(peak,output[0])
  }
  assert(peak>.01,name+' supplies a measured swing for leg '+leg)
 }
}

// Interrupt a live blend after the torso has gained some angular velocity.
// At the boundary the new curve should keep moving at almost the same speed.
{
 const dt=1/600
 const guard=makeGuard(true)
 let phase=.15
 const playStep=(speed,forward)=>play(guard,speed,forward,phase+=dt*1.25,dt)
 for(let i=0;i<16;i++)playStep(1.2,1)
 for(let i=0;i<60;i++)playStep(3.2,1)
 const before=guard.motion.cycle.slice()
 const velocity=guard.motion.torso.speed.slice()
 const after=playStep(1.2,-1)
 assert(after.interrupted)
 const measured=[];
 for(let i=2;i<=10;i++)measured.push(Math.abs((after.cycle[i]-before[i])/dt-velocity[i]))
 const error=Math.max(...measured)
 assert(Math.max(...velocity.slice(2,11).map(Math.abs))>.2)
 assert(error<.35,'interrupted torso must keep its outgoing velocity')
 for(let i=0;i<120;i++)playStep(1.2,-1)
 const expected=performance.sample('back',phase,new Float32Array(table.fields.length))
 assert(displacement(expected,guard.motion.cycle)<.00001)
 console.log(JSON.stringify({interruptedTorsoVelocityErrorRadPerSecond:error}))

 // An explicit stop is responsible for its own recovery, including when
 // navigation changes clips several times before speed reaches zero.
 playStep(3.2,1)
 for(let i=0;i<20;i++)playStep(3.2,1)
 assert(performance.event(guard,'runToIdle',3))
 const stopping=playStep(1.2,-1)
 assert(stopping.interrupted)
 assert.equal(stopping.torso.carry,false)
 assert.equal(stopping.action.key,'runToIdle')
}

// A local search can change the incoming torso sample, never the leg clock.
// Compare the same transition with the search disabled via the moving gate.
{
 let queries=0,changed=0
 for(const hz of [20,30,60,120]){
  const dt=1/hz
  for(let frame=0;frame<48;frame++){
   const a=makeGuard(true),b=makeGuard(true)
   a.feet.moving=true
   b.feet.moving=false
   let t=frame/48
   for(let i=0;i<6;i++){
    for(const h of [a,b])play(h,3.1,1,t,dt)
    t+=1.6*dt
   }
   a.feet.side=b.feet.side=frame%2?1:-1
   for(let i=0;i<=Math.ceil(.2*hz);i++){
    const m=play(a,3.3,0,t,dt)
    const plain=play(b,3.3,0,t,dt)
    assert.equal(a.feet.phase,t)
    assert.deepEqual(m.cycle.slice(13),plain.cycle.slice(13))
    const u=m.torso
    assert.equal(u.searches,1)
    assert(u.cost<=u.base&&Math.abs(u.entry)<=3/48)
    if(!i){
     queries++
     if(u.entry)changed++
     const pose=z=>{
      const p=performance.sample(m.a,z,new Float32Array(40))
      const q=performance.sample(m.b,z,new Float32Array(40))
      return [23,35].map(k=>p[k]+(q[k]-p[k])*m.mix>.5)
     }
     assert.deepEqual(pose(t-1.6*dt),pose(t-1.6*dt+u.entry))
    }
    if(m.cross===1)assert.deepEqual(m.cycle,plain.cycle)
    t+=1.6*dt
   }
  }
 }
 assert(changed>0&&changed<queries)
 console.log(JSON.stringify({queries,changed}))
}
