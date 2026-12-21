'use strict'
const assert=require('node:assert/strict')
const A=require('../dist/episode/atlas.js')
const R=require('../dist/episode/rules.js')
const W=require('../dist/episode/director.js')
const B=require('../dist/episode/briefing.js')
const answers=[['⚓'],['✳'],['1','2','3'],['3','4','5'],['3','5'],['♞','❄','⚓']]
const stage={live:true,active:true,battle:true}
function fake(){
 const data=new Map()
 return {setItem(k,v){if(this.offline)throw Error('disconnected during commit');data.set(k,v)},getItem:k=>data.get(k)}
}
assert.equal(A.goals.length,64)
assert.equal(B.optional.length,10)
for(let m of B.optional)assert.ok(A.byId[m.site])
assert.equal(R.TOTAL,7200)
assert.equal(R.MINIMUM,900)
assert.deepEqual(R.difficulties.map(x=>[x.damage,x.health,x.count,x.supply,x.save]),[[.6,.8,.75,1.5,300],[1,1,1,1,420],[1.4,1.2,1.25,.7,600]])
let trials=0,clockSteps=0,wrong=0,reloaded=0
function run(a,b,c){
 let s=R.begin(a,b,c,1001+trials),tick=R.meter(),memory=fake(),store=R.storage(memory),stamp=0
 assert.ok(R.valid(s));assert.deepEqual(s.axes,[a,b,c])
 const io=(flags=stage,dt=.05)=>{clockSteps++;return tick(s,++stamp,dt,flags)}
 const paused=[{cinematic:true},{photo:true},{paused:true},{puzzle:true},{active:false},{live:false},{hidden:true},{failed:true},{tutorial:true},{battle:false}]
 const loads=()=>{
  assert.ok(store.write(s,'checkpoint'))
  let saved=R.copy(s),at=R.active(s)
  s.done.arbitrary=true
  for(let i=0;i<32;i++)io()
  store=R.storage(memory)
  s=store.read().data;tick=R.meter()
  assert.deepEqual(s,saved);assert.equal(R.active(s),at);reloaded++
 }
 for(let lane=0;lane<8;lane++){
  assert.equal(s.lane,lane)
  const at=R.active(s)
  assert.equal(io(stage,25),0)
  for(let mask of paused)assert.equal(io({...stage,...mask}),0)
  assert.equal(R.active(s),at)
  assert.equal(R.advance(s),'locked')
  assert.ok(!R.mark(s,A.lanes[lane][7]))
  for(let [j,q] of A.lanes[lane].entries()){
   assert.equal(R.current(s).id,q.id)
   if(lane===0&&j<3)s.roster[R.squad[j][0]].joined=true
   if(lane===0&&j===7){
    // Both directions of the gate. A player can reach 900 seconds and
    // still be missing the last objective of this sector.
    for(let t=0;t<18000;t++)io()
    assert.equal(R.advance(s),'locked')
    assert.equal(s.elapsed[lane],900)
   }
   assert.ok(R.mark(s,q))
   assert.equal(R.mark(s,q),false)
  }
  if(lane){
   for(let t=0;t<17999;t++)io()
   assert.ok(s.elapsed[lane]<900)
   assert.equal(R.advance(s),'locked')
   assert.equal(tick(s,stamp,.05,stage),0,'duplicate frame')
   loads();io();assert.equal(s.elapsed[lane],900)
  }
  for(let p of R.puzzles.filter(x=>x.after===lane)){
   assert.equal(R.advance(s),'puzzle')
   assert.equal(R.puzzleAction(s,p.id,'skip'),false)
   assert.ok(s.clues[p.id])
   const answer=answers[R.puzzles.indexOf(p)]
   const invalid=answer.length===1?[p.choices.find(x=>x!==answer[0])]:answer.slice().reverse()
   assert.equal(R.hint(s,p),b===0)
   for(let i=0;i<2;i++){
    let res
    for(let key of invalid)res=R.puzzleAction(s,p.id,key)
    assert.equal(res,'retry');wrong++
   }
   assert.equal(R.hint(s,p),b<2)
   if((a+b+c)%3===1){
    assert.equal(R.puzzleAction(s,p.id,'help'),'help')
    loads()
    assert.equal(R.puzzleAction(s,p.id,'skip'),'assisted')
    assert.equal(s.puzzles[p.id].reward,1)
   }else{
    for(let j=0;j<answer.length;j++){
     let r=R.puzzleAction(s,p.id,answer[j])
     if(j!==answer.length-1){assert.equal(r,'partial');loads()}
     else assert.equal(r,'solved')
    }
    assert.equal(s.puzzles[p.id].reward,3)
   }
  }
  assert.equal(R.active(s),900*(lane+1))
  loads()
  assert.equal(R.advance(s),lane===7?'finished':'next')
  assert.ok(R.valid(s))
 }
 assert.equal(s.occupation,10);assert.ok(s.over&&R.allDone(s))
 assert.ok(!io());assert.equal(R.active(s),7200)
 assert.ok(store.write(s));let record=store.read();assert.deepEqual(record.data,s)
 s.elapsed[7]=899.999
 assert.ok(!R.valid(s))
 assert.ok(!store.parse(JSON.stringify({...record,data:s})))
 trials++
}
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)run(a,b,c)
let st=R.begin(),mem=fake(),storage=R.storage(mem)
assert.ok(storage.write(st))
st.walked=10;assert.ok(storage.write(st));st.walked=14;mem.offline=true
assert.ok(!storage.write(st));assert.equal(storage.read().data.walked,14)
assert.equal(R.storage(mem).read().data.walked,10)
mem.offline=false;mem.setItem(R.SLOT+'.1','{written:')
assert.equal(R.storage(mem).read().data.walked,0)
assert.ok(!storage.parse('{"format":"ECHO.01","generation":1,"data":{"__proto__":{}}}'))
let set=new Set()
for(let j=0;j<512;j++){
 let last=st.direct.last.slice(),e=W.select(st)
 assert.ok(!last.includes(e.id));set.add(e.id)
 st.played+=23;W.distant(st)
}
assert.ok(st.news.length&&st.ordersSent>20)
assert.equal(new Set(st.journal.map(o=>o.id)).size,st.journal.length)
assert.equal(R.conclusion([]),null)
let summaries=Array.from({length:15},(_,i)=>({episode:i+1,protected:false,completed:true,combat:7200}))
assert.equal(R.conclusion(summaries),'partial')
for(let x of summaries.slice(0,8))x.protected=true
assert.equal(R.conclusion(summaries),'costly')
summaries.forEach(o=>o.protected=true);summaries[14].liberated=true
assert.equal(R.conclusion(summaries),'complete')
summaries[0].evidence=['snowflake','betrayal','castle','red-dawn']
assert.equal(R.conclusion(summaries),'red-dawn')
console.log('PASS ·',trials,'independent profiles × 8 sectors × 900s •',clockSteps,'logic steps,',wrong,'wrong puzzle attempts,',reloaded,'restore cycles. Storage interruption, duplicate frames, campaign locks & endings ok.')

