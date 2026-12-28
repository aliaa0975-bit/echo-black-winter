// Byte for byte retention of the project owner's unabridged specification.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const crypto=require('node:crypto')
const text=fs.readFileSync(path.resolve(__dirname,'../PROJECT_REQUIREMENTS.md'),'utf8')
const source=text.split('````python\n')[1]?.split('\n````')[0]
assert.ok(source)
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'974abd182674737c5c0e5940412f50771d025f763357ff4ec6470166f109aa9c')
for(let i=1;i<=27;i++){
 const n=String(i).padStart(2,'0')
 assert.ok(source.includes('\n'+n+'. ')&&source.includes('"'+n+'": '),'missing '+n)
}
for(const name of ['IMPLEMENTATION_PLAN','PROGRESS','THIRD_PARTY_LICENSES'])assert.ok(fs.statSync(path.resolve(__dirname,'../'+name+'.md')).size>180)
console.log('Original specification preserved, 27 sections and tracking documents present')

// The later browser brief is a second, independent source of requirements.
// Neither its whole text nor any section can be replaced by a status table.
const owner=fs.readFileSync(path.resolve(__dirname,'../design/reference/enemy-npc-owner-spec.txt'))
const normalized=s=>s.replace(/\r\n/g,'\n')
const brief=normalized(owner.toString('utf8')).trim()
assert.equal(crypto.createHash('sha256').update(brief).digest('hex'),
 '2f53fedf4ece4ad569570c3da3c55f18436c770aa35e0ee009f2d0a2b7350f08')
assert(normalized(text).includes(brief),'Keep all 26 sections inside PROJECT_REQUIREMENTS.md')
assert(brief.includes('Mandatory Sequential Multi-Agent Development & Handoff'))
assert(brief.includes('develop/echo-realism'))
const steps=brief.split('24. Mandatory Actual Implementation Workflow')[1].split('25. Final Delivery')[0]
assert.deepEqual([...steps.matchAll(/^(\d+)\. /gm)].map(m=>Number(m[1])),Array.from({length:34},(_,i)=>i+1))
console.log('Owner browser brief, 34 ordered steps and sequential workflow retained')

const current=text.split('## تكليف المالك الأحدث · حماية V87 وحالات الركض الـ18\n\n')[1]?.trim()
assert.ok(current,'Latest V87 mandate must be retained in full')
assert.equal(crypto.createHash('sha256').update(current).digest('hex'),
 '15050da58322a78daf3fe65d30037a3ec3b9295e4dc5b6c69586a6190aa37fcc')
const running=current.split('حالات الركض البشرية الإلزامية الـ18')[1].split('شروط تنفيذ حالات الركض')[0]
assert.deepEqual([...running.matchAll(/^(\d+)\. /gm)].map(m=>Number(m[1])),Array.from({length:18},(_,i)=>i+1))
