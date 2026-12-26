// Validate the exact character bytes fetched by the forest. Keep this test
// independent of the developer's CMU archive and the private V87 handoff.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const source=name=>fs.readFileSync(path.join(__dirname,'../dist',name))
const manifest=JSON.parse(source('forest-offline-manifest.json'))
const main=source('index.html').toString()
assert.equal(manifest.version,'V88')
assert.equal(new Set(manifest.entries.map(x=>x.path)).size,manifest.entries.length)
const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
const runtime=source('human/people.js').toString()
assert.deepEqual(source('offline-raw/index.html.txt'),source('index.html'))
assert.deepEqual(source('offline-raw/forest-offline.html.txt'),source('forest-offline.html'))
for(const entry of manifest.entries){
 const filename=entry.path
 if(!filename.startsWith('human/')&&!['dawn/campaign.js','dawn/mission.js','dawn/touch-layout.js','dawn/patrol.js','game.js','index.html','dawn/props.js','dawn/forest.js','dawn/main.js','dawn/grove.js','dawn/performers.js'].includes(filename))continue
 const b=source(filename)
 assert.equal(hash(b),entry.sha256,filename+' is out of date in the offline manifest')
 assert.equal(entry.bytes,b.length)
 assert.equal(entry.desktop,false,filename+' missing on phones')
 if(filename.endsWith('.js'))assert(main.includes('src="'+filename+'?v=88"'),filename+' not activated in the game')
 if(filename.match(/\.(bin|jpg)$/)){
   const pin='"'+path.basename(filename)+'":['+b.length+',"'+hash(b)+'"]'
   assert(runtime.includes(pin),'Character release mismatch '+filename)
 }
}
function bank(id){
 const data=source('human/'+id+'.bin')
 const len=data.readUInt32LE(0)
 assert(len>4&&len%4===0&&len<65536)
 const table=JSON.parse(data.subarray(4,4+len))
 assert.equal(table.schema,1)
 return {table,bytes:data.subarray(4+len)}
}
const {table,bytes}=bank('motion')
const sources=require('../tools/npc/cmu-sources.json')
const recordings=new Set(),positions=new Set()
assert.equal(table.fields.length,40)
for(const [key,clip] of Object.entries(table.clips)){
 assert.match(sources[clip.source],/^[0-9a-f]{64}$/,key+' provenance')
 assert(clip.duration>0&&clip.count>2&&clip.offset>=0,key)
 const end=clip.offset+clip.count*table.fields.length
 assert(end*2<=bytes.length,key)
 assert(!positions.has(clip.offset),key+' duplicates another clip')
 const frame=i=>bytes.subarray((clip.offset+i*40)*2,(clip.offset+i*40+40)*2)
 assert(!frame(0).equals(frame(clip.count>>1)),key+' stationary sample')
 positions.add(clip.offset)
 recordings.add(clip.source)
}
assert.equal(positions.size,37)
assert.equal(recordings.size,34)
const head=bank('head')
assert.deepEqual(head.table.expression,['blink','talk','alert','surprise','fatigue'])
assert.equal(head.table.ao+65536,head.bytes.length)
assert.equal(head.table.levels.length,3)
const kit=bank('gear')
for(const boot of ['boot','fieldboot'])assert(kit.table[boot])
const body=bank('body')
assert.equal(body.table.bodies.length,2)
for(const garment of body.table.bodies){
 assert(garment.count>=2000&&garment.indices>0)
 assert(garment.ao+garment.count<=body.bytes.length)
 assert.equal(garment.sleeve.length,2)
}
console.log('Verified forest banks, on-device texture pins and',positions.size,'distinct cuts from',recordings.size,'CMU recordings')
