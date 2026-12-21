// Optional systems on ECHO's existing levels. A new page never launches a
// separate world, advances episode timers or changes the starting weapon.
function nativeRange(){
 const C=EchoRange,F=FieldSim,R=HavenRules,p=c.position
 let db=null
 try{db=window.localStorage}catch{}
 const G={native:true,db,active:false,restoring:false,overlay:null,detail:null,weather:null,hideHands:false,
  photograph:false,replaying:false,time:0,state:F.fresh(),failure:null,protectedUntil:0,activity:false,
  places:C.sites.map(q=>[q.id,q.name,q.english]),get endless(){return G.state.mode==='endless'}}
 let route=[],starting=false,nextSave=0,saveAt=null,previousMap='',previousStage=-1,updateAt=0,lastMenu=0
 const slots=Object.fromEntries(['field','endless'].map(k=>[k,{manual:C.slot(db,k,'manual'),auto:C.slot(db,k)}]))
 const title=$('titleText').textContent,caption=$('goal').textContent,port=$('start').textContent
 G.busy=()=>!run||!!G.overlay||G.photograph||!!G.failure
 G.latest=(name='field',slot='auto')=>slots[name]?.[slot]?.read()
 havenPersonal(G)
 const L=G.text
 valleyRadio(G)
 havenReceiver(G)
 havenCast(G)
 havenEffects(G)
 havenTraffic(G)
 fieldOperations(G)
 rangeWorld(G)
 fieldCapture(G)
 havenDrill(G)
 fieldInterface(G)
 fieldInput(G,()=>starting)
 G.markLimit=touch?56:88
 G.scar=kind=>kind==='metal'?metalScar:stoneScar
 if(typeof rangeLook==='function')rangeLook(G)
 G.notice=G.ui.notify
 G.direction=G.ui.direction
 G.notifyMenu=()=>{
  const rec=G.latest()
  const b=$('rangeContinue')
  b.hidden=!rec||mode==='lost'||!!G.overlay
  if(rec)b.title=L('تابع من ','Continue from ')+G.local(G.places[rec.data.lane].slice(1))
 }
 function release(){
  G.touchInput?.reset()
  held=queued=false;keys={};last=padId=null;jx=jy=0
  $('stick').style.transform='';focusGun(false)
  if(document.pointerLockElement)try{document.exitPointerLock?.()}catch{}
 }
 G.show=(page,detail=null,replace=false)=>{
  if(starting||entering||graphicsLost)return
  if(!replace&&page!==G.overlay)route.push([G.overlay,G.detail])
  if(run&&!G.overlay){release();G.voice.reset()}
  $('menu').inert=true
  G.overlay=page;G.detail=detail
  G.ui.open(page,detail)
 }
 function close(){
  G.overlay=G.detail=null;route=[]
  G.ui.close();$('menu').inert=false
  $('hud').style.display=run?'block':'none'
  $('menu').style.display=run?'none':'flex'
 }
 G.back=()=>{
  if(starting)return
  if(G.photograph)return G.capture.stop()
  const prev=route.pop()
  if(prev?.[0])G.show(prev[0],prev[1],true)
  else if(run)G.resume()
  else{close();G.notifyMenu()}
 }
 G.resume=()=>{
  if(!run||G.failure||graphicsLost)return
  if(G.photograph)G.capture.stop(false)
  close();G.setPreferences()
  if(ctx?.state!=='running')try{awaken()}catch{}
  audioFrame();G.speech.mix();lockView()
 }
 G.pause=()=>{
  if(!run)return
  if(G.photograph)G.capture.stop()
  if(!G.overlay)G.show('pause')
 }
 G.queueSave=()=>{if(!G.training.on&&saveAt===null)saveAt=G.state.played+.34}
 G.snapshot=()=>{
  G.cast.save();G.horizon.remember()
  C.snapshot(G.state)
  return G.state
 }
 G.save=(reason='manual')=>{
  const st=G.state,manual=reason==='manual',show=manual||reason==='leave'||reason==='export'
  if(!G.active||G.training.on||G.failure||hp<=0||G.photograph||G.replaying)return false
  if(G.cast.wounded().length){
   if(show)G.ui.alert(L('أسعف أفراد الفرقة قبل الحفظ','Help your squad before saving'))
   return false
  }
  try{
   G.snapshot();st.lastSave=st.played
   const ok=slots[st.mode].auto.write(st,reason)
   const durable=manual?slots[st.mode].manual.write(st,reason)&&ok:ok
   nextSave=st.played+G.level.save;saveAt=null
   if(durable||show||reason==='start')G.ui.saved(reason,durable)
   return durable
  }catch(e){
   console.error('ECHO checkpoint',e)
   G.ui.alert(L('تعذّر الحفظ. بقيت النقطة السابقة سليمة.','Save failed. The previous checkpoint is intact.'))
   nextSave=st.played+15;saveAt=null
   return false
  }
 }
 G.download=(blob,name)=>{
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 G.exportSave=(name,which='auto')=>{
  if(G.active&&!G.failure&&which==='auto'&&name===G.state.mode)G.save('export')
  const rec=G.latest(name,which)
  if(rec)G.download(new Blob([JSON.stringify(rec)],{type:'application/json'}),'echo-'+name+'-'+which+'.save.json')
 }
 G.importSave=async file=>{
  if(!file||run)return
  let rec
  try{
   if(file.size<3200000){
    const t=await file.text()
    rec=slots.field.auto.parse(t)||slots.endless.auto.parse(t)
   }
  }catch{}
  if(!rec)return G.ui.alert(L('اختَر ملف حفظ صالحاً لخرائط صدى','Choose a valid ECHO map save'))
  if(!run)G.show('confirmImport',rec)
 }
 G.acceptImport=rec=>{
  if(run||!C.valid(rec?.data))return
  const ok=slots[rec.data.mode].auto.write(rec.data,'import')
  close();G.notifyMenu();G.ui.saved('manual',ok)
 }
 function resetRanges(){
  G.capture.stop(false);G.capture.reset();G.training.stop();G.cast.clear()
  G.voice.reset();G.ambient.visible=false;G.hideHands=false
  G.active=false;run=false
  G.state.vehicles={};G.state.direct.event=null;G.flagSpot=null;G.horizon.reset()
  G.stopLook?.()
 }
 G.home=save=>{
  if(starting)return
  if(save&&G.active&&!G.training.on&&!G.failure&&!G.save('leave'))return
  release();resetRanges()
  G.failure=null;mode='intro'
  $('campaign').hidden=$('district').hidden=false;$('retry').hidden=true
  $('titleText').textContent=title;$('goal').textContent=caption;$('start').textContent=port
  close();G.notifyMenu();enterWoods();prev=0
 }
 G.beforeFinish=state=>{
  if(state==='pause'){G.pause();return true}
  if(state==='lost'&&G.training.on){hp=100;return true}
  if(state==='won'){
   G.field.liberate(G.state.lane)
   G.state.field.finished=true
  }
  return false
 }
 G.afterFinish=state=>{
  if(!G.active)return
  G.touchInput?.reset()
  G.voice.reset();G.active=false;G.capture.stop(false)
  $('rangeContinue').hidden=true
  if(state==='lost'&&G.latest(G.state.mode))$('start').textContent='من آخر نقطة حفظ'
  if(state==='won')$('start').textContent='المرفأ مباشرة'
  $('campaign').hidden=$('district').hidden=false
 }
 G.fail=(why,name)=>{
  if(!G.active||G.failure||G.training.on)return
  G.failure={why,name}
  finish('lost')
  $('goal').textContent=name+' · '+L('فقدت أحد أفراد الفرقة','Squad member lost')
 }
 function startAt(index){
  const q=C.sites[index]
  citySave=groveSave=groveStep=cityStep=checkpoint=stage=hold=0
  if(q.entry==='campaign'){
   if(index===1)groveSave=1
   enterWoods(index===1)
  }else if(q.entry==='district'){
   if(index===4)citySave=2
   enterDistrict(index===4)
   if(index===3&&!G.restoring){
    smash(cityDoor(),cityDoor().position,4)
    c.position.set(q.x,1.62,q.z);cityStep=1;noticeUntil=0
   }
  }else{
   if(city)switchDistrict(false)
   setup(index-5,false)
  }
  if(G.training.on)clearTroops()
 }
 function clearTimers(){
  G.ui.resetClock()
  G.userActiveUntil=-1;G.lastSquadShot=G.lastEnemyShot=G.lastPlayerShot=G.lastBattle=-100
  G.inBattle=G.activity=false;G.strength=0;G.protectedUntil=clock+(G.restoring?2.6:.4)
  updateAt=0
 }
 function worldChanged(st){
  G.cast.save()
  G.vitals.reset()
  for(const a of Object.values(st.roster)){a.halted=null;a.at=null}
  st.post=null;st.order=2;st.vehicles={}
  G.horizon.reset();G.cast.restore();G.ambient.reset();G.capture.reset()
  G.voice.cut();G.speech.clear();clearTimers()
 }
 function prepare(st,restored=false,moving=false){
  release()
  if(G.active||G.failure||mode==='won'||mode==='lost')resetRanges()
  close()
  G.state=st;G.level=R.profile(st);G.failure=null;G.time=R.active(st)
  G.restoring=restored;G.active=true
  G.vitals.reset();G.setPreferences();G.weather=F.weather(st)
  if(st.mode==='drill')G.training.begin()
  savedKit=null
  startAt(st.lane)
  if(restored)C.restore(st)
  else{
   if(moving&&st.inventory){
    savedKit=R.copy(st.inventory);issueKit(true);hp=st.hp
   }else{
    kit.pistol=Math.round(36*G.level.supply);kit.grenades=Math.round(3*G.level.supply)
   }
   G.field.balance()
  }
  clearTimers();G.restoring=false
  G.field.nextSector(st.lane)
  previousMap=woods?'campaign':city?'district':'start';previousStage=stage
  G.ambient.visible=true;G.ambient.reset();G.horizon.reset();G.cast.restore();G.capture.reset()
  if(G.training.on)G.training.ready()
  G.hideHands=G.horizon.riding||!G.prefs.hands
  G.horizon.update(0);G.ambient.tick(.016)
  G.ui.refresh()
  mode='play';run=true;close()
  nextSave=st.played+G.level.save;saveAt=null
  G.ui.hud(0);audioFrame();clip('receiver',.27);lockView()
  if(!G.training.on){
   if(restored)G.notice(L('استُعيدت نقطة الحفظ','Checkpoint restored'),1.6)
   else G.save(moving?'travel':'start')
  }
  if(extraReel&&!coldBank&&!extraReel.retry)loadReel(extraReel)
 }
 function error(e){
  console.error('ECHO start',e);starting=false
  G.home();G.ui.alert(L('تعثّر تشغيل المهمة. أعد المحاولة.','Mission failed to load. Please retry.'))
 }
 G.start=(name,rec=null,index=G.prefs.area)=>{
  if(starting||entering||run||graphicsLost)return
  if(demo)silenceDemo()
  if(rec&&(!C.valid(rec.data)||rec.data.mode!==name))return G.ui.alert(L('نقطة الحفظ غير صالحة','Invalid checkpoint'))
  if(!C.sites[index])index=0
  const st=rec?R.copy(rec.data):C.fresh(name,G.prefs,index,Math.floor(rand()*4294967296))
  starting=true
  const withSheet=!!G.overlay
  if(withSheet)G.ui.starting(true)
  let launched=false
  const launch=()=>{
   launched=true;starting=false
   if(withSheet)G.ui.starting(false)
   try{prepare(st,!!rec)}catch(e){error(e)}
  }
  return Promise.resolve(whenReady(launch)).then(()=>{
   if(launched)return
   starting=false
   if(withSheet)G.ui.starting(false)
   if(!document.hidden&&withSheet)G.ui.alert(L('اضغط مجدداً لتشغيل الصوت','Tap again to start audio'))
  },error)
 }
 G.continue=()=>{
  const rec=G.latest()
  if(rec)return G.start('field',rec)
 }
 G.restart=rec=>{
  if(!rec||!C.valid(rec.data))return
  try{prepare(R.copy(rec.data),true)}catch(e){error(e)}
 }
 G.launch=id=>{
  if(mode==='lost'&&id==='start'){
   const rec=G.latest(G.state.mode)
   if(rec)return G.start(G.state.mode,rec)
  }
  return G.start('field',null,id==='campaign'?0:id==='district'?2:5)
 }
 G.travel=i=>{
  if(!G.endless||!C.sites[i]||G.horizon.riding||G.photograph||!G.active)return
  if(G.cast.wounded().length)return G.ui.alert(L('أسعف المصاب أولاً','Help the wounded first'))
  const st=R.copy(G.snapshot())
  C.visit(st,i);st.direct.event=null;st.vehicles={};st.noPower=st.signalDown=false
  st.post=null;st.order=2;st.field.focus='zone'
  for(const a of Object.values(st.roster))a.at=a.halted=null
  try{prepare(st,false,true)}catch(e){error(e)}
 }
 G.beforeStep=dt=>G.busy()||dt<=0
 G.skipObjectives=()=>G.endless||G.training.on
 G.step=dt=>{
  if(G.busy())return
  const st=G.state
  const map=woods?'campaign':city?'district':'start'
  const i=C.sector(),changed=map!==previousMap
  if(!G.skipObjectives()&&i!==st.lane)G.field.nextSector(i,true)
  if(changed){
   previousMap=map;worldChanged(st);G.queueSave()
  }
  if(stage!==previousStage){
   previousStage=stage;G.queueSave()
  }
  if(G.skipObjectives()){
   marker.visible=false
   if(woods)forestLight(dt)
   else if(city)districtLight(dt,inside(p.z))
   else G.portLight?.(dt)
  }
  G.field.update(dt)
  if(clock>=updateAt){G.weather=F.weather(st);updateAt=clock+.24}
  G.ambient.tick(dt);G.vitals.tick(dt)
  if(G.training.on)G.training.tick(dt)
  else{
   if(st.field.squad||st.direct.event||G.cast.guests.size)G.cast.tick(dt)
   if(!run)return
   G.horizon.update(dt)
   if(coldBank)G.speech.mix()
   if(G.prefs.score>0)G.voice.score()
   if(saveAt!==null&&st.played>=saveAt){
    saveAt=null
    if(!G.save('objective')&&G.cast.wounded().length)saveAt=st.played+4
   }
   if(st.played>=nextSave){nextSave=st.played+12;G.save('auto')}
  }
 }
 G.hud=(compass,lesson)=>{
  const st=G.state,drill=G.training.on
  $('hud').classList.toggle('ride',G.horizon.riding)
  const bearing=$('bearing'),node=$('use'),v=G.field.interaction()
  const show=!!(drill||G.endless||st.direct.event||G.cast.wounded().length||compass||st.field.focus==='desk')
  bearing.hidden=!show
  if(show){
   const t=G.field.locate(),q=t.point
   const angle=Math.atan2(q.x-p.x,p.z-q.z)+yaw
   const arrow=Math.abs(Math.sin(angle))>.44?(Math.sin(angle)>0?'▶':'◀'):Math.cos(angle)>0?'▲':'▼'
   const extra=drill?lesson:st.direct.event?t.label+' · '+Math.max(0,Math.ceil(st.direct.event.expires-st.played))+'s':t.label
   bearing.textContent=arrow+'  '+extra+'  ·  '+Math.ceil(t.distance)+' '+L('م','m')
   if(drill){
    $('note').textContent=t.label
    $('info').textContent=L('تدريب الغابة','Forest drill')
    $('progress').textContent=(1+G.training.step)+' / '+G.training.size
   }else if(G.endless){
    $('info').textContent='✚ '+hp+'  |  '+G.local(G.places[st.lane].slice(1))
    $('note').textContent=L('الحرب المستمرة','Endless war')+' · '+G.local(R.statuses[st.fronts[st.lane]])
    $('progress').textContent=L('الدوريات','Patrols')+' '+st.field.round+'  ·  '+L('المتبقي','Remaining')+' '+bots.length
   }
  }
  if(G.horizon.riding)$('progress').textContent=G.horizon.kmh+' km/h'
  if(v){
   node.hidden=false;node.setAttribute('aria-disabled',String(!kitFree()&&v.type!=='mount'))
   $('actionText').textContent=v.text
  }else if(!offer)node.hidden=true
  if(!G.prefs.tips&&clock>=pickupUntil)$('pickup').textContent=''
 }
 G.frame=(t,dt)=>{
  if(G.photograph){G.capture.frame(dt);return true}
  if(G.overlay||document.hidden)return true
  if(!run){
   if(t-lastMenu<(touch?65:39))return true
   lastMenu=t
  }
  return false
 }
 G.present=dt=>{
  if(G.overlay)return true
  if(run){G.ui.hud(dt);G.capture.tick(dt)}
  return false
 }
 G.draw=dt=>{
  if(!G.active)return
  G.hideHands=!G.prefs.hands||G.horizon.riding
  G.ambient.draw();G.horizon.draw()
  if(G.prefs.noFlash){flash.visible=jet.visible=false;flashLight.intensity=flare.intensity=0}
  G.drawLook?.(dt)
 }
 G.init=()=>{
  G.touchInput=rangeTouch(G)
  rangeViewport(G)
  G.ui.init();G.setPreferences();G.notifyMenu()
  let lastHide=-Infinity
  const background=()=>{
   const now=performance.now()
   if(now-lastHide<350)return
   lastHide=now
   if(run&&!G.training.on&&!G.photograph&&!G.failure&&hp>0&&!G.cast.wounded().length)G.save('background')
   G.pause()
  }
  window.addEventListener('pagehide',background)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
  document.addEventListener('pointerlockchange',()=>{
   if(!touch&&!document.pointerLockElement&&run&&!G.busy())G.pause()
  })
  // Warm the optional reel only after the render-critical original audio.
  Promise.all(reels.map(r=>r.loading)).then(()=>{if(readyAudio()&&extraReel&&!coldBank&&!extraReel.retry)loadReel(extraReel)})
 }
 return G
}
if(!fieldOnly&&$('rangePanels')){
 rangeSystems=nativeRange()
 rangeSystems.init()
}
