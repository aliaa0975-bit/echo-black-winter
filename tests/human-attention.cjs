const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const T=require('../dist/three.js')
const src=fs.readFileSync(path.join(__dirname,'../dist/human/locomotion.js'),'utf8')
const test=Function('T','clamp','clock','const V=T.Vector3;'+src.replace('return {init,walk,suspension,mount,hear}','return {attention,hear}')+';return echoLocomotion()')
const h={fatigue:.6,cueAt:4,cueX:3,cueZ:0,surprise:.84}
const a={position:new T.Vector3(),rotation:{y:0},ready:0,lookLead:0}
const tick=t=>test(T,T.MathUtils.clamp,t).attention(a,h,1/30)
tick(3.9)
assert.equal(h.orient,0)
for(let i=0;i<8;i++)tick(4+i/30)
assert(h.orient>.3&&h.orient<=.57&&h.startleWeight>.3)
a.visibleTarget=true
for(let i=0;i<24;i++)tick(4.3+i/30)
assert(h.orient<.001&&h.startleWeight<.001)
a.visibleTarget=false
tick(7)
assert(h.orient<.001)


// A response follows a snapshot, even if the caller reuses the message.
for(const hz of [20,30,60,120]){
 const h={latency:.098,fatigue:.3}
 const b={human:h,position:new T.Vector3(),rotation:{y:0},hp:1,ready:0}
 const q={kind:'step',x:2,z:1}
 const api=t=>test(T,T.MathUtils.clamp,t)
 api(0).hear(b,q)
 q.x=-3
 api(.03).hear(b,q)
 assert.equal(h.cueX,2)
 api(.04).hear(b,{...q,kind:'shot'})
 assert.equal(h.cueX,-3)
 assert.equal(h.cueAt,.04)
 for(let i=0;i<hz/3;i++){
  api(.04+i/hz).attention(b,h,1/hz)
  if(!i)assert(h.eyeCue<0&&h.orient===0&&h.cueShoulder===0)
  assert(h.eyeCue>=-.27&&h.orient>=-.57&&h.cueShoulder>=-.15)
 }
 assert(h.orient<-.4&&h.cueShoulder<-.09)
 b.visibleTarget=true
 api(.4).attention(b,h,1/hz)
 b.visibleTarget=false
 for(let i=0;i<hz;i++)api(.41+i/hz).attention(b,h,1/hz)
 assert(Math.abs(h.orient)+Math.abs(h.eyeCue)+Math.abs(h.cueShoulder)<.0001)
}
