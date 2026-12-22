const assert=require('node:assert/strict')
const C=require('../dist/dawn/campaign.js'),W=require('../dist/dawn/climate.js')
const H=require('../dist/dawn/terrain.js'),route=require('../dist/dawn/route.js')
const slots=new Map()
const db={getItem:k=>slots.get(k),setItem:(k,v)=>slots.set(k,v)}
const chapters=[1,2,3].map(id=>({id,route}))
const demo=C.season(db,chapters,2)
assert.equal(demo.current,1)
assert.equal(demo.available(2),false)
assert.equal(demo.finish(route.fresh()),false)
assert(demo.earn('tracks'))
assert(!demo.earn('tracks'))
const victory=route.fresh()
victory.activeTime=5402
for(const q of route.all)victory.done[q.id]=true
assert(demo.finish(victory));assert(demo.available(2))
const reopened=C.season(db,chapters,2);assert.equal(reopened.current,2)
assert(reopened.medals.tracks)
assert(!reopened.available(3));assert(!reopened.available('1'))
slots.clear()
db.setItem(C.chapterKey(1)+'a',JSON.stringify(victory))
assert(C.season(db,chapters,2).available(2),'Legacy campaign completion')
db.setItem(C.prefsKey,JSON.stringify({preset:10,volume:5,weather:-2,fov:2,look:'bad',lefty:true}))
const prefs=C.options(db,{},true)
assert.equal(prefs.preset,4);assert.equal(prefs.weather,0);assert.equal(prefs.volume,1)
assert.equal(prefs.look,1);assert.equal(prefs.fov,49)
for(let i=0;i<5;i++){
 C.setLevel(i,prefs)
 for(let key of C.levels)assert.equal(prefs[key],i)
}
const island={id:1,climate:'front',start:4.28}
let light=0,rain=0,dry=1,flashes=0
for(let t=0;t<2200;t+=.1){
 const w=W.sample(island,t)
 if(w.flash>0)flashes++
 light+=w.day
 dry=Math.min(dry,w.rain);rain=Math.max(rain,w.rain)
 assert(w.hour>=0&&w.hour<24&&w.visibility>.42&&w.visibility<=1)
}
assert(flashes>0&&light>7600&&light<14200)
assert(rain>.94&&dry<.09)
assert.deepEqual(W.sample(island,2100),W.sample(island,2100))
const terrain=H.make(H.island,route.all)
for(const q of route.all)assert.equal(terrain.height(q.x,q.z),0)
let min=0,max=0
for(let i=0;i<22000;i++){
 const x=H.hash(i,75,32)*1300-650,z=H.hash(i,22,38)*1710-820
 const h=terrain.height(x,z)
 assert(Number.isFinite(h))
 assert(Math.abs(terrain.height(x+.26,z)-h)<.54,'Climbable slope')
 assert(Math.abs(terrain.height(x,z+.26)-h)<.54)
 min=Math.min(h,min);max=Math.max(h,max)
}
assert(max-min>8)
console.log('Campaign migration, independent options, weather, light, collision terrain OK')
