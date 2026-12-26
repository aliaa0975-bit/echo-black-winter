// Device settings, completion history and individual chapter checkpoints have
// separate lifetimes. Replaying a chapter never removes an unlock or a badge.
const EchoCampaign=(()=>{
 const key='echo.dawn.season.v1',prefsKey='echo.dawn.settings.v2'
 // A nested forest review shares the stable site's origin. Read its control
 // preferences once as defaults, but never replace its saves or preferences.
 const review=typeof location!=='undefined'&&/^\/forest\/(?:index\.html)?$/.test(location.pathname)
              &&new URLSearchParams(location.search).get('forest')==='1'
 const prefix=review?'review.forest.':''
 const storage={
  getItem(k){
   const v=localStorage.getItem(prefix+k)
   if(review&&v===null&&[prefsKey,'echo.dawn.camera','echo.forest.touch.v1','echo.range.prefs.v1'].includes(k))
    return localStorage.getItem(k)
   return v
  },
  setItem:(k,v)=>localStorage.setItem(prefix+k,v),
  removeItem:k=>localStorage.removeItem(prefix+k)
 }
 const chapterKey=(id,story=false,preview=false)=>(story?(preview?'echo.blackwinter.preview.':'echo.blackwinter.'):'echo.dawn.')+id+'.'
 const labels=['Low','Medium','High','Ultra','Cinematic']
 const levels=['textures','shadows','lighting','vegetation','weather']
 const presets=[
  [0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[3,3,3,3,3],[4,4,4,4,4]
 ]
 const awards={
  tracks:'أثر القافلة',passages:'كل الدروب مفتوحة',quiet:'دون بلاغ واحد في الغابة',
  below:'تحت الفولاذ',above:'فوق النهر',escort:'كتف بكتف',duty:'نداءات البلدة',
  field:'خمسة كيلومترات',record:'أرشيف كامل',ending:'نهاية الشتاء الأسود'
 }
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
 function options(db,base,mobile){
  let old={},out={...base}
  try{old=JSON.parse(db.getItem(prefsKey))||{}}catch{}
  const n=base.quality==='lite'?0:base.quality==='fine'?3:mobile?1:2
  const preset=Number.isInteger(old.preset)?clamp(old.preset,0,4):n
  Object.assign(out,{preset,adaptive:old.adaptive!==false,grade:old.grade!==false})
  out.pixelTarget=[0,-1,1280,1920,2560,3840].includes(old.pixelTarget)?old.pixelTarget:0
  out.targetFPS=[0,30,60].includes(old.targetFPS)?old.targetFPS:0
  for(const [i,k] of levels.entries())out[k]=Number.isInteger(old[k])?clamp(old[k],0,4):presets[preset][i]
  for(const [k,a,b,v] of [['look',.3,2.2,1],['lift',10,30,19],['fov',49,91,66],['fx',0,1,1],['volume',0,1,.92],
    ['motion',0,1,.88],['score',0,1,.42],['speech',0,1,1]]){
   const x=Number.isFinite(old[k])?old[k]:out[k]
   out[k]=clamp(Number.isFinite(x)?x:v,a,b)
  }
  for(const k of ['noFlash','reduced','contrast','lefty','hands','subtitles'])if(typeof old[k]==='boolean')out[k]=old[k]
  for(const [k,min,max,v] of [['padLook',.4,2.3,1],['deadzone',.06,.38,.16],['gyroLook',.25,3,.95],['textSize',.85,1.55,1]])
   out[k]=Number.isFinite(old[k])?clamp(old[k],min,max):v
  out.gamepad=old.gamepad!==false
  out.difficulty=['easy','normal','hard'].includes(old.difficulty)?old.difficulty:'normal'
  for(const k of ['gyro','invertPad','rumble'])out[k]=old[k]===true
  return out
 }
 function setLevel(preset,o){
  o.preset=preset
  for(const [i,k] of levels.entries())o[k]=presets[preset][i]
 }
 const names=[
  ['الجزيرة الحديدية','Iron Island'],['الجحيم الأخضر','Green Hell'],['الرمال المحترقة','Burning Sands'],
  ['الموت الأبيض','White Death'],['المدينة الساقطة','Fallen City'],['المستنقع المظلم','Dark Swamp'],
  ['أرض الرماد','Ashland'],['المنطقة الصناعية','Industrial Zone'],['الميناء الغارق','Sunken Harbor'],
  ['وادي العمالقة','Valley of Giants'],['مدينة منتصف الليل','Midnight City'],['الصفر المطلق','Absolute Zero'],
  ['المملكة المنسية','Forgotten Kingdom'],['العالم السفلي','Underground'],['الحصن الأخير','The Last Fortress']
 ]
 function season(db,maps,requested,story=false,preview=false){
  const saveKey=story?key+".blackwinter"+(preview?".preview":""):key
  let state={},saved=true
  try{state=JSON.parse(db.getItem(saveKey))||{}}catch{}
  const medals={},cleared={}
  for(const id of Object.keys(awards))if(state.medals?.[id]===true)medals[id]=true
  for(let id=1;id<=maps.length;id++){
   const q=state.cleared?.[id]
   if(!q||!Number.isSafeInteger(q.runs)||q.runs<1||!Number.isFinite(q.time)||q.time<0)break
   cleared[id]={runs:q.runs,time:q.time}
  }
  const store=()=>{try{db.setItem(saveKey,JSON.stringify({cleared,medals,current}));saved=true}catch{saved=false}}
  function available(id){
   return Number.isInteger(id)&&id>0&&id<=maps.length&&(preview||id===1||!!cleared[id-1])
  }
  // Episode one was playable before the archive was introduced.
  if(!story&&!cleared[1])for(const slot of ['a','b'])try{
   const d=JSON.parse(db.getItem(chapterKey(1)+slot))
   if(maps[0].route.valid(d)&&d.done.letter&&d.activeTime>=maps[0].route.minimum&&maps[0].route.all.every(q=>d.done[q.id]))
    cleared[1]={runs:1,time:d.activeTime}
  }catch{}
  let current=available(requested)?requested:available(state.current)?state.current:1
  const map=maps[current-1]
  if(state.current!==current)store()
  function earn(id){
   if(!awards[id]||medals[id])return false
   medals[id]=true;store();return awards[id]
  }
  function finish(d){
   if(story&&d.preview!==preview)return false
   if(!map.route.valid(d)||!map.route.all.every(q=>d.done[q.id])||(!preview&&d.activeTime<map.route.minimum)||(map.route.ready&&!map.route.ready(d)))return false
   const q=cleared[current]
   cleared[current]={runs:(q?.runs||0)+1,time:Math.min(q?.time??Infinity,d.activeTime)}
   if(current===15)earn('ending')
   store();return true
  }
  return {current,map,maps,cleared,medals,earn,available,finish,get saved(){return saved}}
 }
 return {storage,chapterKey,options,labels,presets,levels,awards,setLevel,season,names,key,prefsKey}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EchoCampaign

function echoCampaign(G){
 const db=EchoCampaign.storage
 const first={id:1,title:'قبل الفجر',location:'غابة الصنوبر',route:DawnRoute,terrain:'island',climate:'front',start:4.28}
 const params=new URLSearchParams(location.search)
 G.seasonMode=!G.trial&&params.get('prologue')!=='1';G.previewMode=G.seasonMode&&params.get('preview')==='1'
 G.enhanced=true
 const maps=G.seasonMode?DawnSeason.maps:[first]
 const id=Number(params.get('chapter'))
 const season=EchoCampaign.season(G.trial?{getItem:()=>null,setItem:()=>{}}:db,maps,id,G.seasonMode,G.previewMode)
 Object.assign(G,{season,map:season.map,route:season.map.route,index:season.current})
 G.data=G.route.fresh()
 if(G.seasonMode){G.data.preview=G.previewMode;G.data.difficulty=G.prefs?.difficulty||'normal'}
 G.unlock=code=>{
  if(G.trial)return
  const title=season.earn(code)
  if(title)G.notify?.(title)
 }
 G.award=(q,d)=>{
  if(q.kind==='escort')G.unlock('escort')
  if(G.seasonMode&&G.route.optional.filter(v=>v.quiz).every(v=>d.extras[v.id]&&!d.assisted[v.id]))G.unlock('record')
  if(d.walked>=5000)G.unlock('field')
  if(d.support>=12)G.unlock('duty')
  if(q.id==='track')G.unlock('tracks')
  if(q.id==='road'&&!Object.keys(d.alarms).length)G.unlock('quiet')
  if(q.id==='cross')G.unlock(d.route==='ممر الصيانة'?'below':'above')
 }
 G.href=id=>{
  const url=new URL(location.href)
  url.searchParams.delete('forest');url.searchParams.set('episode','1');url.searchParams.set('chapter',id);if(G.seasonMode)url.searchParams.delete('prologue')
  return url.href
 }
 const original=HavenSettings.load({getItem:()=>db.getItem('echo.range.prefs.v1')})
 G.prefs=EchoCampaign.options(db,original,touch)
 if(G.seasonMode)G.data.difficulty=G.prefs.difficulty
 G.savePreferences=()=>{
  try{
   db.setItem(EchoCampaign.prefsKey,JSON.stringify(G.prefs))
   db.setItem('echo.dawn.camera',G.prefs.reduced?'soft':'normal')
   return true
  }catch{return false}
 }
 G.maxScale=()=>1
 G.applyPreferences=()=>{
  const o=G.prefs
  G.motion=o.reduced?Math.min(.23,o.motion):o.motion
  G.fieldOfView=aspect=>clamp(o.fov+(aspect<1?14:0),49,100)
  $('hud').style.setProperty('--thumb-lift',o.lift+'%')
  for(let k of ['lefty','contrast','reduced','noFlash'])$('hud').classList.toggle(k,o[k])
  G.hideHands=!o.hands||!!G.film?.active
  resolution=G.maxScale();slowTime=fastTime=0;resize()
  G.gradeCanvas?.();G.controls?.apply()
  if(portMix?.gain)portMix.gain.value=o.volume
 }
 G.scaleFrame=elapsed=>{
  if(!G.prefs.adaptive||!run||elapsed<=0||elapsed>3.5)return
  const t=Math.min(.13,elapsed)
  const target=G.enhanced?(G.prefs.targetFPS||(G.device.mobile?30:60)):30,budget=1/target
  slowTime=t>budget*1.12?slowTime+t:Math.max(0,slowTime-t*.48)
  fastTime=t<budget*.93?fastTime+t:Math.max(0,fastTime-t*2)
  const max=G.maxScale()
  const floor=G.enhanced?.79:.66
  if(slowTime>(G.enhanced?2.1:1.45)&&resolution>floor+.005){resolution=Math.max(floor,Math.min(resolution,max)-(G.enhanced?.07:.12));slowTime=0;resize()}
  else if(fastTime>5&&resolution<max){resolution=Math.min(max,resolution+.09);fastTime=0;resize()}
 }
}
