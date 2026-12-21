// Non-narrative systems field. There are no episode unlocks, scheduled
// story losses or campaign slots in this mode. This also runs under Node.
const FieldSim=((R,A,W,B)=>{
 'use strict'
 const places=[
  ['home','المعسكر','Camp'],['pier','الرصيف','Docks'],['water','الحي القديم','Old quarter'],
  ['hall','البلدية','Town hall'],['train','السكة','Rail yard'],['slip','حوض السفن','Shipyard'],
  ['engine','الجسر','Bridge'],['old','السوق','Market']
 ]
 const climates={auto:['متغير','Dynamic'],clear:['صحو','Clear'],mist:['ضباب','Fog'],rain:['مطر','Rain'],storm:['عاصفة','Storm'],snow:['ثلج','Snow'],sleet:['مطر ثلجي','Sleet']}
 const phases={auto:['تلقائي','Cycle'],dawn:['الفجر','Dawn'],day:['النهار','Noon'],dusk:['الغروب','Dusk'],night:['الليل','Night']}
 const events=['repair','light','spot','treat','flank','relief','family','counter','wire']
 const challenge=[
  {id:'mark',rank:0,title:['علامة المؤن','Supply mark'],text:['طابق الختم على غلاف الصندوق.','Match the seal on the crate.'],clue:['ختم هلال','Crescent seal'],choices:['✦','◇','☾','○'],answer:['☾']},
  {id:'cross',rank:0,title:['حقيبة الإسعاف','First aid kit'],text:['اختر رمز الحقيبة الطبية.','Choose the symbol on the medical bag.'],clue:['صليب متساوي الأذرع','Equal-armed cross'],choices:['■','✚','▲','✦'],answer:['✚']},
  {id:'dates',rank:1,title:['مواعيد القافلة','Convoy schedule'],text:['رتّب البطاقات من أقدم موعد إلى أحدث موعد.','Order the cards from earliest to latest.'],clue:['قبل الظهر ثم بعده','Morning, then afternoon'],choices:['14:10','07:15','11:05'],answer:['07:15','11:05','14:10']},
  {id:'sequence',rank:1,title:['دفتر المستودع','Stores ledger'],text:['اختر العدد التالي في السطر.','Find the next entry in the row.'],clue:['3   ·   6   ·   12   ·   24   ·   ?','3   ·   6   ·   12   ·   24   ·   ?'],choices:['32','48','36','42'],answer:['48']},
  {id:'case',rank:2,title:['أختام الأرشيف','Archive seals'],text:['اضغط الأختام من الأول إلى الأخير.','Select the seals in the correct sequence.'],clue:['المربع أخيراً. الدائرة قبل المثلث وبعد النجمة.','Square last. Circle before triangle and after star.'],choices:['○','■','✦','▲'],answer:['✦','○','▲','■']},
  {id:'balance',rank:2,title:['سجل المطبخ','Mess inventory'],text:['اختر كميتين، الأصغر أولاً.','Choose two quantities, smallest first.'],clue:['مجموعهما 17 والفرق بينهما 5','They add up to 17 and differ by 5'],choices:['8','11','9','7','6','5'],answer:['6','11']}
 ]
 const safeIndex=(v,n)=>Number.isInteger(v)&&v>=0&&v<n
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
 function insert(s,id,site,ar,en,verified=1){
  R.add(s,'field/'+id,site,ar,en,verified)
 }
 function fresh(mode='field',axes=[1,1,1],lane=1,seed=36){
  if(!['field','endless','drill'].includes(mode)||!safeIndex(lane,8))throw Error('Invalid field')
  if(mode==='drill')lane=0
  const s=R.begin(...axes,seed)
  s.episode=0;s.lane=lane;s.mode=mode;s.fieldVersion=1
  s.journal=[];s.ledger={};s.serial=0;s.people={};s.puzzles={}
  s.fronts.fill(0);s.services.fill(0)
  s.fronts[lane]=lane===0?1:2;s.services[lane]=2
  s.field={climate:'auto',phase:'auto',peace:mode==='drill'||lane===0&&mode==='field',sorties:0,returns:0,
   held:0,cleared:0,rescued:0,relief:0,injured:0,visits:Array(8).fill(0),weatherIndex:0,changeAt:88,aidAt:0,transportAt:23,nextService:18,nextTour:82,
   board:0,standing:0,choice:'',focus:'zone',region:places[lane][0],zoneTime:0,decisions:{},civilians:{},marks:[],daily:0,round:1}
  for(const [id] of R.squad){
   s.roster[id].joined=mode!=='drill'||id==='miller'
   s.people[id]={id,status:'contact',trust:0,visits:[]}
  }
  for(const item of challenge)s.puzzles[item.id]={input:[],help:false,attempts:0,result:'',reward:0}
  s.gear.med=Math.max(1,Math.round(3*R.supplies(s)))
  s.frontTick=18;s.direct.eventAt=14;s.direct.waveAt=11;s.direct.history=[]
  enter(s,lane)
  return s
 }
 function spawnPoint(lane){
  const q=A.byId[places[lane][0]]
  if(!lane)return {x:-.52,y:1.62,z:.42,pitch:-.018,yaw:0}
  // On the street, looking at the station, away from its doorway.
  const e=q.ways.find(e=>e.b===q&&!e.short)
  const pt=A.point(e,e.length-17.5)
  return {x:pt.x,y:1.62+A.gallery(pt.x,pt.z),z:pt.z,yaw:Math.atan2(pt.x-q.x,pt.z-q.z),pitch:-.035}
 }
 function enter(s,lane,point=null){
  const f=s.field
  s.lane=lane;f.region=places[lane][0];f.visits[lane]++
  if(!s.fronts[lane]){s.fronts[lane]=lane?2:1;s.services[lane]=lane?1:3}
  s.start=point||spawnPoint(lane);s.seen[f.region]=true;s.post=null
  f.zoneTime=0;f.held=0;f.focus='zone'
  for(const [id,a] of Object.entries(s.roster)){
   a.at=null;a.halted=null
   if(a.joined&&!s.people[id].visits.includes(lane))s.people[id].visits.push(lane)
  }
  insert(s,'visit/'+lane+'/'+f.visits[lane],f.region,'وصول · '+places[lane][1],'Arrived · '+places[lane][2])
 }
 function respond(s,id,act){
  const q=challenge.find(o=>o.id===id)
  if(!q)return false
  const a=s.puzzles[id]
  if(a.result)return false
  if(act==='clear'){a.input=[];return 'clear'}
  if(act==='help'){a.help=true;return 'help'}
  if(act==='skip'&&a.help){a.result='assisted';a.reward=1;a.input=[]}
  else{
   if(!q.choices.includes(act)||a.input.includes(act))return false
   a.input.push(act)
   if(a.input.length<q.answer.length)return 'partial'
   if(a.input.some((v,i)=>v!==q.answer[i])){a.attempts++;a.input=[];return 'retry'}
   a.result='solved';a.reward=a.help?2:3
  }
  s.evidence[id]=true;s.field.standing+=a.reward
  s.gear.ration=Math.min(6,s.gear.ration+1)
  insert(s,'puzzle/'+id,s.field.region,...q.title)
  return a.result
 }
 function decide(s,i,choice){
  const f=s.field
  if(!safeIndex(i,8)||i!==s.lane||f.decisions[i]||!['clinic','garage'].includes(choice))return false
  const clinic=choice==='clinic'
  f.decisions[i]=choice;f.standing+=2
  const item=clinic?'med':'cloth'
  s.gear[item]=Math.min(6,s.gear[item]+2)
  s.services[i]=clamp(s.services[i]+1,0,3)
  for(const a of Object.values(s.roster)){
   if(clinic)a.morale=clamp(a.morale+.13,0,1)
   if(a.id===(clinic?'reed':'miller'))a.relationship++
  }
  insert(s,'supply/'+i,f.region,clinic?'إمداد العيادة · وصلت الضمادات':'إمداد الورشة · استُعيد النقل',clinic?'Clinic supplied · dressings delivered':'Garage supplied · transport restored')
  return true
 }
 function weather(s){
  const f=s.field,w=W.weather(s),sequence=['mist','rain','clear','snow','sleet','storm']
  const code=f.climate==='auto'?sequence[(f.weatherIndex+s.lane+1)%sequence.length]:f.climate
  const day=f.phase==='auto'?.5+.5*Math.cos((s.played-89)*Math.PI/320):({day:1,dawn:.26,dusk:.38,night:0})[f.phase]
  const snow=code==='snow',sleet=code==='sleet',storm=code==='storm',fog=code==='mist',dry=code==='clear'
  return {...w,code,day,storm,wind:(.77+.23*Math.sin(s.played*.058))*(storm?2.6:1),
   sight:fog?.67:storm?.79:snow?.88:1,wetness:dry?0:fog?.06:snow?.032:sleet?.55:storm?1:.73,
   snow:snow?1:sleet?.47:0,cold:snow?.995:sleet?.93:storm?.88:dry?.32:.64,
   fog:fog?.039:snow?.029:storm?.031:dry?.017:.024}
 }
 function civilian(s,uid,status){
  const f=s.field
  if(f.civilians[uid])return
  f.civilians[uid]={id:uid,lane:s.lane,at:Math.floor(s.played),status}
  if(status==='safe')f.rescued++
  if(Object.keys(f.civilians).length>80)delete f.civilians[Object.keys(f.civilians)[0]]
 }
 function local(s,dt,area){
  const f=s.field,i=s.lane
  f.zoneTime+=dt
  f.daily=Math.floor(s.played/38)%3
  if(s.played>=f.changeAt){
   f.weatherIndex++;f.changeAt=s.played+76+R.roll(s)*43
  }
  if(s.played>=f.nextService){
   f.nextService=s.played+18
   for(let j=0;j<8;j++){
    const v=s.fronts[j]
    if(!v)continue
    if(v===1||v===4)s.services[j]=Math.min(3,s.services[j]+1)
    if(v===3)s.services[j]=Math.max(0,s.services[j]-1)
   }
  }
  if(area&&s.fronts[i]!==4&&s.fronts[i]!==1&&!f.peace){
   if(area.near&&area.clear&&area.active)f.held+=dt
   else if(!area.clear)f.held=Math.max(0,f.held-dt*.23)
   if(f.held>=12){
    f.held=12;f.cleared++;s.services[i]=Math.min(3,s.services[i]+1)
    if(!s.liberated.includes(i))s.liberated.push(i)
    f.standing+=3
    return 4
   }
   if(area.outnumbered)return 3
  }
  return 0
 }
 function report(s){
  const f=s.field,list=Object.values(s.puzzles),solved=list.filter(a=>a.result==='solved').length
  const live=Object.values(s.roster).filter(a=>a.hp>0&&a.joined).length
  const medals=[]
  if(f.rescued)medals.push(['نجدة','Rescue'])
  if(f.cleared)medals.push(['حارس الميدان','Guardian'])
  if(s.support>=3)medals.push(['إسناد','Relief'])
  if(s.spared)medals.push(['رحمة','Mercy'])
  if(solved===challenge.length)medals.push(['محلل','Analyst'])
  const score=f.standing+s.support*3+medals.length*2
  return {solved,live,medals,score,accuracy:Math.min(100,Math.round(s.hits*100/Math.max(1,s.shots))),rank:score>35?3:score>18?2:score>5?1:0}
 }
 function valid(s,catalog=null){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o)
  const count=x=>Number.isSafeInteger(x)&&x>=0
  const coord=o=>obj(o)&&Number.isFinite(o.x)&&Number.isFinite(o.z)&&Math.abs(o.x)<600&&Math.abs(o.z)<5000
  const numericList=(l,n,max=Infinity)=>Array.isArray(l)&&l.length===n&&l.every(v=>Number.isFinite(v)&&v>=0&&v<=max)
  try{
   if(!s||s.episode!==0||s.fieldVersion!==1||s.schema!==R.SCHEMA||!['field','endless'].includes(s.mode)||s.over!==false)return false
   if(!safeIndex(s.lane,8)||!numericList(s.axes,3,2)||!s.axes.every(count)||!numericList(s.elapsed,8)||!Number.isFinite(s.played)||R.active(s)>s.played+.001)return false
   if(!coord(s.start)||!['y','pitch','yaw'].every(k=>Number.isFinite(s.start[k]))||(!catalog&&A.nearest(s.start.x,s.start.z).reach>.81)||!Number.isFinite(s.hp)||s.hp<=0||s.hp>100)return false
   const f=s.field
   if(!obj(f)||!Object.hasOwn(climates,f.climate)||!Object.hasOwn(phases,f.phase)||!(catalog?catalog[s.lane]?.id===f.region:A.byId[f.region])||!numericList(f.visits,8)||!obj(f.civilians)||!obj(f.decisions))return false
   if(!numericList(s.fronts,8,4)||!numericList(s.services,8,3)||!numericList(s.remote,3,4)||!s.fronts.every(count)||!safeIndex(s.order,8))return false
   if(![s.direct.history,s.direct.last,s.log,s.news,s.journal,s.freed,s.liberated,s.dispatch,s.recording].every(Array.isArray))return false
   if(![s.direct,s.vehicles,s.vehicles.active||{},s.gear,s.body,s.roster,s.people,s.guards,s.waves,s.broken,s.scars,s.surface,s.done,s.ledger,s.seen,s.crates,s.scanned,s.evidence,s.chatter,s.killed,s.choices].every(obj))return false
   for(const [id] of R.squad){
    const a=s.roster[id]
    if(a.id!==id||(!catalog&&!a.joined)||a.down||!Number.isFinite(a.hp)||a.hp<=0||a.hp>100||!Number.isFinite(a.morale)||!Array.isArray(s.people[id].visits)||a.at&&!coord(a.at))return false
   }
   for(const q of challenge){
    const a=s.puzzles[q.id]
    if(!count(a.attempts)||!['','solved','assisted'].includes(a.result)||!Array.isArray(a.input)||a.input.some(k=>!q.choices.includes(k)))return false
    if(a.result==='solved'&&a.input.join()!==q.answer.join()||a.result==='assisted'&&!a.help)return false
   }
   const ev=s.direct.event
   if(ev&&(!events.includes(ev.id)||!coord(ev)||!Number.isFinite(ev.expires)||!Number.isFinite(ev.need)))return false
   if(Object.values(s.waves).some(w=>!coord(w)||!safeIndex(w.force,10)))return false
   if(Object.values(s.scars).some(l=>!Array.isArray(l)||l.length>18||l.some(row=>!Array.isArray(row)||row.length!==8||!row.every(Number.isFinite))))return false
   if(s.inventory&&(!obj(s.inventory.kit)||!Array.isArray(s.inventory.lockers)||![s.inventory.rounds,s.inventory.stored,s.inventory.kit.ak,s.inventory.kit.pistol,s.inventory.kit.grenades].every(count)))return false
   return true
  }catch{return false}
 }
 function storage(db,mode='field',slot='auto'){
  return R.storage(db,'echo.field.v1.'+mode+'.'+slot,s=>s.mode===mode&&valid(s),'ECHO.FIELD.1')
 }
 return {places,climates,phases,events,challenge,fresh,enter,spawnPoint,respond,decide,weather,civilian,local,report,valid,storage}
})(typeof HavenRules==='undefined'?require('../episode/rules.js'):HavenRules,
 typeof ColdAtlas==='undefined'?require('../episode/atlas.js'):ColdAtlas,
 typeof HavenWar==='undefined'?require('../episode/director.js'):HavenWar,
 typeof HavenBrief==='undefined'?require('../episode/briefing.js'):HavenBrief)
if(typeof module!=='undefined'&&module.exports)module.exports=FieldSim
