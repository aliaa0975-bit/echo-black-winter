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
