/* Offline forest pack; explicit preparation only. Each original file must
   pass size and SHA-256 checks before a version is marked available. */
'use strict'
const VERSION='V88',PREFIX='echo-forest-offline-',CACHE=PREFIX+VERSION
const MARK='__forest_ready__',MANIFEST='forest-offline-manifest.json'
const scope=new URL(self.registration.scope)
const address=p=>new URL(p,scope).href
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
const mime=p=>p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'text/javascript; charset=utf-8':p.endsWith('.css')?'text/css; charset=utf-8':p.endsWith('.json')||p.endsWith('.webmanifest')?'application/json':p.endsWith('.webp')?'image/webp':p.endsWith('.png')?'image/png':p.endsWith('.jpg')||p.endsWith('.jpeg')?'image/jpeg':p.endsWith('.woff2')?'font/woff2':p.endsWith('.mp3')?'audio/mpeg':p.endsWith('.wav')?'audio/wav':p.endsWith('.svg')?'image/svg+xml':'application/octet-stream'
function allowed(p){return typeof p==='string'&&p.length<200&&!p.includes('..')&&!p.includes('\\')&&!p.startsWith('/')&&!p.includes('?')&&!p.includes('#')}
async function validBytes(response,entry){
 if(!response?.ok)return null
 const bytes=await response.arrayBuffer()
 if(bytes.byteLength!==entry.bytes||hex(await crypto.subtle.digest('SHA-256',bytes))!==entry.sha256)return null
 return bytes
}
async function marker(cache){const r=await cache.match(address(MARK));if(!r)return null;try{return await r.json()}catch{return null}}
function entriesFor(m,mode){return m.entries.filter(e=>mode==='full'||!e.desktop)}
let pending=null
async function prepare(mode,port){
 if(pending)throw Error('تجهيز جارٍ')
 if(!['mobile','full'].includes(mode))throw Error('نوع الحزمة غير صالح')
 pending=(async()=>{
  const res=await fetch(address(MANIFEST),{cache:'no-store'})
  if(!res.ok)throw Error('تعذّر تحميل قائمة الملفات')
  const m=await res.json()
  if(m.version!==VERSION||!Array.isArray(m.entries)||m.entries.length<5||m.entries.some(e=>!allowed(e.path)||!allowed(e.download)||!Number.isSafeInteger(e.bytes)||e.bytes<0||!/^[0-9a-f]{64}$/.test(e.sha256)))throw Error('قائمة ملفات غير صالحة')
  const cache=await caches.open(CACHE),previous=await marker(cache)
  if(previous?.mode==='full')mode='full'
  const chosen=entriesFor(m,mode),totalBytes=chosen.reduce((n,e)=>n+e.bytes,0);let done=0,bytes=0
  const upgrading=previous?.version===VERSION&&previous.mode==='mobile'&&mode==='full'
  if(!upgrading)await cache.delete(address(MARK))
  if(mode==='mobile')for(const e of m.entries)if(e.desktop)await cache.delete(address(e.path))
  for(const entry of chosen){
   const url=address(entry.path);let data=await validBytes(await cache.match(url),entry)
   if(!data){
    const response=await fetch(address(entry.download),{cache:'no-store'})
    data=await validBytes(response,entry)
    if(!data)throw Error('تعذّر التحقق من '+entry.path)
    await cache.put(url,new Response(data,{headers:{'content-type':mime(entry.path)}}))
   }
   done++;bytes+=entry.bytes;port.postMessage({type:'progress',done,total:chosen.length,bytes,totalBytes})
  }
  const ready={version:VERSION,mode,files:done,bytes}
  await cache.put(address(MARK),new Response(JSON.stringify(ready),{headers:{'content-type':'application/json'}}))
  port.postMessage({type:'ready',...ready})
 })()
 try{await pending}finally{pending=null}
}
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>{
 const port=e.ports[0];if(!port)return
 const msg=e.data||{}
 if(msg.type==='prepare')e.waitUntil(prepare(msg.mode,port).catch(error=>port.postMessage({type:'error',message:error.name==='QuotaExceededError'||/quota/i.test(String(error.message))?'مساحة التخزين غير كافية. اختار حزمة المحمول أو احذف الحزمة الجزئية؛ حفظ اللعبة يبقى.':String(error.message||error)})))
 if(msg.type==='status')e.waitUntil((async()=>{const cache=await caches.open(CACHE),v=await marker(cache);const files=v?0:(await cache.keys()).length;port.postMessage(v?{type:'ready',...v}:files?{type:'partial',files}:{type:'empty'})})())
 if(msg.type==='remove')e.waitUntil((async()=>{if(pending)throw Error('تجهيز جارٍ');await caches.delete(CACHE);port.postMessage({type:'empty'})})().catch(error=>port.postMessage({type:'error',message:error.message})))
})
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return
 const relative=url.pathname.slice(scope.pathname.length)
 if(relative===MANIFEST||relative==='forest-sw.js'||relative.startsWith('offline-raw/'))return
 e.respondWith(networkFirst(req,url,relative))
})
async function networkFirst(req,url,relative){
 try{const r=await fetch(req);if(r.ok)return r;throw Error('network failure')}catch(error){
  const cache=await caches.open(CACHE),ready=await marker(cache)
  if(!ready||ready.version!==VERSION)throw error
  const p=(!relative||relative.endsWith('/'))?'index.html':relative
  if(!allowed(p))throw error
  // Reject a mismatched current forest release query; the application still
  // uses its older unchanged shared rig/geometry version numbers.
  const v=url.searchParams.get('v')
  if(v&&(p.startsWith('dawn/')||p.startsWith('human/'))&&p.endsWith('.js')&&
     v!=='87'&&v!==VERSION.slice(1))throw error
  const cached=await cache.match(address(p));if(!cached)throw error
  return cached
 }
}
