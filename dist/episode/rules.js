// Black Winter · shared, deterministic campaign rules. The same file runs in
// WebKit, desktop browsers and the headless acceptance suite. All persisted
// positions are plain numbers. No WebGL objects or wall clock dates in battle.
const HavenRules = ((atlas)=>{
 'use strict'
 const SCHEMA=3, MINIMUM=900, TOTAL=8*MINIMUM, SLOT='echo.black-winter.01'
 const difficulties=[
  {damage:.60,health:.8,count:.75,supply:1.50,delay:1.37,save:300},
  {damage:1,health:1,count:1,supply:1,delay:1,save:420},
  {damage:1.40,health:1.2,count:1.25,supply:.70,delay:.742,save:600}
 ]
 const orders=[
  ['تقدّم','Advance'],['دافع','Defend'],['اتبعني','Follow me'],['تراجع','Fall back'],
  ['انتظر','Wait'],['تجمّع','Regroup'],['إسناد','Cover me'],['ساعد مصاباً','Aid wounded']
 ]
 const squad=[
  ['miller','mess','ميلر','Miller','نائب القائد','Deputy','A',.94],
  ['daniel','radio','دانيال','Daniel','الاتصالات','Signals','C',.75],
  ['reed','ward','ريد','Reed','المسعف','Medic','B',.85]
 ]
 const statuses=[['مجهول','Unknown'],['صديق','Friendly'],['متنازع','Contested'],['معادٍ','Occupied'],['محرّر','Liberated']]
 const palette=['#a2a6a4','#76c998','#f5c256','#e16b5d','#84cfbc']
 const characters={
  alex:['النقيب أليكس مورغان','Captain Alex Morgan','قائد فرقة الغراب','Raven commander'],
  miller:['الملازم ميلر','Lt. Miller','نائب القائد','Second in command'],
  daniel:['العريف دانيال','Cpl. Daniel','ضابط إشارة الفرقة','Radio operator'],
  reed:['الرقيب ريد','Sgt. Reed','الطبيب الميداني','Field medic'],
  elena:['إيلينا','Elena','الاستخبارات','Intelligence'],
  black:['العقيد بلاك','Col. Black','قائد القطاع','Sector commander'],
  krauss:['الجنرال كراوس','Gen. Krauss','قائد قوات فالكين','Valken commander'],
  otto:['أوتو','Otto','شاهد من الميناء','Harbour witness'],
  lea:['ليا','Lea','ابنة عامل السكة','Rail worker’s daughter']
 }
 // Symbols are fictional paper puzzles. No real tactical procedures.
 const puzzles=[
  {id:'seal',after:1,rank:0,title:['شارات الميناء','Harbour badge'],text:['تظهر مرساة على بطاقة عامل الميناء. اختر الشارة التي تخصّه.','The dockworker’s card bears an anchor. Find the matching badge.'],
   clue:['مرساة نحاسية أسفل اسم الحوض','A brass anchor beneath the dock name'],help:['اختر المرساة ⚓','Choose the anchor ⚓'],choices:['✦','⚓','☾','❄'],answer:['⚓']},
  {id:'folio',after:2,rank:0,title:['بطاقة الأرشيف 01','Archive card 01'],text:['على طرف الملف 01 نجمة بثماني رؤوس. طابقها مع الختم نفسه.','File 01 bears an eight-point star. Find the identical imprint.'],
   clue:['01  ·  ✳','01  ·  ✳'],help:['اختر النجمة ذات الرؤوس الثمانية ✳','Select the eight-point mark ✳'],choices:['◇','❄','✳','○'],answer:['✳']},
  {id:'evac',after:3,rank:1,title:['سجل الإجلاء','Evacuation register'],text:['تبعثرت أرقام البطاقات. أعد ترتيبها من الأصغر إلى الأكبر.','The cards were scattered in the blast. Put them in ascending order.'],
   clue:['البطاقة الأقدم هي الأولى في السجل','The oldest card comes first'],help:['1  ←  2  ←  3','1  →  2  →  3'],choices:['3','1','2'],answer:['1','2','3']},
  {id:'roster',after:4,rank:1,title:['بطاقات الرصيف','Platform cards'],text:['رتّب بطاقات الرصيف بحسب أرقامها تصاعدياً.','Sort the platform cards by number, lowest first.'],
   clue:['الدفعة الثانية تلي البطاقة رقم 2','The next group follows card 2'],help:['3  ←  4  ←  5','3  →  4  →  5'],choices:['3','5','4'],answer:['3','4','5']},
  {id:'logbook',after:5,rank:2,title:['رقم السجل','Logbook number'],text:['رقمان مجموعهما ثمانية والفرق بينهما اثنان. اخترهما بالترتيب التصاعدي.','Two numbers add up to eight. Their difference is two. Pick the smaller first.'],
   clue:['المجموع 8   •   الفرق 2','Sum 8   •   Difference 2'],help:['الرقمان 3 و 5','Choose 3, then 5'],choices:['1','5','6','2','3','7'],answer:['3','5']},
  {id:'case',after:7,rank:2,title:['حقيبة الضابط','The officer’s case'],text:['أي ترتيب للأختام الثلاثة يطابق الملاحظة المخبأة في البطانة؟','In what order do the seals match the note inside the lining?'],
   clue:['الغراب قبل الثلج، والمرساة بعد الثلج.','Raven before snow, anchor after snow.'],help:['الغراب، الثلج، المرساة','Raven, snow, anchor'],choices:['❄','⚓','♞'],labels:[['الثلج','Snow'],['المرساة','Anchor'],['الغراب','Raven']],answer:['♞','❄','⚓']}
 ]
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
 const axis=n=>Number.isInteger(n)&&n>=0&&n<=2?n:1
 const copy=x=>JSON.parse(JSON.stringify(x))
 function begin(combat=1,logic=1,realism=1,seed=73261001){
  const roster=Object.fromEntries(squad.map(([id,join,ar,en,job,jobEN,actor,morale])=>[id,{
   id,join,actor,hp:100,morale,joined:false,down:0,help:0,aid:0,injuries:0,rescues:0,shots:0,at:null,relationship:0
  }]))
  const s={
   schema:SCHEMA,episode:1,axes:[combat,logic,realism].map(axis),lane:0,over:false,occupation:0,seed:seed>>>0,
   // Keep an independent time bucket for each stage. A later stage can
   // never borrow surplus time, and a failed attempt restores its own copy.
   elapsed:Array(8).fill(0),played:0,lastSave:0,serial:0,
   done:{},broken:{},surface:{},scars:{},crates:{},chatter:{},guards:{},killed:{},waves:{},walked:0,cycle:0,eliminated:0,
   spared:0,alarm:false,noPower:false,bypass:{},log:[],ledger:{},journal:[],roster,order:2,post:null,
   evidence:{},optional:{},freed:[],escort:null,choices:{},puzzles:{},clues:{},touched:{},seen:{home:true},
   fronts:[2,0,0,0,0,0,0,0],services:[2,0,0,0,0,0,0,0],remote:[2,2,2],news:[],dispatch:[],frontTick:56,
   rescue:{},progress:{},vehicles:{},civil:{},scanned:{},alarmAt:0,replays:[],orderCount:0,shots:0,hits:0,
   support:0,withdrawn:0,liberated:[],medals:[],recording:[],hostileSince:0,episodes:[],
   people:Object.fromEntries(Object.keys(characters).map(id=>[id,{id,status:'unknown',visits:[],trust:0}])),
   gear:{med:2,ration:2,water:2,cloth:1},body:{cold:0,wet:0,hunger:0,thirst:0,stamina:1,injury:0,dirt:0,heat:0,fear:0},
   direct:{last:[],at:26,waveAt:18,supportAt:42,history:[],event:null,serial:0,eventAt:35,threat:0,missed:0,completed:0},
   start:{x:0,y:1.62,z:0,yaw:0,pitch:-.054},inventory:null,hp:100
  }
  for(let p of puzzles)s.puzzles[p.id]={attempts:0,help:false,input:[],result:'',reward:0}
  meet(s,'alex','home');meet(s,'black','home');meet(s,'elena','home')
  add(s,'arrive','home','فرقة الغراب في إجازة عند ميناء بورت هافن','Raven is on leave at Port Haven')
  return s
 }
 const profile=s=>difficulties[s.axes[0]]
 const supplies=s=>profile(s).supply*[1,.96,.83][s.axes[2]]*(s.services[s.lane]===0?.88:1)
 const active=s=>s.elapsed.reduce((a,b)=>a+b,0)
 const current=s=>s.over?null:atlas.lanes[s.lane].find(q=>!s.done[q.id])||null
 const enough=s=>s.elapsed[s.lane]>=MINIMUM
 const complete=s=>!current(s)&&enough(s)
 const required=s=>puzzles.find(p=>p.after<=s.lane&&!s.puzzles[p.id].result)
 const allDone=s=>s.lane===7&&atlas.goals.every(q=>s.done[q.id])&&!required(s)&&
   s.elapsed.every(v=>v>=MINIMUM)&&active(s)>=TOTAL&&squad.every(([id])=>s.roster[id].joined&&s.roster[id].hp>0)&&!s.escort
 function meet(s,id,at,trust=0){
  const o=s.people[id]
  if(!o)return
  if(o.status==='unknown')o.status='contact'
  if(!o.visits.includes(at)){o.visits.push(at);o.trust=clamp(o.trust+trust,-5,10)}
 }
 function roll(s){
  s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0
  return s.seed/4294967296
 }
 // One ID for each consequence, including repeated but distinct incidents.
 function add(s,id,site,ar,en,status=1){
  if(s.ledger[id])return false
  s.ledger[id]=++s.serial
  s.journal.unshift({id,site,ar,en,status,at:Math.floor(active(s)),lane:s.lane})
  if(s.journal.length>420)s.journal.length=420
  return true
 }
 function mark(s,q){
  if(!q||q!==current(s)||s.over||s.escort)return false
  s.done[q.id]=true
  s.seen[q.id]=true
  add(s,'objective/'+q.id,q.id,q.what,q.how)
  for(let p of puzzles)if(p.after===q.lane&&q.order===6&&!s.clues[p.id])clue(s,p)
  return true
 }
 function clue(s,p){
  if(s.clues[p.id])return
  s.clues[p.id]=true
  add(s,'paper/'+p.id,atlas.lanes[s.lane][7].id,p.title[0]+' · '+p.clue[0],p.title[1]+' · '+p.clue[1])
 }
 function hint(s,p){
  let item=s.puzzles[p.id]
  return item.help||s.axes[1]===0||s.axes[1]===1&&item.attempts>=2
 }
 function puzzleAction(s,key,act){
  const p=required(s)
  if(!complete(s)||s.over||!p||p.id!==key||p.after!==s.lane)return false
  const item=s.puzzles[key]
  clue(s,p)
  if(act==='clear'){item.input=[];return 'clear'}
  if(act==='help'){item.help=true;return 'help'}
  if(act==='skip'&&item.help){
   item.input=[];item.result='assisted';item.reward=1
  }else{
   if(!p.choices.includes(act)||item.input.includes(act))return false
   item.input.push(act)
   if(item.input.length<p.answer.length)return 'partial'
   if(!p.answer.every((v,i)=>item.input[i]===v)){
    item.input=[];item.attempts++
    return 'retry'
   }
   item.result='solved';item.reward=item.help?2:3
  }
  add(s,'solved/'+key,atlas.lanes[s.lane][7].id,p.title[0]+(item.help?' · بمساعدة':' · تم الحل'),p.title[1]+(item.help?' · assisted':' · solved'))
  return item.result
 }
 function award(s){
  const family=Object.values(s.optional).filter(q=>q.done).length
  const good=puzzles.filter(p=>s.puzzles[p.id].result==='solved').length
  const lives=s.freed.length
  s.medals=['raven']
  if(good===6)s.medals.push('analyst')
  if(family>=5)s.medals.push('letters')
  if(s.axes[0]===2)s.medals.push('winter')
  if(squad.every(([id])=>s.roster[id].hp>0))s.medals.push('family')
  if(s.spared)s.medals.push('honour')
  const points=40+good*3+family*2+(s.axes[0]*3)+Math.min(10,lives)+Math.min(6,s.support)
  s.rating=points>=91?'S':points>=80?'A':points>=68?'B':'C'
 }
 function advance(s){
  if(!complete(s)||s.over||s.escort||squad.some(([id])=>!s.roster[id].joined||s.roster[id].hp<=0))return 'locked'
  let puzzle=required(s)
  if(puzzle){clue(s,puzzle);return 'puzzle'}
  if(s.lane===7&&!allDone(s))return 'locked'
  let i=s.lane
  add(s,'retreat/'+i,atlas.lanes[i][7].id,atlas.stages[i][0]+' · تم الانسحاب',atlas.stages[i][1]+' · withdrawal complete')
  s.alarm=false;s.noPower=false;s.order=2;s.post=null
  s.direct.event=null;s.direct.waveAt=s.played+19;s.direct.at=s.played+26;s.direct.eventAt=s.played+33
  s.fronts[i]=[3,3,2,3,3,3,2,2][i]
  s.services[i]=s.fronts[i]===3?0:1
  if(i===7){
   s.over=true;s.occupation=10;s.fronts.fill(3);s.services.fill(0)
   s.choices.snowflake=true;s.episodes=[1];award(s)
   add(s,'final','raven','سقطت بورت هافن. وجدت ندفة سوداء على أوامرنا.','Port Haven fell. A black snowflake was on our orders.')
   return 'finished'
  }
  s.lane++;s.fronts[s.lane]=2;s.services[s.lane]=1
  return 'next'
 }
 // Each instance is intentionally outside the save file. Restoration starts
 // with a fresh input sample, never with a backlog of real time to process.
 function meter(){
  let latest=-1
  return (s,stamp,dt,f)=>{
   if(!Number.isFinite(stamp)||stamp<=latest)return 0
   latest=stamp
   if(!Number.isFinite(dt)||dt<=0||dt>.250001||!f.live||f.hidden||f.paused||f.cinematic||f.photo||f.puzzle||f.tutorial||f.failed||s.over||s.hp<=0)return 0
   s.played+=dt
   if(!f.active||!f.battle)return 0
   let i=s.lane,v=s.elapsed[i]+dt
   s.elapsed[i]=v<MINIMUM&&MINIMUM-v<1e-7?MINIMUM:v
   return dt
  }
 }

 function valid(s){
  try{
   if(!s||s.schema!==SCHEMA||s.episode!==1||typeof s.over!=='boolean'||!Number.isInteger(s.lane)||s.lane<0||s.lane>7)return false
   if(!Array.isArray(s.axes)||s.axes.length!==3||!s.axes.every(n=>n===axis(n)))return false
   if(!Array.isArray(s.elapsed)||s.elapsed.length!==8||!s.elapsed.every(n=>Number.isFinite(n)&&n>=0))return false
   if(!Number.isFinite(s.played)||active(s)>s.played+.0001||!(s.hp>0&&s.hp<=100))return false
   if(!['x','y','z','yaw','pitch'].every(k=>Number.isFinite(s.start[k]))||atlas.nearest(s.start.x,s.start.z).reach>.8)return false
   if(![s.log,s.freed,s.journal,s.direct.last,s.recording,s.fronts,s.services,s.dispatch,s.remote,s.news,s.medals].every(Array.isArray))return false
   if(![s.roster,s.broken,s.scars,s.done,s.gear,s.direct,s.guards,s.waves,s.clues,s.optional,s.people,s.body,s.ledger,s.vehicles,s.evidence,s.progress].every(o=>o&&typeof o==='object'&&!Array.isArray(o)))return false
   if(!squad.every(([id,site])=>{
    let a=s.roster[id]
    return a.id===id&&Number.isFinite(a.hp)&&a.hp>=0&&a.hp<=100&&a.joined===!!s.done[site]&&Number.isFinite(a.morale)
   }))return false
   let unfinished=false
   for(let i=0;i<8;i++){
    if(i<s.lane&&s.elapsed[i]<MINIMUM||i>s.lane&&s.elapsed[i])return false
    for(let q of atlas.lanes[i]){
     if(s.done[q.id]){if(unfinished||i>s.lane)return false}
     else{if(i<s.lane)return false;unfinished=true}
    }
   }
   for(let p of puzzles){
    let a=s.puzzles[p.id]
    if(!['','solved','assisted'].includes(a.result)||!Array.isArray(a.input)||a.input.length>p.answer.length||!a.input.every(v=>p.choices.includes(v)))return false
    if(a.result&&(p.after>s.lane||p.after===s.lane&&!complete(s)||!s.clues[p.id]||
       a.result==='assisted'&&!a.help||a.result==='solved'&&p.answer.join()!==a.input.join()))return false
    if(!a.result&&p.after<s.lane)return false
   }
   if(s.escort&&(!atlas.byId[s.escort.from]||!atlas.byId[s.escort.to]||!Number.isFinite(s.escort.hp)))return false
   if(s.over&&(!allDone(s)||s.occupation!==10))return false
   return true
  }catch{return false}
 }
 // Two independent, complete records. setItem is atomic for each key in
 // localStorage. A failed write leaves the last valid generation untouched.
 function storage(db,key=SLOT,validate=valid,format='ECHO.01'){
  let fallback=null,warning=false
  function parse(text){
   if(!text||text.length>3200000)return null
   try{
    let v=JSON.parse(text,(k,x)=>{
     if(k==='__proto__'||k==='constructor'||k==='prototype')throw Error('Invalid key')
     return x
    })
    if(v.format!==format||!Number.isSafeInteger(v.generation)||!Number.isFinite(v.date)||!validate(v.data))return null
    return v
   }catch{return null}
  }
  function records(){
   try{
    return [0,1].map(slot=>({slot,v:parse(db?.getItem(key+'.'+slot))})).filter(o=>o.v).sort((a,b)=>b.v.generation-a.v.generation)
   }catch{warning=true;return []}
  }
  function read(){return parse(fallback)||records()[0]?.v||null}
  function pack(data,generation=1,tag='manual'){
   if(!validate(data))throw Error('Invalid campaign checkpoint')
   return JSON.stringify({format,generation,date:Date.now(),tag,data})
  }
  function write(s,tag='manual'){
   const list=records(),slot=list.length?1-list[0].slot:0
   let out=pack(s,1+Math.max(list[0]?.v.generation||0,parse(fallback)?.generation||0),tag)
   fallback=out
   try{
    db.setItem(key+'.'+slot,out)
    if(db.getItem(key+'.'+slot)!==out)throw Error('Checkpoint verification failed')
    fallback=null;warning=false;return true
   }catch{warning=true;return false}
  }
  return {write,parse,read,pack,records,failed:()=>warning}
 }
 // Narrative evaluation for the final debrief. Never unlock later modes from
 // a percentage, a stage timer, a single clue or an unfinished chapter.
 function conclusion(episodes){
  if(!Array.isArray(episodes)||!Array.from({length:15},(_,i)=>episodes.find(o=>o.episode===i+1&&o.completed&&o.combat>=TOTAL)).every(Boolean))return null
  const records=Array.from({length:15},(_,i)=>episodes.find(o=>o.episode===i+1&&o.completed&&o.combat>=TOTAL))
  const evidence=new Set(records.flatMap(o=>o.evidence||[]))
  const safe=records.reduce((v,o)=>v+(o.protected?1:0),0)
  if(['snowflake','betrayal','castle','red-dawn'].every(k=>evidence.has(k)))return 'red-dawn'
  return safe>=13&&records[14].liberated?'complete':safe>=8?'costly':'partial'
 }
 return {SCHEMA,MINIMUM,TOTAL,SLOT,difficulties,orders,squad,statuses,palette,characters,puzzles,copy,begin,profile,
  active,current,supplies,required,advance,allDone,enough,complete,meet,add,mark,roll,hint,clue,puzzleAction,meter,valid,storage,conclusion}
})(typeof ColdAtlas!=='undefined'?ColdAtlas:require('./atlas.js'))
if(typeof module!=='undefined'&&module.exports)module.exports=HavenRules

