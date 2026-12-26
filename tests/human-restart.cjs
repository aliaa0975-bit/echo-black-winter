const assert=require('node:assert/strict')
const path=require('node:path')
const probe=require('./guard-driver.js')
const script=require('node:fs').readFileSync(path.join(__dirname,'../tools/npc/transition.js'),'utf8')
// Previously reproducible on 9710886. Includes a late handoff when the
// settling shoe is almost down, moving across the body, and a sharp turn.
const paths=[]
for(const hz of [20,30,60,120]){
 for(const [pose,hold,direction,speed] of [
  ['kneel',.25,2.32,3.28],['sit',.36,-2.5,3.28],['crawl',.25,-2.5,3.28],
  ['kneel',.47,1.1,3.28],['kneel',.57,-2.5,3.28],['crawl',.36,0,3.28],
  ['sit',.86,-2.5,3.28],['crawl',1.31,-1.3,3.28],['kneel',.31,.13,1.15]
 ])paths.push({hz,pose,hold,direction,speed})
}
;(async()=>{
 const ids=['well-0','well-1']
 for(const id of ids){
  const rows=await probe('return ('+script+')(args)',{id,paths})
  assert.equal(rows.length,paths.length)
  for(const r of rows){
   const key=[r.id,r.hz,r.pose,r.hold,r.direction].join('/')
   assert(r.moving>=2,key+' no loaded stride')
   assert(!r.clamp&&r.peak<=.773,key+' exceeds anatomical length')
   assert(r.slip<.5,key+' support drift mm '+r.slip)
   assert(r.gap<.5,key+' misses target ankle height mm '+r.gap)
   assert(r.headDrop*r.hz<4500,key+' head travel mm/s '+r.headDrop*r.hz)
  }
 }
 console.log(ids.length*paths.length,'low-to-stride transfers tested with the loaded foot and moving head')
})().catch(e=>{console.error(e);process.exitCode=1})
