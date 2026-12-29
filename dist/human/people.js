// Human assets stay inside ECHO. No external fetches, new renderer, worker
// or second animation loop. Forest guards only. See THIRD_PARTY_LICENSES.md.
const EchoPeople=(()=>{
 const banks={}
 async function get(key){
  const res=await fetch('human/'+key+'.bin?v='+(key==='motion'?106:66))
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
  const gaze=new V()
  function witnesses(a,eye,point){
   // Measured head direction and occlusion, independent of the player.
   // Source and target are transient scratch vectors owned by the caller.
   a.head.getWorldDirection(gaze)
   const x=point.x-eye.x,z=point.z-eye.z
   const planar=Math.hypot(x,z)*Math.hypot(gaze.x,gaze.z)
   if(planar<.001||x*gaze.x+z*gaze.z<.08*planar)return false
   return !G.world.occluded(eye,point)&&DawnTactics.terrainClear(eye,point,G.world.terrain.height)
  }
  const suppress=G.suppressModel
  G.human={performance,contact,witnesses,hear:gait.hear,walk:gait.walk,mount:gait.mount,velocity:contact.velocity,resetMotion:contact.reset,attach(a){
   if(!a.guardId||!a.station||a.team||a.civil||a.castRole||a.human)return
   // Streaming can respawn the same guard at a slightly different point.
   // A post and watch number keep his face, gait and equipment consistent.
   let post=17
   for(const ch of String(a.station.id))post=(Math.imul(31,post)+ch.charCodeAt(0))>>>0
   const index=a.watch>>>0
   const seed=EchoGround.hash(post&65535,index+1,(post>>>16)+774)
   const identity=(post+5*index)%12
   const h=a.human={seed,identity,pilotGait:a.guardId==='well-0'||a.guardId==='well-1'}
   if(h.pilotGait&&typeof EchoGuardFire!=='undefined')h.fire=EchoGuardFire
   appearance.dress(a,h)
   kit.dress(a,h)
   gait.init(a)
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
