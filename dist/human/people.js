// Human assets stay inside ECHO. No external fetches, new renderer, worker
// or second animation loop. Trial only. See THIRD_PARTY_LICENSES.md.
const EchoPeople=(()=>{
 const banks={}
 async function get(key){
  const res=await fetch('human/'+key+'.bin?v=88')
  if(!res.ok)throw Error('NPC '+key+' '+res.status)
  const buffer=await res.arrayBuffer()
  const size=new DataView(buffer).getUint32(0,true)
  if(size%4||size>65536)throw Error('Corrupt NPC '+key+' header')
  const table=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)))
  if(table.schema!==1)throw Error('Unsupported NPC '+key+' version')
  const read=(Type,at,count)=>new Type(buffer,4+size+at,count)
  banks[key]={table,read,length:buffer.byteLength-size-4}
 }
 async function load(){
  try{
   await Promise.all([get('head'),get('motion'),get('gear'),get('body')])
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
  const appearance=echoAppearance(G,banks.head)
  const kit=echoFieldKit(G,banks.gear,echoUniform(banks.body))
  const performance=echoPerformance(banks.motion)
  const contact=echoContacts(G,performance)
  const gait=echoLocomotion(G,performance,contact)
  const presence=echoPresence(G,performance)
  const surroundings=echoSurroundings(G,performance)
  const suppress=G.suppressModel
  G.human={performance,presence,surroundings,landing:echoLanding(G),contact,walk:gait.walk,mount:gait.mount,velocity:contact.velocity,resetMotion:contact.reset,attach(a){
   if(a.guardId!=='well-0'||a.human)return
   const seed=EchoGround.hash(Math.round(a.home*107),a.watch+1,774)
   const h=a.human={seed,identity:Math.min(11,Math.floor(seed*12))}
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
