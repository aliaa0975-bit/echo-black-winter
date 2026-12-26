// Atomic two-generation checkpoint journal. Each localStorage.setItem is
// a complete replacement of the older slot. No pointer update is needed.
// Keep the v1 route payload intact inside a versioned storage envelope.
const EchoArchive=(()=>{
 const version=2
 function wellFormed(data,valid){
  if(!valid(data))return false
  if(Math.abs(data.yaw)>1000000)return false
  if(data.chapter==null){if(Math.abs(data.x)>630||data.z<154||data.z>882)return false}
  else if(!Number.isInteger(data.chapter)||data.chapter<1||data.chapter>15||Math.abs(data.x)>684||data.z<-867||data.z>927)return false
  if(data.pitch!=null&&(!Number.isFinite(data.pitch)||Math.abs(data.pitch)>1.05))return false
  const layer=data.atmosphere
  if(layer!=null){
   if(![layer.hour,layer.at,layer.weather].every(Number.isFinite)||layer.at<0||layer.hour<0||layer.hour>=24||layer.weather<0)return false
   if(layer.preset!=null&&!['natural','snow','sand','still','fog','drizzle'].includes(layer.preset))return false
   if(layer.detail!=null&&({heavy:'natural',blizzard:'snow',sleet:'snow'})[layer.detail]!==layer.preset)return false
  }
  if(data.worldTime!==undefined&&(!Number.isFinite(data.worldTime)||data.worldTime<0||data.worldTime>1e9))return false
  if(data.loadout&&(!Array.isArray(data.loadout.lockers)||data.loadout.lockers.some(v=>!Number.isSafeInteger(v)||v<0)||typeof data.loadout.sidearm!=='boolean'))return false
  return true
 }
 // A non-security checksum distinguishes accidental damage from intact
 // saves. It is not authentication. Local saves remain under player control.
 function checksum(s){
  let x=0,y=0
  for(let i=0;i<s.length;i++){x=(x+s.charCodeAt(i))%65521;y=(y+x)%65521}
  return y*65536+x
 }
 const transferType='echo-forest-checkpoint',transferLimit=1024*1024
 function encodeTransfer(data,valid){
  if(!wellFormed(data,valid))throw Error('Invalid checkpoint')
  const payload=JSON.stringify(data)
  return JSON.stringify({type:transferType,version:1,payload,sum:checksum(payload)})
 }
 function decodeTransfer(text,valid){
  if(typeof text!=='string'||text.length>transferLimit)throw Error('Invalid forest file')
  let q;try{q=JSON.parse(text)}catch{throw Error('Invalid forest file')}
  if(q?.type!==transferType||q.version!==1||typeof q.payload!=='string'||checksum(q.payload)!==q.sum)throw Error('Invalid forest file')
  let data;try{data=JSON.parse(q.payload)}catch{throw Error('Invalid forest file')}
  if(!wellFormed(data,valid))throw Error('Invalid checkpoint')
  return data
 }
 function make(storage,namespace,valid){
  const keys=['a','b'].map(k=>namespace+k)
  const inspect=key=>{
   try{
    const raw=storage.getItem(key)
    if(raw===null)return {key}
    const parsed=JSON.parse(raw)
    if(parsed?.format>version||parsed?.v>1)return {key,future:true}
    let data
    if(parsed?.format===version&&typeof parsed.payload==='string'){
     if(checksum(parsed.payload)!==parsed.sum)return {key,corrupt:true}
     data=JSON.parse(parsed.payload)
    }else if(parsed?.v===1&&!parsed?.format)data=parsed
    if(!wellFormed(data,valid))return {key,corrupt:true}
    return {key,data,legacy:!parsed.format}
   }catch{return {key,corrupt:true}}
  }
  function scan(){
   return keys.map(inspect).sort((a,b)=>(b.data?(b.data.seq||0):-1)-(a.data?(a.data.seq||0):-1))
  }
  function read(){
   const [a,b]=scan()
   return {data:a.data||null,legacy:!!a.legacy,recovered:!!a.data&&!!b.corrupt,newer:!!(a.future||b.future)}
  }
  function put(data,replace=false){
   if(!wellFormed(data,valid))throw Error('Invalid checkpoint')
   const [newest,target]=scan()
   if(newest.future||target.future)throw Error('Checkpoint needs a newer build')
   const next=Math.max(data.seq||1,(newest.data?.seq||0)+1)
   if(!Number.isSafeInteger(next))throw Error('Checkpoint sequence exhausted')
   data.seq=next
   const payload=JSON.stringify(data),sum=checksum(payload)
   storage.setItem(target.key,JSON.stringify({format:version,payload,sum}))
   const commit=inspect(target.key)
   if(commit.data?.seq!==next||JSON.stringify(commit.data)!==payload)throw Error('Checkpoint verify')
   // Even an explicit restart never deletes the last restorable point
   // until the new journal entry is known to be durable.
   if(replace&&newest.data)try{storage.removeItem(newest.key)}catch{}
   return next
  }
  return {read,put}
 }
 return {make,wellFormed,version,checksum,encodeTransfer,decodeTransfer,transferLimit}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoArchive
