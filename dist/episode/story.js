// The objective chain and all field interactions share a single interpreter
// on keyboard and touch. The compass and map query this same route.
function havenStory(G){
 const A=ColdAtlas,R=HavenRules,B=HavenBrief,p=c.position
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const l=(a,b)=>G.text(a,b)
 const stand=new V()
 const verbs={
  join:['التحق بالرفيق','Regroup'],rescue:['ساعد المصاب','Help survivor'],signal:['أرسل الإشارة','Send signal'],
  supply:['خذ المؤن','Collect stores'],read:['اقرأ الوثيقة','Read document'],power:['أعِد التشغيل','Restore power'],
  take:['استلم الوثائق','Collect papers'],escort:['ابدأ المرافقة','Escort'],
  armor:['ابدأ الحماية','Cover the road'],secure:['أمّن الطريق','Clear the road'],hold:['افتح الممر','Open route'],defend:['احمِ الانسحاب','Protect withdrawal']
 }
 const timings={join:0,rescue:2.75,supply:1.4,read:1.21,take:1.13,power:3.1,signal:1.81,escort:0,secure:24,hold:47,defend:65,armor:53}
 const isFight=q=>q&&['armor','secure','hold','defend'].includes(q.verb)
 const sectorGoal=s=>R.current(s)||A.lanes[s.lane][7]
 let plan=null,view=null,refreshAt=0,nearAt=-1,radioAt=0,approachAt=0,busyAction=null,levelAt=0,pending=false
 const inspected=new Map()
 function canUse(pt,range=2.91,height=1.24){
  if(!pt||gap(p,pt)>range||Math.abs(p.y-G.floor(pt)-1.4)>1.34)return false
  return G.line(p,stand.set(pt.x,G.floor(pt)+height,pt.z),true,.69)
 }
 function sidePoint(e){
  if(!e)return null
  const q=A.byId[e.site],h=inspected.get(e.id)
  if(h||!q)return h
  if(gap(q,p)>61)return {x:q.x-q.side*2.27,z:q.z+2.37}
  const at={x:q.x-q.side*2.27,z:q.z+2.37}
  const r=G.slip(at,3.84,.47)||G.slip(q,5.6,.386)||at
  inspected.set(e.id,{x:r.x,z:r.z})
  return inspected.get(e.id)
 }
 function note(type,value,priority=3){return {type,value,priority}}
 function interaction(){
  let st=G.state,q=R.current(st),ev=st.direct.event
  if(!run||G.busy())return null
  if(G.horizon?.riding)return G.horizon.offer()
  const wounded=G.cast.closestDown()
  if(wounded)return {type:'friend',text:l('أسعف ','Revive ')+G.crewName(wounded),a:wounded}
  let passenger=st.escort
  if(passenger?.down&&canUse(passenger,3.05,.73))return {type:'passenger',text:l('أسعف المصاب','Treat casualty')}
  if(G.training?.on)return G.training.offer()
  for(let o of solid)if(o.doorId&&!o.dead&&canUse(o.position,2.26,1.335)){
   let dx=o.position.x-p.x,dz=o.position.z-p.z
   if(dx*Math.sin(yaw)+dz*Math.cos(yaw)<.26)return {type:'door',text:l('افتح الباب','Open door'),o}
  }
  if(!busyAction&&q&&!isFight(q)&&!passenger&&canUse(q.focus,2.93)){
   let t=G.local(verbs[q.verb])
   const name=B.roles[q.id]
   if(q.verb==='join')t=l('نادِ ','Call ')+R.squad[q.order][G.prefs.lang==='en'?3:2]
   else if(q.id==='arms'&&!kit.rifle)t=l('خذ بندقية الغراب R-42','Take Raven R-42')
   else if(q.id==='cabin')t=l('خذ حقيبة الضابط','Take officer’s case')
   else if(name)t=(q.verb==='escort'?l('رافق ','Escort '):l('ساعد ','Help '))+G.local(name)
   return {type:'mission',text:t,q}
  }
  if(ev&&canUse(ev,3.86)&&!ev.working&&!['counter','flank','relief','spot'].includes(ev.id)){
   const e=B.incidents.find(o=>o.id===ev.id)
   return {type:'event',text:G.local(e.title),e}
  }
  const choices=[]
  for(let o of B.optional)if(!st.optional[o.id]?.done&&gap(A.byId[o.site],p)<23&&canUse(sidePoint(o),2.63,.99))choices.push(o)
  if(choices.length)return {type:'optional',text:G.local(choices[0].name),e:choices[0]}
  if(offer&&!kit.rifle)return {type:'weapon',text:l('خذ بندقية الغراب R-42','Take Raven R-42'),owner:offer.owner}
  for(let h of A.crates)if(!st.crates[h.id]&&canUse(h,2.32,.653))return {type:'crate',o:h,text:h.medical?l('مؤن وضمادات','Stores & dressings'):l('ذخيرة وقنابل','Ammunition & grenades')}
  if(G.horizon?.offer())return G.horizon.offer()
  return null
 }
 function adjustKit(factor,health=true,frag=true){
  const st=G.state,supply=R.supplies(st)*factor
  let n=carryLimit-totalAmmo(),pLevel=kit.rifle?12:32
  let pistol=Math.min(n,Math.ceil(pLevel*supply)),rifle=kit.rifle?Math.min(n-pistol,Math.ceil(57*supply)):0
  let grenades=frag?Math.min(12-kit.grenades,Math.ceil(supply*.93)):0
  let med=health?Math.min(5-st.gear.med,Math.ceil(supply*.73)):0
  kit.pistol+=pistol;kit.ak+=rifle;kit.grenades+=grenades;st.gear.med+=med
  if(health){
   G.cast.medicate(14)
   for(let a of Object.values(st.roster))if(a.joined&&!a.down)a.hp=Math.min(100,a.hp+19)
   for(const k of ['cloth','water','ration'])st.gear[k]=Math.min(6,st.gear[k]+1)
  }
  if(pistol+rifle>0)pickupNoise('ammo')
  if(grenades)pickupNoise('frag')
  const parts=[]
  for(const [v,ar,en] of [[pistol+rifle,'طلقة','rounds'],[grenades,'قنبلة','grenade'],[med,'ضماد','dressing']])if(v)parts.push('+'+v+' '+l(ar,en))
  if(parts.length)kitNote(parts.join('  ·  '),2.8)
  return pistol+rifle+grenades+med
 }
 function rifle(){
  if(kit.rifle)return
  kit.rifle=true
  let n=Math.min(carryLimit-totalAmmo(),Math.ceil(48*R.supplies(G.state)))
  kit.ak+=n
  stored=Math.min(AK.capacity,kit.ak);kit.ak-=stored
  makeRoomForPickup();clip('stock',.44);clip('cCatch',.68,.21,1,.13);clip('fabric',.44,-.31,1,.05)
  if(sidearm&&stored)changeWeapon(false)
 }
 function useGear(type){
  const st=G.state,b=st.body,o=st.gear
  if(!o[type]){G.notice(l('لا توجد مؤن كافية','Out of supplies'));return}
  if(type==='med'){
   if(hp>=95&&b.injury<.08){G.notice(l('لا تحتاج ضماداً الآن','No dressing needed'));return}
   G.cast.medicate(47)
  }else if(type==='water'){b.thirst=0;b.stamina=Math.min(1,b.stamina+.31)}
  else if(type==='ration'){b.hunger=0;b.cold*=.62;b.stamina=1}
  else if(type==='cloth'){b.dirt=0;b.wet*=.18;b.cold*=.31}
  else return
  o[type]--
  clip('ep_rustle',.53)
  G.notice(l('استخدمت من المؤن','Field kit used'))
  G.input()
 }
 function storyMemory(st,q){
  st.seen[q.id]=true
  if(q.verb==='join')G.cast.join(q)
  else if(q.verb==='rescue'||q.verb==='escort'){
   st.freed.push(q.id);st.rescue[q.id]='safe'
   const name=B.roles[q.id]||[q.name,q.english]
   st.civil[q.id]={name,status:'safe',evacuated:Math.round(G.time)}
   R.add(st,'civil/'+q.id,q.id,name[0]+' · آمن',name[1]+' · safe')
   if(q.id==='water')R.meet(st,'lea','water',1)
   if(q.id==='west')G.speech.later('m5',null,6)
   if(q.id==='engine')G.speech.later('j05',null,6)
   if(q.id==='gallery'&&st.optional.letter?.done)G.speech.later('m20',null,6)
   clip('ep_rustle',.4)
  }else if(q.verb==='supply'){
   if(q.id==='arms')rifle()
   adjustKit(1.5,true,true)
  }else if(q.verb==='power'||q.verb==='signal'){
   st.noPower=false;st.signalDown=false
   clip('ep_fuse',.55);clip('ep_dial',.39,.21,1,.36)
   st.services[q.lane]=Math.min(3,st.services[q.lane]+1)
  }
  const text=B.archives[q.id]
  if(text){st.evidence[q.id]=true;R.add(st,'archive/'+q.id,q.id,...text);clip('ep_paper',.68)}
  if(q.id==='refuge'&&st.optional.doctor?.done)adjustKit(.73,true,false)
  if(q.id==='train'){st.vehicles.firstTrain='departed';G.horizon?.depart('train')}
  if(q.id==='slipway'){st.vehicles.rescueBoat='departed';G.horizon?.depart('boat')}
  if(q.id==='span')st.vehicles.secondTrain='stopped'
  if(q.id==='case')st.choices.caseFound=true
  if(q.id==='hall')st.choices.ledger=true
  if(q.verb==='defend')adjustKit(.82,true,false)
  const mark=st.lane+'-'+q.id
  G.capture?.record('objective',mark)
 }
 function finishObjective(q){
  const st=G.state
  if(q!==R.current(st)||st.over||st.escort)return false
  storyMemory(st,q)
  if(!R.mark(st,q))return false
  st.progress[q.id]=1
  st.direct.eventAt=Math.min(st.direct.eventAt,st.played+17)
  G.notice(q.name&&G.text('تمّ  ·  '+q.name,'Secured  ·  '+q.english),2.67,'good')
  clip('ep_pencil',.279,0,1.1)
  G.cast.refreshPeople();G.ui?.refresh()
  view=plan=null;refreshAt=0;busyAction=null
  G.save('objective')
  if(!R.current(st)&&!R.enough(st)){
   st.direct.eventAt=st.played+1.7;st.direct.waveAt=st.played+2
   G.notice(l('غطِّ الإجلاء واستجب للنداءات','Protect the evacuation and answer calls'),4.54)
  }
  return true
 }
 function taskProgress(q){
  let st=G.state
  return st.done[q.id]?1:st.progress[q.id]||0
 }
 function beginAction(q){
  const st=G.state
  if(q.verb==='escort'){G.cast.startEscort(q);view=plan=null;G.save('escort');return}
  const time=timings[q.verb]
  if(time>0){
   busyAction={q,duration:time}
   clip(q.verb==='take'||q.verb==='read'?'ep_paper':q.verb==='power'?'ep_chain':'ep_rustle',.47)
  }else finishObjective(q)
 }
 function takeOptional(item,choice){
  const st=G.state,id=item.id
  if(st.optional[id]?.done)return
  if(choice==='later'){
   st.optional[id]={paused:true}
   G.resumeOverlay()
   return
  }
  st.optional[id]={done:true,choice,at:Math.floor(G.time)}
  st.choices[id]=choice
  st.evidence[id]=true
  let text=item.out.slice()
  if(id==='bag'){st.gear.med=Math.min(5,st.gear.med+2);st.roster.reed.relationship+=2}
  if(id==='lamp')st.services[1]=3
  if(id==='manifest')st.gear.cloth=Math.min(6,st.gear.cloth+2)
  if(id==='doctor')st.services[2]=2
  if(id==='witness'){
   R.meet(st,'otto','port',choice==='report'?2:1)
   if(choice==='silence'){
    text=['احتفظت بسرّ أوتو ولم تبثّ اسمه. بقيت الورقة في الدفتر.','You kept Otto’s confidence. His note stays in your journal.']
    st.people.otto.status='sheltered'
   }else st.people.otto.status='contact'
  }
  if(id==='watch')st.roster.daniel.relationship++
  if(id==='letter'||id==='crew')R.meet(st,'lea',item.site,2)
  if(id==='box')st.roster.miller.relationship+=2
  if(id==='log')st.freed.push('watchA','watchB')
  R.add(st,'optional/'+id,item.site,item.name[0]+' · '+text[0],item.name[1]+' · '+text[1],id==='witness'?0:1)
  G.resumeOverlay()
  if(st.pin===id)st.pin=null
  clip('ep_pencil',.55)
  G.speech.later(choice==='silence'?'talk4':item.cue,null,6)
  G.notice(G.local(text),4.66,'good')
  G.cast.refreshPeople();G.save('optional')
 }

 function perform(){
  if(G.busy()||!run)return true
  G.input()
  const a=interaction(),st=G.state
  if(!a)return false
  if(!kitFree()&&!G.horizon?.riding)return true
  held=queued=false
  switch(a.type){
   case 'friend':G.cast.revive(a.a,'alex');break
   case 'passenger':G.cast.rescueEscort();break
   case 'mission':beginAction(a.q);break
   case 'event':G.director.useEvent();break
   case 'weapon':if(pickupWeapon(a.owner))kitNote(l('بندقية الغراب','Raven rifle')+'  R-42');break
   case 'door':openDoor(a.o);break
   case 'optional':G.show('optional',a.e.id);break
   case 'crate':
    if(adjustKit(a.o.medical?1:1.34,!!a.o.medical,true)>0){
     st.crates[a.o.id]=1;G.land.invalidate()
    }else G.notice(l('الحقيبة ممتلئة','Pack full'))
    break
   case 'drill':G.training.use();break
   case 'mount':G.horizon.use(a);break
  }
  return true
 }
 function openDoor(o){
  if(o.dead)return
  const q=A.byId[o.doorId],side=q.side,pt=o.position
  G.state.broken[o.key]='open'
  // The open leaf has its own hinge animation and retains its angle across
  // a streamed cell reload. Broken panels use the wood sound instead.
  const old={x:pt.x,z:pt.z,r:o.scale.z*.5}
  o.dead=true;o.opening={...old,at:clock,side}
  const i=solid.indexOf(o);if(i>=0)solid.splice(i,1)
  G.doors.push(o);located('ep_chain',pt,.246,1.34);G.noise(pt,9.55)
 }
 function doors(){
  for(let j=G.doors.length-1;j>=0;j--){
   const o=G.doors[j],a=o.opening
   if(!o.parent){G.doors.splice(j,1);continue}
   const t=ease(clock-a.at,0,.69),arc=t*1.496
   o.rotation.y=arc*a.side
   o.position.x=a.x+a.side*a.r*Math.sin(arc);o.position.z=a.z-a.r*(1-Math.cos(arc))
   o.updateMatrixWorld(true)
   if(t>=1)G.doors.splice(j,1)
  }
 }
 function updateGoal(dt){
  const st=G.state,q=R.current(st),esc=st.escort
  if(!q||G.busy())return
  let h=gap(q.focus,p)
  if(!st.seen[q.id]&&h<47){
   st.seen[q.id]=true
   if(q.verb==='armor')G.horizon?.send('armour',q)
   if(q.id==='train')G.horizon?.send('train',q)
   if(q.id==='crossing')G.horizon?.send('ambulance',q)
   if(q.id==='slip')G.horizon?.send('boat',q)
   if(q.id==='wall'||q.id==='dock')G.horizon?.send('flyover',q)
   if(q.id==='span')G.horizon?.send('second',q)
   if(q.id==='exit'||q.id==='avenue')G.horizon?.send('coach',q)
   if(q.id==='gate'||q.id==='centre'||q.id==='approach')G.director.alarm(q.z,11)
   if(q.id==='flats'||q.id==='exchange'||q.id==='lantern')st.noPower=true
   if(q.id==='watch')R.meet(st,'krauss','watch')
  }
  if(!st.chatter['enter/'+q.id]&&h<42&&clock>=radioAt&&clock>approachAt){
   st.chatter['enter/'+q.id]=1
   if(q.entry)G.speech.later(q.entry,null,7,.31)
   radioAt=clock+3
   if(q.lane===0&&q.order===0&&!st.alarm)G.director.alarm(q.z,10)
  }
  if(esc){
   const destination=A.byId[esc.to]
   if(!esc.down&&gap(p,destination)<10.71&&gap(esc,destination)<13.63&&gap(esc,p)<8){
    st.escort=null;finishObjective(q)
   }
   return
  }
  if(busyAction){
   const b=busyAction
   if(b.q!==q||!canUse(q.focus,3.94)){busyAction=null;return}
   st.progress[q.id]=taskProgress(q)+dt/b.duration
   if(st.progress[q.id]>=1)finishObjective(q)
   return
  }
  if(!isFight(q))return
  // Enter and defend either the barricade or its immediate cover. Avoid
  // hunting a last off-map soldier. Losing sight pauses clearance, not time
  // already spent keeping the evacuation route open.
  const radius=q.kind==='deck'?16.21:q.verb==='secure'?14.4:18.2
  if(h>radius||Math.abs(G.floor(q.focus)-G.floor(p))>2||!G.activity)return
  const hostiles=G.enemiesNear(q.x,q.z,14).filter(a=>a.visibleTarget||a.alert||G.line(p,stand.set(a.position.x,a.position.y+1.28,a.position.z),true))
  const blocked=hostiles.some(a=>gap(a.position,p)<5.9)&&hostiles.length>2
  if(!st.touched[q.id]){
   st.touched[q.id]=true;st.direct.waveAt=Math.min(st.direct.waveAt,st.played+2.4)
   G.director.deploy(st,true)
  }
  if(blocked)return
  let rate=G.inBattle?1:!hostiles.length?1.46:.32
  if(q.verb==='secure'&&!hostiles.length)rate=3.24
  if(q.verb==='armor'&&st.vehicles['armour/'+q.id]==='disabled')rate=3
  st.progress[q.id]=Math.min(1,taskProgress(q)+dt*rate/timings[q.verb])
  if(st.progress[q.id]>=1&&(q.verb!=='secure'||hostiles.length===0||!G.enemiesNear(q.x,q.z,8.2).length)){
   if(q.verb==='armor')G.horizon?.release('armour')
   finishObjective(q)
  }
 }
 function locate(full=false){
  if(G.training?.on)return G.training.locate()
  const st=G.state,next=R.current(st),m=st.direct.event
  const target=st.escort?A.byId[st.escort.to]:sectorGoal(st)
  if(!full&&view&&clock<refreshAt&&target===view.original)return view
  let goal=target,point=target.focus,kind='story',label=l(goal.name,goal.english)
  const partner=G.cast.wounded()[0]
  const choice=B.optional.find(o=>o.id===st.pin&&!st.optional[o.id]?.done)
  if(partner){point=partner.position;goal=A.nearest(p.x,p.z).e.a;kind='wounded';label=G.crewName(partner)}
  else if(st.escort&&(st.escort.down||gap(st.escort,p)>15)){
   point=st.escort;kind='passenger';label=G.local(B.roles[st.escort.from]);goal=A.byId[st.escort.from]
  }else if(choice&&!st.escort){
   goal=A.byId[choice.site];point=sidePoint(choice);kind='optional';label=G.local(choice.name)
  }else if(m&&(!next||st.incidentPin)&&!st.escort){
   goal=A.nearest(m.x,m.z).e.a;point=m;kind='event';label=G.local(B.incidents.find(e=>e.id===m.id).title)
  }else if(!next){
   const threat=G.enemiesNear(p.x,p.z,49).filter(a=>a.alert).sort((a,b)=>gap(a.position,p)-gap(b.position,p))[0]
   if(threat){point=threat.position;kind='defend';label=l('غطِّ الإجلاء','Cover the evacuation')}
   else{kind='defend';point=goal.focus;label=l('احمِ خط الانسحاب','Protect the withdrawal')}
  }
  if(!plan||plan.site!==goal)plan=A.buildPlan(goal,true)
  const walk=A.guide(p,plan,11.21,full)
  const direct=gap(p,point)
  if((point!==goal.focus||direct<20)&&(!A.onBridge(p.x,p.z)||goal.kind!=='deck')&&(direct<39||kind==='event'||kind==='wounded'||kind==='defend')){
   walk.ahead=point;walk.distance=direct;walk.route=[{x:p.x,z:p.z},point]
  }
  if(kind==='story'&&goal.room&&direct<18&&!G.room(p.x,p.z)&&!canUse(point,9,1.34)){
   const latch=solid.find(o=>o.doorId===goal.id&&!o.dead)
   if(latch)walk.ahead=latch.position
   else walk.ahead={x:goal.x+goal.side*3.7,z:goal.z}
  }
  // A missed landing is recoverable from the far end as well.
  let result={...walk,point,kind,site:goal,original:target,label,raw:direct,progress:next?taskProgress(next):0}
  if(!full){view=result;refreshAt=clock+.16}
  return result
 }
 function transition(){
  const st=G.state
  if(G.training?.on||G.busy()||pending||!R.complete(st)||G.failure)return
  const previous=st.lane,result=R.advance(st)
  if(result==='locked'){
   if(clock>levelAt){G.notice(l('أسعف أفراد الفرقة قبل الانسحاب','Treat the squad before withdrawing'));levelAt=clock+7}
   return
  }
  pending=true
  if(result==='puzzle'){
   G.save('puzzle')
   G.show('puzzle',R.required(st).id)
   return
  }
  st.pin=null;st.incidentPin=false
  G.horizon?.marker(null);G.cast.refreshPeople();G.ui?.refresh()
  G.save(result==='finished'?'finished':'sector')
  if(result==='finished')G.commitResult()
  G.film.transition(previous,result==='finished')
 }
 function answer(act){
  let st=G.state,problem=R.required(st)
  if(!problem)return false
  const status=R.puzzleAction(st,problem.id,act)
  if(!status)return false
  G.save('puzzle')
  if(['solved','assisted'].includes(status)){
   G.resumeOverlay();pending=false
   clip('ep_chain',.42)
   transition()
  }else{
   G.ui.puzzle(problem,status)
  }
  return true
 }
 function reset(){
  G.doors=[];inspected.clear()
  view=plan=null;pending=false;busyAction=null;levelAt=nearAt=refreshAt=0
  approachAt=clock+1;radioAt=clock+1
 }
 function tick(dt){
  if(G.busy())return
  doors()
  if(G.training?.on){G.training.tick(dt);return}
  if(clock>=nearAt){
   nearAt=clock+.52
   for(let site of A.goals)if(site.lane<=G.state.lane&&gap(site,p)<33)G.state.scanned['street/'+site.id]=true
  }
  updateGoal(dt)
  transition()
 }
 G.perform=perform;G.supply=adjustKit
 G.story={tick,reset,interaction,takeOptional,beginAction,taskProgress,finishObjective,locate,sidePoint,answer,transition,useGear,rifle,isFight,canUse,verbs,
  resetTransition(){pending=false;view=plan=null;busyAction=null;radioAt=clock+1.86},
  get action(){return busyAction}}
}
