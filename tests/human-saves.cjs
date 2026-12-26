// Verify separation even on the same browser origin and when replacing a run.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const script=fs.readFileSync(__dirname+'/../dist/dawn/campaign.js','utf8')
const key='echo.forest.1.a',prefs='echo.dawn.settings.v2',layout='echo.forest.touch.v1',camera='echo.dawn.camera'
const original=new Map([[key,'stable checkpoint'],[prefs,'stable settings'],[layout,'stable touch'],[camera,'normal']])
const db=new Map(original)
const localStorage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
function on(route){
 const location=new URL('https://echo.test'+route)
 return vm.runInNewContext(script+'\nEchoCampaign.storage',{location,URLSearchParams,localStorage})
}
const stable=on('/?forest=1&v=87'),review=on('/forest/?forest=1&v=88')
assert.equal(review.getItem(key),null)
for(const [k,v] of original){
 assert.equal(stable.getItem(k),v)
 if(k!==key)assert.equal(review.getItem(k),v)
 review.setItem(k,'test '+v)
 assert.equal(on('/forest/?forest=1').getItem(k),'test '+v)
 assert.equal(on('/forest/index.html?forest=1').getItem(k),'test '+v)
 assert.equal(on('/?episode=1').getItem(k),v)
 assert.equal(on('/forest/?episode=1').getItem(k),v)
 review.removeItem(k)
 assert.equal(stable.getItem(k),v)
}
assert.deepEqual(db,original)
console.log('Stable checkpoints, camera, controls and settings survived replacement and removal')
