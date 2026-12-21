// Game lifecycle. V37 remains playable at training.html, with the same
// legacy library of clips, ballistics and supported touch gestures.
function createCampaign(){
 const A=ColdAtlas,R=HavenRules,S=HavenSettings
 let db=null
 try{db=window.localStorage}catch{}
 const G={db,state:R.begin(),time:0,weather:null,assist:0,overlay:'home',detail:null,previous:'home',hideHands:false,
   failure:null,photograph:false,replaying:false,linksOpen(){return true},active:false,
   checkpoint:R.storage(db),archive:R.storage(db,'echo.black-winter.complete'),solo:R.storage(db,'echo.black-winter.run')}
 const p=c.position
 let saved=null,session=null,lastManual=-10,lastBody=0,visible=true,started=false,originPage='home',reserveMemory=null
 let restoreRequested=0,gameReady=false,quitting=false,serial=0,skipAt=0,heldSave=false,bufferTime=0
 havenPersonal(G)
 mountainPass(G)
 valleyPhysics(G)
 winterPatrol(G)
 valleyRadio(G)
 havenReceiver(G)
 havenCast(G)
 portDirector(G)
 havenStory(G)
 havenEffects(G)
 havenTraffic(G)
 havenPeriod(G)
 havenCapture(G)
 havenCinema(G)
 havenDrill(G)
 havenInterface(G)
 G.busy=()=>!run||!!G.overlay||G.film.active||!!G.photograph||!!G.failure
 const L=(a,b)=>G.text(a,b)
 G.notice=(msg,duration=2.56,color='')=>G.ui.notify(msg,duration,color)
 G.newsFlash=msg=>G.ui.news(msg)
 G.direction=(position,kind)=>G.ui.direction(position,kind)
 G.frontChanged=(lane,state)=>{G.horizon.claim(lane,state);G.ui.front(lane,state)}
 G.onDeath=a=>{G.capture.record('contact',a.unit?.id);G.training.achieve('target')}
 G.onSurrender=a=>{
  const st=G.state
  R.add(st,'surrender/'+a.guardId,R.current(st)?.id||'home','استسلم جندي من الحامية','A member of the garrison surrendered')
  G.notice(L('استسلم جندي من فالكين','Valken soldier surrendered'),3.1,'good')
 }
 G.latest=()=>G.checkpoint.read()
 G.completed=()=>G.archive.read()
 G.readSnapshot=()=>{
  let st=G.state
  G.cast.save();G.recordGuards();G.horizon.remember()
  st.hp=hp
  st.start={x:p.x,y:p.y,z:p.z,yaw,pitch,crouched}
  rememberKit()
  st.inventory=R.copy(savedKit)
  return st
 }
 G.save=(reason='manual')=>{
  const st=G.state
  if(G.training.on||G.failure||!gameReady||hp<=0||G.photograph||G.replaying||G.film.active&&reason!=='start'||st.escort?.hp===0)return false
  if(R.squad.some(([id])=>st.roster[id].down))return false
  // No manual save can replace the recovery point during a fatal state.
  const manual=reason==='manual'
  try{
   if(!G.film.active)G.readSnapshot()
   st.lastSave=st.played
   if(!R.valid(st))throw new Error('Inconsistent world state')
   const durable=G.checkpoint.write(st,reason)
   saved=G.checkpoint.read()
   if(manual||!durable)G.notice(durable?L('تم حفظ اللعبة','Game saved'):L('حفظ مؤقت فقط. صدّر الملف من القائمة','Session save only. Export the file from the menu.'),2.64)
   G.ui.saved(reason,durable)
   if(reason==='start'||reason==='sector'||reason==='objective')session=saved
   lastManual=clock
   return durable
  }catch(e){console.error('Checkpoint',e);G.notice(L('تعذر حفظ الموقع الحالي','Could not save this position'));return false}
 }
 G.commitResult=()=>{
  if(!R.allDone(G.state)||!G.state.over)return false
  const st=G.state
  let prev=G.completed()?.data
  // Replays may add medals and documents but never erase the first
  // successful playthrough's world decisions.
  const story=prev?.over?prev:R.copy(st)
  story.medals=Array.from(new Set(st.medals.concat(story.medals)))
  for(const [id,o] of Object.entries(st.optional))if(o.done&&!story.optional[id]?.done)story.optional[id]=o
  story.bestGrade=['S','A','B','C'].find(v=>[st.rating,story.bestGrade,story.rating].includes(v))
  story.completions=(prev?.completions||0)+1
  G.archive.write(story,'headquarters')
  return true
 }
 G.fileSave=()=>{
  if(run&&!G.failure&&!G.photograph&&!G.film.active&&!G.training.on)G.save('export')
  const record=G.latest()||G.completed()
  if(!record)return
  const file=new Blob([JSON.stringify(record)],{type:'application/json'})
  G.download(file,'Echo-Black-Winter-01.save.json')
 }
 G.download=(file,name)=>{
  const a=document.createElement('a'),url=URL.createObjectURL(file)
  a.download=name;a.href=url;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),20000)
 }
 G.fileOpen=async file=>{
  if(!file)return
  let record
  try{if(file.size<3400000)record=G.checkpoint.parse(await file.text())}catch{}
  if(!record){G.ui.alert(L('الملف تالف أو من إصدار مختلف','Cannot read that save file'));return}
  reserveMemory=record
  G.show('confirmImport',record)
 }
 G.importSave=()=>{
  let rec=reserveMemory
  if(!rec)return
  reserveMemory=null
  G.checkpoint.write(rec.data,'import');saved=G.latest()
  if(rec.data.over&&!G.completed())G.archive.write(rec.data,'import')
  G.home()
 }
 function release(){
  held=queued=false;keys={};last=padId=null;jx=jy=0
  $('stick').style.transform=''
  focusGun(false)
 }
 function exitPointer(){
  try{if(document.pointerLockElement)document.exitPointerLock?.()}catch{}
 }
 G.show=(page,detail=null,replace=false)=>{
  if(G.film.active&&!['pause','failure','report','settings'].includes(page))return
  if(G.photograph&&page!=='photo')G.capture.stop()
  if(!replace){
   G.previous=G.overlay
   if(!G.overlay||G.overlay==='home'||G.overlay==='pause'||G.overlay==='hq'||G.overlay==='brief')originPage=G.overlay
  }
  if(run&&!G.overlay){
   release();exitPointer()
   G.voice.reset()
  }
  G.overlay=page;G.detail=detail
  G.ui.open(page,detail)
 }
 G.back=()=>{
  if(G.overlay==='puzzle'||G.overlay==='failure')return
  if(G.overlay==='photo'){G.capture.stop();G.resumeOverlay();return}
  if(G.overlay==='settings'||G.overlay==='controls'||G.overlay==='difficulty'){
   if(G.overlay==='controls'){G.show('settings',null,true);return}
   if(G.overlay==='difficulty'){G.show('roster',null,true);return}
   if(G.previous==='pause'||originPage==='pause'){G.show('pause',null,true);return}
   if(G.previous==='hq'){G.show('hq',null,true);return}
  }
  if(G.overlay==='record'||G.overlay==='people'||G.overlay==='awards'||G.overlay==='archives'){
   G.show(G.state.over||!run?'hq':'journal',null,true);return
  }
  if(run&&G.active&&!G.failure){
   if(G.overlay==='pause'||G.overlay==='optional'){G.resumeOverlay();return}
   if(G.previous==='pause'||originPage==='pause'){G.show('pause',null,true);return}
   G.resumeOverlay()
  }else G.home()
 }
 G.resumeOverlay=()=>{
  if(!run||G.failure)return
  if(G.overlay==='photo')G.capture.stop()
  if(!G.training.on&&G.overlay==="puzzle"&&R.required(G.state))return
  G.overlay=G.previous=G.detail=originPage=null;G.ui.close();release()
  if(G.film.active){G.ui.cinematic(true);return}
  G.setPreferences()
  $('hud').style.display='block'
  G.hideHands=false
  if(ctx?.state!=='running')try{awaken()}catch{}
  audioFrame();G.speech.mix();G.input()
  lockView()
 }
 G.pause=()=>{
  if(!run||G.failure||G.overlay||G.photograph)return
  G.show('pause')
 }
 G.fail=(why,name='')=>{
  if(!G.active||G.failure||G.film.active)return
  if(G.training.on){hp=100;G.protectedUntil=clock+4;return}
  G.failure={why,name}
  run=false
  release();exitPointer();G.voice.reset()
  G.show('failure',G.failure)
 }
 G.beforeFinish=state=>{
  if(state==='pause'){G.pause();return true}
  if(state==='lost'){G.fail('captain');return true}
  return true
 }
 G.afterFinish=()=>{}
 G.home=(save=false)=>{
  if(save&&gameReady&&run&&!G.training.on)G.save('leave')
  exitPointer();release()
  G.capture.stop();G.film.stop();G.voice.reset();G.training.stop();G.cast.clear()
  run=false;G.active=false;mode='campaign'
  G.failure=null;G.photograph=false;G.replaying=false
  gameReady=false;originPage='home';G.overlay='home'
  G.state=(G.latest()||G.completed())?.data||R.begin(G.prefs.combat,G.prefs.puzzle,G.prefs.realism)
  G.setPreferences()
  G.ui.home()
 }
 G.start=(type='new',record=null)=>{
  if(entering||graphicsLost)return
  const attempt=++restoreRequested
  const restore=type==='load'||type==='retry'
  if(restore&&!record)record=type==='retry'?(saved||G.latest()):G.latest()
  if(restore&&(!record||!R.valid(record.data))){G.ui.alert(L('لا توجد نقطة حفظ سليمة','No valid save'));return}
  if(restore&&record.data.over){G.state=record.data;G.show('report');return}
  const request=()=>G.prepare(type,restore?R.copy(record.data):null)
  G.ui.starting(true)
  const launch=()=>{
   if(attempt!==restoreRequested)return
   // When Arabic is selected wait for its first cue as well.
   if(G.voice.ready){G.ui.starting(false);request();return}
   G.voice.warm().then(ready=>{
    if(attempt!==restoreRequested||document.hidden)return
    G.ui.starting(false)
    if(!ready){
     G.ui.alert(L('تعذّر تحميل الدبلجة. حاول مجدداً أو اختر الإنكليزية','Dub download failed. Retry or choose English.'))
     return
    }
    request()
   })
  }
  const res=whenReady(launch)
  if(res?.then)res.then(()=>{if(!readyAudio()||ctx?.state!=='running')G.ui.starting(false,true)})
  return res
 }

 G.prepare=(type='new',snapshot=null)=>{
  release();G.voice.reset();G.film.stop();G.capture.stop();G.cast.clear()
  G.ui.close()
  G.training.stop()
  G.failure=null;G.photograph=G.replaying=false
  G.overlay=G.previous=G.detail=originPage=null
  G.state=snapshot||R.begin(G.prefs.combat,G.prefs.puzzle,G.prefs.realism,Math.floor(rand()*0xffffffff))
  if(type==='drill')G.training.begin()
  const st=G.state
  G.time=R.active(st)
  G.level=R.profile(st)
  G.setPreferences()
  G.scenery.begin()
  G.period.setup()
  G.resetFX();G.guardReset();G.vitals.reset();G.story.reset();G.ambient.reset()
  if(st.inventory){savedKit=R.copy(st.inventory);issueKit(true)}
  else{
   kit.pistol=Math.floor(54*R.supplies(st))
   kit.grenades=Math.round(3*R.supplies(st))
  }
  hp=st.hp;run=G.active=true;mode='play'
  let start=st.start
  p.set(start.x,start.y,start.z)
  yaw=start.yaw;pitch=start.pitch;crouched=!!start.crouched
  c.rotation.set(pitch,yaw,0,'YXZ')
  G.land.refresh(p,true)
  let safe=G.slip(p,7.43,.333)
  if(!safe){
   const last=A.goals.filter(q=>st.done[q.id]).at(-1)||A.byId.home
   G.land.refresh(last,true)
   safe=G.slip(last,8.2)||last
  }
  p.set(safe.x,G.floor(safe)+1.62-(crouched?.67:0),safe.z)
  G.land.refresh(p);G.director.reset();G.horizon.reset()
  G.cast.restore();G.ui.refresh();G.capture.reset()
  G.protectedUntil=clock+(type==='retry'?5.36:3.26)
  gameReady=true;lastManual=-10;skipAt=clock+.33
  if(!snapshot&&!G.training.on){
   saved=session=null;G.save('start')
   G.film.open()
  }else{
   if(snapshot)saved={data:R.copy(snapshot),tag:'return'}
   G.continuePlay(type==='drill'?'drill':'restore')
  }
 }
 G.continuePlay=(type='live')=>{
  G.hideHands=false;G.overlay=null;G.failure=null;G.active=run=true;mode='play'
  release();G.ui.close();G.ui.cinematic(false)
  G.story.resetTransition()
  G.land.refresh(p);c.rotation.set(pitch,yaw,0,'YXZ');G.setPreferences()
  if(!G.training.on){
   G.guardTick(0,true)
   G.protectedUntil=clock+3.7
   if(type==='first'){
    G.director.alarm(-35,11.2)
    G.speech.later('h8',null,8,.28);G.speech.later('h9',null,7,4.14)
    G.state.chatter.intro=1
   }
   if(type==='restore'&&!R.complete(G.state)){
    G.notice(L('استُعيدت نقطة الحفظ','Checkpoint restored'))
    G.speech.later(R.current(G.state)?.entry,null,6,.6)
   }
  }else G.training.ready()
  G.ui.refresh();G.scenery.tend(.016);G.ambient.tick(.016);G.horizon.update(0)
  $('hud').style.display='block';$('menu').style.display='none'
  audioFrame();G.speech.mix();clip('receiver',.277)
  if(!G.training.on&&R.complete(G.state))G.story.transition()
  else lockView()
 }
 G.beforeStep=dt=>G.busy()||dt<=0
 G.step=dt=>{
  if(!run||G.busy())return
  G.land.refresh(p)
  G.director.timed(dt)
  if(clock>=lastBody||clock<lastBody-.35){
   lastBody=clock+.253;G.weather=HavenWar.weather(G.state)
  }
  G.ambient.tick(dt)
  G.vitals.tick(dt)
  if(!G.training.on){
   G.guardTick(dt)
   G.cast.tick(dt);if(!run)return
   G.director.update(dt)
  }
  G.horizon.update(dt)
  G.story.tick(dt)
  if(!G.busy()){
   G.speech.mix();G.voice.score();G.capture.tick(dt)
   if(!G.training.on&&G.state.played-G.state.lastSave>=G.level.save&&clock-lastManual>.95){
    lastManual=clock;G.save('auto')
   }
  }
  G.scenery.tend(dt)
 }
 G.draw=dt=>{
  if(G.prefs.noFlash){flash.visible=false;flare.intensity=0;jet.visible=false}
  G.period.pose(dt);G.ambient.draw(dt);G.horizon.draw()
  G.scenery.render()
 }
 G.frame=(t,dt)=>{
  if(G.photograph){G.capture.frame(dt);return true}
  if(!run||G.overlay)return true
  if(G.film.active){G.film.step(dt,t);return true}
  return false
 }
 G.present=dt=>{
  if(G.busy())return true
  G.ui.hud(dt)
  return false
 }
 const keyMap={forward:'KeyW',left:'KeyA',back:'KeyS',right:'KeyD'}
 function keyName(code){return Object.keys(G.prefs.controls).find(k=>G.prefs.controls[k]===code)}
 G.key=e=>{
  const code=e.code,k=keyName(code)
  if(G.ui.rebind(e))return true
  if(e.ctrlKey||e.metaKey||e.altKey)return true
  if(G.photograph){G.capture.key(e);return true}
  if(G.overlay){
   if(code==='Escape'&&!e.repeat&&G.overlay!=='home'&&G.overlay!=='puzzle')G.back()
   else if(code==='Escape'&&G.training.on&&G.overlay==='puzzle')G.resumeOverlay()
   if(G.overlay==='orders'&&/^Digit[1-8]$/.test(code))G.ui.command(Number(code.slice(-1))-1)
   return true
  }
  if(!run)return true
  if(G.film.active){
   if(!e.repeat&&['Space','Enter','Escape'].includes(code)){e.preventDefault?.();G.film.skip()}
   return true
  }
  if(k||code==='Escape')e.preventDefault?.()
  if(code==='Escape'){G.pause();return true}
  if(!k){
   if(code==='Digit1'||code==='Digit2')changeWeapon(code==='Digit2')
   return true
  }
  if(e.repeat)return true
  G.input()
  if(keyMap[k])keys[keyMap[k]]=true
  else if(k==='fire'){held=queued=true}
  else if(k==='zoom')focusGun(true)
  else if(k==='interact')useNearby()
  else if(k==='reload')reload()
  else if(k==='switch')changeWeapon()
  else if(k==='crouch')$('crouch').onclick()
  else if(k==='grenade')throwGrenade()
  else if(k==='can')toggleCan()
  else if(k==='heal')G.story.useGear('med')
  else if(k==='compass')G.ui.toggleCompass()
  else if(k==='photo')G.capture.start(false)
  else if(k==='pause')G.pause()
  else if(k==='orders'||k==='bag'||k==='book'||k==='map')G.show(k==='book'?'journal':k)
  return true
 }
 G.keyup=e=>{
  const k=keyName(e.code)
  if(G.photograph){G.capture.key(e,true);return}
  if(k==='fire'){held=false;if(loading)queued=false}
  if(k==='zoom')focusGun(false)
  if(keyMap[k])keys[keyMap[k]]=false
 }
 G.init=()=>{
  if(started)return
  started=true;mode='campaign';run=false
  G.ui.init();G.setPreferences();G.home()
  window.addEventListener?.('pagehide',()=>{
   if(run&&!G.busy()&&gameReady)G.save('background')
   G.pause()
  })
  document.addEventListener?.('visibilitychange',()=>{
   if(document.hidden){if(run&&!G.overlay)G.pause();return}
   if(!entering&&!run)G.ui.starting(false)
  })
 }
 return G
}
if(typeof document!=='undefined'&&document.documentElement?.hasAttribute?.('data-haven')){
 expedition=createCampaign()
 expedition.init()
}
