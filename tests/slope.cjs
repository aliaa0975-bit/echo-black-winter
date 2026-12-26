const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const T=require('../dist/three.js'),V=T.Vector3
const data=fs.readFileSync(path.join(__dirname,'../dist/human/gear.bin'))
const table=JSON.parse(data.subarray(4,4+data.readUInt32LE()))
const file=fs.readFileSync(path.join(__dirname,'../dist/human/feet.js'),'utf8')
const factory=Function('T','V','clamp','clock','c',file.replace('return {reset,velocity,tick,fit}','return {align,fit}')+';return echoContacts')(T,V,T.MathUtils.clamp,0,{position:new V()})
let worst=Infinity,count=0
for(const boot of ['fieldboot','boot'])for(const slope of [-.32,-.16,0,.16,.32])for(const yaw of [0,.7,2.8])for(const scale of [.94,1.06]){
 const G={floor:p=>slope*p.z+.06*p.x},ik=factory(G,{})
 const obj=()=>new T.Object3D(),a=obj()
 a.rotation.y=yaw;a.scale.set(scale,1,scale)
 a.root=obj();a.root.position.y=.84
 a.footShade=[obj(),obj()]
 const soles=[-1,1].map(j=>table[boot].map(([x,y,z])=>[j*(.105+x*1e-5),.128+y*1e-5,.01+z*1e-5]))
 const f={bodyY:.84,knee:0,seat:0,move:1}
 a.human={feet:f,soles,motion:{cycle:new Float32Array(40)}}
 a.legs=[-1,1].map((j,i)=>{
  const hip=obj(),knee=obj(),boot=obj()
  hip.position.x=j*.105
  const step={j,x:j*.11,z:i?0:-.58,yaw,grip:!!i,swing:!i,tilt:0,phase:i?1:.38,rise:i?0:.012,rollBy:0,ankle:new V(),Q:new T.Quaternion()}
  ik.align(a,f,step,i)
  return {j,hip,knee,boot,step}
 })
 const anchor=a.legs[1].step.ankle.clone()
 ik.fit(a,1/30)
 assert(anchor.equals(a.legs[1].step.ankle))
 const q=a.legs[0].step
 for(const [x,y,z] of soles[0]){
  const point=new V(x+.105,y-.128,z-.01).applyQuaternion(q.Q).add(q.ankle).multiply(a.scale).applyQuaternion(a.quaternion)
  worst=Math.min(worst,point.y-G.floor(point));count++
 }
}
console.log({count,minGapMm:worst*1000})
assert(worst>=0)
