// Exercise branching, timing, reinforcements, continuity and saved data
// independently of the renderer. Browser coverage is in tools/dawn-smoke.py.
const assert=require('node:assert/strict')
const R=require('../dist/dawn/route.js')
const order=(arr)=>arr.length?arr.flatMap(k=>order(arr.filter(v=>v!==k)).map(a=>[k,...a])):[[]]
assert.equal(R.all.length,54)
assert.equal(R.calls.length,12)
assert.equal(new Set([...R.all,...R.calls].map(q=>q.id)).size,R.all.length+R.calls.length)
assert.equal(R.minimum,5400)
const next=d=>R.active(d).map(q=>q.id)
function complete(d,id){
 assert(next(d).includes(id),id+' expected among '+next(d))
 d.done[id]=true
 assert(R.valid(JSON.parse(JSON.stringify(d))))
}
for(const sequence of order(R.branches)){
 const d=R.fresh()
 assert.deepEqual(next(d),['mouth'])
 complete(d,'mouth');complete(d,'track')
 assert.deepEqual(next(d),['axle','well','timber'])
 for(const k of sequence){
  for(const q of R.chains[k].points)complete(d,q.id)
 }
 assert.deepEqual(next(d),['road'])
 const quiet=R.opposition(d)
 for(const id of ['quarry','mine','bread','dam','case','scout','switch'])d.alarms[id]=true
 const noisy=R.opposition(d)
 assert(noisy.delay<quiet.delay&&noisy.count>quiet.count&&noisy.waves>quiet.waves)
 d.opened={shaft:true,drain:true,lift:true}
 const prepared=R.opposition(d)
 assert(prepared.delay>noisy.delay&&prepared.count<noisy.count&&prepared.waves<noisy.waves)
 for(const q of R.chains.bridge.points)complete(d,q.id)
 for(const q of R.chains.town.points.slice(0,-2))complete(d,q.id)
 d.activeTime=R.minimum-.1
 for(let i=0;i<R.calls.length*2;i++){
  assert.deepEqual(next(d),[R.calls[i%R.calls.length].id])
  d.support++
 }
 d.support=1;d.follower='aid0';d.activeTime=R.minimum
 assert.deepEqual(next(d),['aid1'])
 d.follower=null;d.support=5;d.battle={id:'aid5',count:3,delay:3,wave:2,waves:3,deployed:true}
 assert.deepEqual(next(d),['aid5'])
 d.battle=null
 complete(d,'evac');complete(d,'letter')
 assert.deepEqual(next(d),[])
}
const field=R.fresh()
for(const id of ['mouth','track','axle','well','timber','house','quarry','dam'])complete(field,id)
assert.deepEqual(next(field),['chain','bread','motor'])
for(const edit of [{hp:0},{x:900},{activeTime:NaN},{support:-1},{done:{unknown:true}},
 {loadout:{}},{battle:{id:'gateA'}},{follower:'case'},{combat:1}])assert.equal(R.valid({...field,...edit}),false)
console.log('Dawn: all forest orders, interleaving, alerts, convoy readiness and malformed saves passed')
