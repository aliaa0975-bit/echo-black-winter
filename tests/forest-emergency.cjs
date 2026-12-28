const assert = require('node:assert/strict')
const emergency = require('../dist/dawn/forest-emergency.js')

const q = emergency.initial()
const signals = {noticed:false, reported:false, contact:false, cleared:false, away:false}
const step = (count, cues) => {
 for (let i=0;i<count;i++) emergency.advance(q,.05,{...signals,...cues})
}
step(50,{noticed:true})
assert.equal(q.phase,'suspicious')
step(1)
assert.equal(q.phase,'normal')
step(20,{noticed:true,reported:true,contact:true})
assert.equal(q.phase,'emergency')
step(90,{contact:true})
assert.equal(q.phase,'combat')
const snapshot = JSON.parse(JSON.stringify(q))
assert(emergency.valid(snapshot))
step(40,{cleared:true})
assert.equal(q.phase,'resolution')
assert(!emergency.active(q.phase))
step(85)
assert.equal(q.phase,'post')
step(200,{noticed:true,reported:true,contact:true})
assert.equal(q.phase,'post')
assert(!emergency.valid({phase:'combat',elapsed:Infinity,quiet:1}))

for (const rate of [22050,44100,48000]){
 const samples = new Float32Array(Math.ceil(rate*5.1))
 emergency.siren(samples,rate)
 let peak=0
 for (const x of samples){
  assert(Number.isFinite(x))
  peak=Math.max(peak,Math.abs(x))
 }
 assert(peak>.45&&peak<1)
 assert(Math.abs(samples[0])+Math.abs(samples.at(-1))<.002)
}
