const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const T=require('../dist/three.js')
const src=fs.readFileSync(path.join(__dirname,'../dist/human/locomotion.js'),'utf8')
const test=Function('T','clamp','clock','const V=T.Vector3;'+src.replace('return {init,walk,suspension,mount}','return {attention}')+';return echoLocomotion()')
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

