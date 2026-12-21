// Reuse the range engine and Port Haven components. Nothing on this page
// constructs a campaign or loads its checkpoints, films or objective chain.
function createField(){
 const R=HavenRules,F=FieldSim,p=c.position
 let db=null
 try{db=window.localStorage}catch{}
 const G={db,state:F.fresh(),overlay:'home',active:false,failure:null,time:0,weather:null,
  hideHands:false,photograph:false,replaying:false,linksOpen:()=>true}
 let route=[],ready=false,loadingField=false,nextUpdate=0,firstFrame=0,nextSave=0
 const L=(a,b)=>G.text(a,b)
 const slots={}
 for(const name of ['field','endless'])slots[name]={auto:F.storage(db,name),manual:F.storage(db,name,'manual')}
 G.latest=(name,slot='auto')=>slots[name]?.[slot]?.read()
 G.busy=()=>!run||!!G.overlay||G.photograph||!!G.failure
 havenPersonal(G)
 mountainPass(G)
 valleyPhysics(G)
 winterPatrol(G)
 valleyRadio(G)
 havenReceiver(G)
 havenCast(G)
 portDirector(G)
 havenEffects(G)
 havenTraffic(G)
 havenPeriod(G)
 fieldOperations(G)
 fieldCapture(G)
 havenDrill(G)
 fieldInterface(G)
 G.notice=(...args)=>G.ui.notify(...args)
 G.newsFlash=msg=>G.ui.news(msg)
 G.direction=(pt,kind)=>G.ui.direction(pt,kind)
 G.frontChanged=(lane,n)=>{
  G.horizon.claim(lane,n)
  G.ui.front(lane,n)
  const label=F.places[lane],status=R.statuses[n]
  R.add(G.state,'flag/'+(++G.state.field.sorties),G.state.field.region,label[1]+' · '+status[0],label[2]+' · '+status[1])
  G.capture.record('flag',n)
 }
 G.onDeath=a=>G.capture.record('contact',a.unit?.id)
 G.onSurrender=a=>{
  R.add(G.state,'surrender/'+a.guardId,G.state.field.region,'استسلم أحد أفراد الدورية','Patrol member surrendered')
  G.notice(L('استسلم أحد الجنود','A guard surrendered'),2.4,'good')
 }
 G.snapshot=()=>{
  const st=G.state
  G.cast.save();G.recordGuards();G.horizon.remember()
  st.hp=hp
  st.start={x:p.x,y:p.y,z:p.z,yaw,pitch,crouched}
  rememberKit();st.inventory=R.copy(savedKit)
  return st
 }
 G.save=(reason='manual')=>{
  const st=G.state,manual=reason==='manual'
  if(!ready||G.training.on||G.failure||hp<=0||G.photograph||G.replaying||G.cast.wounded().length){
   if(manual)G.ui.alert(L('أسعف أفراد الفرقة قبل الحفظ','Help your squad before saving'))
   return false
  }
  try{
   G.snapshot()
   st.lastSave=st.played
   const ok=slots[st.mode].auto.write(st,reason)
   const durable=manual?slots[st.mode].manual.write(st,reason)&&ok:ok
   nextSave=st.played+G.level.save
   G.ui.saved(reason,durable)
   return true
  }catch(e){
   console.error('Field save',e)
   G.ui.alert(L('تعذّر الحفظ. بقيت النقطة السابقة سليمة.','Save failed. Your previous checkpoint is intact.'))
   return false
  }
 }
 G.download=(blob,name)=>{
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }
 G.exportSave=name=>{
  if(G.active&&!G.failure)G.save('export')
  const rec=G.latest(name)
  if(rec)G.download(new Blob([JSON.stringify(rec)],{type:'application/json'}),'echo-'+name+'.save.json')
 }
 G.importSave=async file=>{
  if(!file||run)return
  let record
  try{
   if(file.size<3400000){
    const str=await file.text()
    record=slots.field.auto.parse(str)||slots.endless.auto.parse(str)
   }
  }catch{}
  if(!record)return G.ui.alert(L('هذا الملف ليس حفظاً سليماً للميدان','Invalid field save'))
  if(!run)G.show('confirmImport',record)
 }
 G.acceptImport=rec=>{
  if(run||!F.valid(rec.data))return
  const ok=slots[rec.data.mode].auto.write(rec.data,'import')
  G.home();G.ui.saved('manual',ok)
 }
 function release(){
  held=queued=false;keys={};last=padId=null;jx=jy=0
  $('stick').style.transform='';focusGun(false)
  if(document.pointerLockElement)try{document.exitPointerLock?.()}catch{}
 }
 G.show=(page,detail=null,replace=false)=>{
  if(loadingField)return
  if(!replace&&page!==G.overlay)route.push([G.overlay,G.detail])
  if(run&&!G.overlay){release();G.voice.reset()}
  G.overlay=page;G.detail=detail;G.ui.open(page,detail)
 }
 G.back=()=>{
  if(loadingField)return
  if(G.photograph){G.capture.stop();return}
  if(G.failure&&G.overlay==='failure')return G.home()
  const previous=route.pop()
  if(previous?.[0])G.show(previous[0],previous[1],true)
  else if(run)G.resume()
  else G.home()
 }
 G.resume=()=>{
  if(!run||G.failure||graphicsLost)return
  if(G.photograph)G.capture.stop(false)
  G.overlay=G.detail=null;route=[]
  G.ui.close();G.setPreferences()
  $('hud').style.display='block'
  if(ctx?.state!=='running')try{awaken()}catch{}
  audioFrame();G.speech.mix();lockView()
 }
 G.pause=()=>{
  if(!run||G.failure)return
  if(G.photograph)G.capture.stop()
  if(!G.overlay)G.show('pause')
 }
 G.fail=(why,name='')=>{
  if(G.training.on){hp=100;return}
  if(!G.active||G.failure)return
  G.failure={why,name};run=false
  release();G.voice.reset();route=[]
  G.show('failure',G.failure,true)
 }
 G.beforeFinish=state=>{
  if(state==='pause')G.pause()
  if(state==='lost')G.fail('captain')
  return true
 }
 G.home=(save=false)=>{
  if(loadingField)return
  if(save&&G.active&&!G.failure&&!G.training.on&&!G.save('leave'))return
  G.capture.stop(false);G.training.stop();G.cast.clear();G.voice.reset()
  release()
  run=G.active=ready=false;mode='field'
  G.failure=null;G.overlay='home';G.detail=null;route=[]
  G.setPreferences();G.ui.open('home')
 }
 function loadingDone(){
  loadingField=false
  G.ui.starting(false)
 }
 function error(e){
  loadingDone();console.error('Field preparation',e)
  G.home();G.ui.alert(L('تعذّر تجهيز الميدان. أعد التحميل.','Field failed to start. Please reload.'))
 }
 G.start=(name='field',rec=null,lane=G.prefs.area)=>{
  if(loadingField||graphicsLost||entering||run)return
  if(rec&&(!F.valid(rec.data)||rec.data.mode!==name))return G.ui.alert(L('الحفظ غير متاح','Save unavailable'))
  const o=G.prefs
  const st=rec?R.copy(rec.data):F.fresh(name,[o.combat,o.puzzle,o.realism],lane,Math.floor(rand()*0xffffffff))
  if(!rec&&name!=='drill'){
   st.field.climate=o.climate;st.field.phase=o.phase
   if(name==='field'&&o.quiet)st.field.peace=true
  }
  loadingField=true;G.ui.starting(true)
  let launched=false
  const launch=()=>{
   launched=true
   // Let the loading card paint before streaming the first sector.
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(document.hidden||graphicsLost){loadingDone();return}
    try{prepare(st,!!rec)}catch(e){error(e)}
   }))
  }
  Promise.resolve(whenReady(launch)).then(()=>{
   if(!launched){
    loadingDone()
    if(!document.hidden)G.ui.alert(readyAudio()?L('اضغط مرة أخرى لتشغيل الصوت','Tap again to start audio'):L('تعذّر تحميل الصوت. أعد المحاولة.','Audio download failed. Please retry.'))
   }
  },error)
 }
 function prepare(st,restored=false,moving=false){
  release();G.capture.stop(false);G.cast.clear();G.voice.reset();G.training.stop()
  G.failure=null;G.overlay=G.detail=null;route=[]
  G.state=st;G.level=R.profile(st);G.time=R.active(st)
  if(st.mode==='drill')G.training.begin()
  G.setPreferences()
  G.scenery.begin();G.period.setup();G.resetFX();G.guardReset();G.vitals.reset();G.ambient.reset()
  if(st.inventory){savedKit=R.copy(st.inventory);issueKit(true)}
  else{
   kit.pistol=Math.floor(54*R.supplies(st));kit.grenades=Math.round(3*R.supplies(st))
   if(!G.training.on){
    kit.rifle=true;kit.ak=Math.ceil(105*R.supplies(st))
    sidearm=swapTo=false;stored=rounds;rounds=AK.capacity
   }
  }
  hp=st.hp;run=G.active=true;mode='play'
  const start=st.start
  p.set(start.x,start.y,start.z);yaw=start.yaw;pitch=start.pitch;crouched=!!start.crouched;stance=Number(crouched)
  c.rotation.set(pitch,yaw,0,'YXZ')
  G.land.refresh(p,true)
  let spot=G.slip(p,8,.335)
  if(!spot){
   const where=F.spawnPoint(st.lane)
   G.land.refresh(where,true);spot=G.slip(where,12,.335)
   if(!spot)throw Error('No walkable spawn')
  }
  p.set(spot.x,G.floor(spot)+1.62-.67*stance,spot.z)
  G.land.refresh(p);G.director.reset();G.weather=F.weather(st);G.horizon.reset()
  G.field.reset();G.cast.restore();G.capture.reset()
  G.protectedUntil=clock+(restored?6:4.6)
  G.hideHands=G.horizon.riding||!G.prefs.hands
  if(G.training.on)G.training.ready()
  else G.guardTick(0,true)
  G.scenery.tend(.016);G.ambient.tick(.016);G.horizon.update(0)
  G.setPreferences();G.ui.close();G.ui.refresh()
  $('hud').style.display='block'
  G.overlay=null;ready=true;nextUpdate=0;firstFrame=0;nextSave=st.played+G.level.save
  G.ui.hud(0);audioFrame();G.speech.mix();clip('receiver',.277)
  if(!G.training.on){
   if(!restored||moving)G.save(moving?'travel':'start')
   if(restored&&!moving)G.notice(L('استُعيدت نقطة الحفظ','Checkpoint restored'),2)
  }
  loadingDone();lockView()
 }
 G.travel=lane=>{
  if(!run||G.training.on||G.photograph||G.failure||G.horizon.riding||!Number.isInteger(lane)||lane<0||lane>7)return
  if(G.cast.wounded().length)return G.ui.alert(L('أسعف المصاب قبل الانتقال','Treat the wounded before travel'))
  const st=R.copy(G.snapshot())
  st.waves={};st.direct.history=[];st.direct.event=null;st.noPower=st.signalDown=false;st.alarm=false
  st.direct.waveAt=st.played+9;st.direct.eventAt=st.played+13
  st.vehicles.active={};delete st.vehicles.bike
  st.order=2
  F.enter(st,lane)
  if(st.mode==='field')st.field.peace=lane===0||G.prefs.quiet
  G.ui.starting(true);loadingField=true
  requestAnimationFrame(()=>{try{prepare(st,true,true)}catch(e){error(e)}})
 }
 G.beforeStep=dt=>G.busy()||dt<=0
 G.step=dt=>{
  if(G.busy())return
  G.land.refresh(p);G.director.timed(dt)
  if(clock>=nextUpdate){nextUpdate=clock+.24;G.weather=F.weather(G.state)}
  G.ambient.tick(dt);G.vitals.tick(dt)
  if(G.training.on)G.training.tick(dt)
  else{
   G.guardTick(dt);G.cast.tick(dt)
   if(!run)return
   G.director.update(dt);G.horizon.update(dt);G.field.tick(dt)
  }
  if(G.busy())return
  G.speech.mix();G.voice.score();G.capture.tick(dt)
  if(!G.training.on&&G.state.played>=nextSave){nextSave=G.state.played+10;G.save('auto')}
  G.scenery.tend(dt)
 }
 G.draw=dt=>{
  G.hideHands=!G.prefs.hands||G.horizon.riding
  if(G.prefs.noFlash){flash.visible=jet.visible=false;flare.intensity=0;flashLight.intensity=0}
  G.period.pose(dt);G.ambient.draw(dt);G.horizon.draw();G.scenery.render()
 }
 G.frame=(t,dt)=>{
  if(G.photograph){G.capture.frame(dt);return true}
  return !run||!!G.overlay
 }
 G.present=dt=>{
  if(G.busy())return true
  firstFrame++;G.ui.hud(dt)
  return false
 }
 const moveKeys={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}
 const binding=code=>Object.keys(G.prefs.controls).find(k=>G.prefs.controls[k]===code)
 G.key=e=>{
  if(G.ui.rebind(e))return true
  if(e.ctrlKey||e.altKey||e.metaKey||loadingField)return true
  const code=e.code,k=binding(code)
  if(G.photograph){G.capture.key(e);return true}
  if(G.overlay){
   if(!e.repeat&&code==='Escape'&&G.overlay!=='home'){e.preventDefault();G.back()}
   else if(G.overlay==='orders'&&!e.repeat&&/^Digit[1-8]$/.test(code))G.ui.command(Number(code.slice(-1))-1)
   return true
  }
  if(!run)return true
  if(k||code==='Escape')e.preventDefault()
  if(e.repeat)return true
  if(G.training.on&&['map','bag','book','photo','heal','grenade'].includes(k))return true
  if(k==='pause'||code==='Escape')G.pause()
  else if(!k){if(code==='Digit1'||code==='Digit2')changeWeapon(code==='Digit2')}
  else if(moveKeys[k])keys[moveKeys[k]]=true
  else if(k==='fire')held=queued=true
  else if(k==='zoom')focusGun(true)
  else if(k==='interact')useNearby()
  else if(k==='reload')reload()
  else if(k==='switch')changeWeapon()
  else if(k==='crouch')$('crouch').click()
  else if(k==='grenade')throwGrenade()
  else if(k==='can')toggleCan()
  else if(k==='heal')G.field.useGear('med')
  else if(k==='compass')G.ui.toggleCompass()
  else if(k==='photo')G.capture.start(false)
  else if(['orders','bag','book','map'].includes(k))G.show(k==='book'?'journal':k)
  return true
 }
 G.keyup=e=>{
  const k=binding(e.code)
  if(G.photograph)G.capture.key(e,true)
  if(k==='fire'){held=false;if(loading)queued=false}
  if(k==='zoom')focusGun(false)
  if(moveKeys[k])keys[moveKeys[k]]=false
 }
 G.init=()=>{
  G.ui.init();G.home()
  function background(){
   if(run&&!G.training.on&&!G.photograph&&!G.failure&&!G.cast.wounded().length)G.save('background')
   G.pause()
  }
  window.addEventListener('pagehide',background)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
  document.addEventListener('pointerlockchange',()=>{
   if(!touch&&!document.pointerLockElement&&run&&!G.busy())G.pause()
  })
 }
 return G
}
if(document.documentElement.hasAttribute('data-field')){
 expedition=createField()
 expedition.init()
}
