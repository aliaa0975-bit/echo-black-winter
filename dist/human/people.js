// Human assets stay inside ECHO. No external fetches, new renderer, worker
// or second animation loop. Trial only. See THIRD_PARTY_LICENSES.md.
const EchoPeople=(()=>{
 const banks={}
 // Release pins cover both the packed bone data and decoded character maps.
 const assets={
  "body.bin":[136823,"f660351947818869672c5ce80fa539bd0b9f0233501f9b2c16fdac41ec1f1700"],
  "gear.bin":[693464,"0e8eb1ae8384c1015bc3e033d2b8602ca88464013b2fade6c991a819f0250d83"],
  "head.bin":[704436,"afc8c406cc431beab29fc703af1f15cc87a6908075b43ee1ddcdabaaf8d9f2f5"],
  "motion.bin":[180340,"183f9dc4ddf7a379bf3172de39928e56965eded817b9dbf00b1728ccfca7448b"],
  "seams.jpg":[679699,"cc7426817cdb0955b91c60b0b953239c321039364e46cbed456affc19dc2b5dc"],
  "skin-specular.jpg":[682006,"cbb96b60e355b804d9b6c7338372d13ec8cc7adf664f50a00a3d32c66afd293a"],
  "uniform.jpg":[529349,"4af10e29c6ef507f511dfbe719ce1cf47fb4cdfb827acee4cc2f9f9c9acfc596"]
 }
 async function receive(file){
  const res=await fetch('human/'+file+'?v=88')
  if(!res.ok)throw Error('NPC '+file+' '+res.status)
  const buffer=await res.arrayBuffer()
  const [bytes,hash]=assets[file]
  if(buffer.byteLength!==bytes)throw Error('Truncated NPC '+file)
  if(globalThis.crypto?.subtle){
   const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',buffer))
   if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==hash)
    throw Error('Damaged NPC '+file)
  }
  return buffer
 }
 async function image(file){
  const src=await receive(file)
  const url=URL.createObjectURL(new Blob([src],{type:'image/jpeg'}))
  try{
   const map=new Image()
   if(map.decode){map.src=url;await map.decode()}
   else await new Promise((done,fail)=>{map.onload=done;map.onerror=fail;map.src=url})
   if(!map.naturalWidth||!map.naturalHeight)throw Error('Missing NPC texture '+file)
   const tex=new T.Texture(map)
   tex.needsUpdate=true
   banks[file]=tex
  }finally{URL.revokeObjectURL(url)}
 }
 async function get(key){
  const buffer=await receive(key+'.bin')
  const size=new DataView(buffer).getUint32(0,true)
  if(size%4||size>65536)throw Error('Corrupt NPC '+key+' header')
  const table=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)))
  if(table.schema!==1)throw Error('Unsupported NPC '+key+' version')
  const read=(Type,at,count)=>new Type(buffer,4+size+at,count)
  banks[key]={table,read,length:buffer.byteLength-size-4}
 }
 async function load(){
  try{
   const jobs=['head','motion','gear','body'].map(get)
   if(typeof Image!=='undefined'){
    let low=false
    try{low=JSON.parse(EchoCampaign.storage.getItem(EchoCampaign.prefsKey))?.preset===0}catch{}
    jobs.push(image('skin-specular.jpg'),image('uniform.jpg'))
    if(!low)jobs.push(image('seams.jpg'))
   }
   await Promise.all(jobs)
   if(banks.head.length!==banks.head.table.ao+65536||
      banks.motion.table.fields.length!==40||
      Object.values(banks.motion.table.clips).some(x=>2*(x.offset+40*x.count)>banks.motion.length))
    throw Error('Incomplete NPC assets')
   banks.ok=true
  }catch(error){
   // Preserve the playable, original forest if a download is interrupted.
   console.warn('ECHO • character data unavailable',error)
  }
 }
 function install(G){
  if(!banks.ok)return
  const appearance=echoAppearance(G,banks.head,banks['skin-specular.jpg'])
  const kit=echoFieldKit(G,banks.gear,echoUniform(banks.body),banks['uniform.jpg'],banks['seams.jpg'])
  const performance=echoPerformance(banks.motion)
  const contact=echoContacts(G,performance)
  const gait=echoLocomotion(G,performance,contact)
  const presence=echoPresence(G,performance)
  const surroundings=echoSurroundings(G,performance)
  const suppress=G.suppressModel
  G.human={performance,presence,surroundings,landing:echoLanding(G),contact,walk:gait.walk,mount:gait.mount,velocity:contact.velocity,resetMotion:contact.reset,attach(a){
   if(!a.guardId||!a.station||a.human)return
   // Spawn clearance can change when the player revisits the same post.
   // Keep the same identity even if its first vacant position has moved.
   const {x,z}=a.station,watch=a.watch|0
   const anchor=x+[1.37,-1.28,5.4,-4.8][watch%4]
   const seed=EchoGround.hash(Math.round(anchor*107),watch+1,774)
   const post=Math.floor(EchoGround.hash(Math.round(x),Math.round(z),723)*12)
   const h=a.human={seed,identity:(post+watch*5)%12}
   const width=.948+.116*EchoGround.hash(h.identity,Math.round(x*3),581)
   const height=.966+.078*EchoGround.hash(Math.round(z*51),h.identity,751)
   a.scale.set(width,height,width)
   appearance.dress(a,h)
   kit.dress(a,h)
   gait.init(a)
   presence.init(a)
   surroundings.init(a)
  }}
  G.suppressModel=a=>{
   if(suppress(a))return true
   if(a.human&&a.visible){
    const d2=a.position.distanceToSquared(c.position)
    appearance.animate(a,a.human,d2)
    kit.animate(a,a.human,d2)
   }
   return false
  }
 }
 return {load,install}
})()
