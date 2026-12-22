const assert=require('node:assert/strict')
const D=require('../dist/dawn/tactics.js')
const point=(x,z,y=0)=>({x,y,z})
const wall=(x,z,w,h,d)=>({position:point(x,z,h/2),scale:point(w,d,h)})
const ear=point(0,0)
const source={...point(0,8),radius:13,kind:'step',at:5}
const report=D.hear(ear,source,false,3)
assert(report&&report.at>5&&report.z!==source.z)
assert.equal(D.hear(ear,source,true,3),null)
assert.equal(D.hear(ear,{...source,y:40},false,3),null)
source.z=100
assert(report.z<13)
assert.equal(D.visibleRange(-.5,false,false,0),0)
assert(D.visibleRange(.5,false,true,0)<D.visibleRange(.5,false,false,1))
assert(D.notice(23,.4,true,0,false,false)>D.notice(23,.8,false,0,true,true))
const tall=wall(0,3,2,2,.6),low=wall(0,3,2,1,.6),end=point(0,18,1.62)
const request={from:ear,contact:end,side:1}
const choose=(obstacles,valid=()=>true,occupied=()=>false)=>D.selectCover(request,obstacles,valid,occupied)
assert.equal(choose([tall],()=>false),null)
assert.equal(choose([low],undefined,()=>true),null)
assert.equal(choose([wall(0,3,5,.38,.3)]),null)
assert.equal(choose([wall(0,3,10,4,.3)]),null)
for(const item of [low,tall]){
 const pos=choose([item])
 assert(pos&&pos.z<item.position.z)
 assert(D.segmentShielded(pos,end,item))
 assert(!D.segmentShielded({...pos.peek,y:1.55},end,item))
 assert.equal(pos.high,item===tall)
}
const side=wall(3,0,.6,2,2),right=point(17,0,1.62)
const lateral=D.selectCover({...request,contact:right},[side],()=>true,()=>false)
assert(lateral&&lateral.x<side.position.x&&Math.abs(lateral.peek.z)>1)
assert(D.segmentShielded(lateral,right,side))
assert(!D.segmentShielded(lateral.peek,right,side))
const origin=point(0,0,1.4)
for(const [x,z,y,safe] of [[0,9,0,false],[.44,5,0,false],[1,9,0,true],[0,9,-3,true],[0,21,0,true],[0,-1,0,true]]){
 assert.equal(D.openLane(origin,end,[{position:point(x,z,y)}]),safe)
}
console.log('Patrol vision, acoustic memory, cover on both axes, sightlines and friendly lanes OK')
