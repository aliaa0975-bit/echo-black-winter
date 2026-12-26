function dawnEpisode(){
 const G={trial:EchoGrove.requested,dawn:true,state:HavenRules.begin(),prefs:{look:1,fx:1,volume:1},horizon:{riding:false,hitVehicle:()=>false},
  lastEnemyShot:-25,feet:0,low:touch,started:false,overlay:false,hideHands:true,weather:{wetness:.93},
  voice:{name:k=>callSigns[k],mix:()=>1,local:()=>false,caption:(id,line)=>line},
  markLimit:128,traffic:()=>false,foot:()=>false,impact:()=>{},fieldOfView:a=>a<1?78:64}
 echoCampaign(G)
 const settings=G.prefs
 try{
  const motion=EchoCampaign.storage.getItem('echo.dawn.camera')
  if(motion!==null)settings.reduced=motion==='soft'
  else if(matchMedia('(prefers-reduced-motion: reduce)').matches)settings.reduced=true
 }catch{}
 G.low=settings.preset<2
 expedition=G;dawnDisplay(G);G.applyPreferences();G.hideHands=true
 if(G.trial){c.position.set(-64,1.62,686);G.map.start=7.06}
 else if(G.seasonMode)c.position.set(G.map.startPoint.x,1.62,G.map.startPoint.z)
 else c.position.set(0,1.62,920)
 havenPeriod(G);rangeLook(G);dawnClimate(G);dawnMaterials(G);dawnKit(G);dawnPerformers(G);dawnWorld(G);dawnProps(G);dawnPatrol(G);dawnMission(G);dawnSoundscape(G);dawnTraces(G);dawnHandling(G);dawnUI(G)
 if(G.trial&&typeof EchoPeople!=='undefined')EchoPeople.install(G)
 G.world.init()
 G.film=G.trial?dawnForest(G):G.seasonMode?dawnSeasonIntro(G):dawnIntro(G);G.film.direct(0);dawnLibrary(G);dawnLens(G)
 if(G.trial)G.forestMenu()
 G.closedAt=-1e4
 G.busy=()=>!run||G.overlay||G.film.active
 G.touchInput=rangeTouch(G);if(typeof dawnScreenPin==='function')dawnScreenPin(G);rangeViewport(G)
 if(G.enhanced){dawnControls(G);dawnForestBench(G)}

 G.launch=action=>{
  G.controls?.resumeSensor()
  if(!G.trial&&action==='new'&&G.started&&!G.film.active){
   G.resetSlots()
   const target=new URL(G.href(G.index))
   target.searchParams.set('replay','1');location.replace(target);return
  }
  whenReady(()=>{
   run=true;mode='play';$('menu').style.display='none'
   if(action==='resume'){
    if(G.film.active)$('dawnFilm').hidden=false
    else G.beginWalk(false)
   }else if(action==='load'){
    const d=G.read()
    if(!d){run=false;$('menu').style.display='flex';return}
    if(G.film.active)G.film.skip(false)
    G.restore(d);G.beginWalk(false)
   }else{
    if(G.trial)G.forestStart()
    else{G.resetSlots();$('dawnFilm').hidden=false;G.started=true}
   }
   audioFrame();if(!G.film.active)lockView()
  })
 }
 G.beginWalk=(fresh=true)=>{
  G.started=true;G.hideHands=!G.prefs.hands;G.timerStart();G.motionRig.reset();G.showHud(true)
  $('hud').style.display='block';$('menu').style.display='none'
  $('crouch').textContent=crouched?'انهض':'انحنِ'
  if(fresh){if(G.seasonMode)radio(G.map.biome==='forest'?'wood':'radioYes',3,9);G.save();G.message(touch?'اتبع السهم. المس عدّاد الطلقات لتفحص سلاحك.':'اتبع السهم. لفحص السلاح اضغط ⁦I⁩.',5)}
 }
 G.beforeFinish=state=>{
  if(!run)return true
  G.touchInput.reset();G.controls?.reset();G.soundscape.stop()
  if(state==='pause'&&!G.film.active&&!G.inCombat())G.save()
  return false
 }
 G.afterFinish=state=>{G.overlay=false;G.summary(state)}
 G.key=e=>{
  if(G.menuOpen){if(e.code==='Escape')G.closeMenu();return true}
  if(!run)return true
  if(!e.repeat){
   if(e.code==='KeyI'&&!G.busy()){G.motionRig.request();return true}
   if(G.overlay){if(['Escape','KeyM','KeyP'].includes(e.code))G.closePanel();return true}
   if(G.film.active&&['Space','Enter','Escape'].includes(e.code)){G.film.skip();if(run&&!G.busy())lockView();return true}
   if(e.code==='KeyM'||e.code==='KeyJ'){G.journal();return true}
   if(e.code==='KeyH'&&!G.busy()){G.medical();return true}
   if(!G.busy()&&e.code==='Space'){held=queued=true;return true}
   if(!G.busy()&&e.code==='KeyZ'){focusGun(!zoom);return true}
  }
  G.input()
  return G.busy()
 }
 G.keyup=e=>{keys[e.code]=false;if(e.code==='Space')held=false}
 G.beforeStep=dt=>{
  if(G.busy()||dt<=0)return true
  G.refreshClimate(G.data.activeTime,dt)
  G.film.camp(dt)
  return false
 }
 G.frame=(t,dt)=>{
  G.controls?.tick(dt)
  if(G.overlay)return true
  if(!G.film.active){G.scaleFrame(G.frameElapsed||dt);return false}
  if(run){clock+=dt;G.film.direct(dt);if(run)audioFrame()}
  else if(mode==='intro'&&!G.trial&&!G.seasonMode){c.position.set(.07,1.09,919.46);c.lookAt(c.aspect>1?-2.13:-1.39,.73,917.36)}
  if(!G.film.active)return true
  G.world.draw();updateFires(run?dt:0);animateActors();renderEcho()
  return true
 }
 G.present=()=>false
 G.draw=dt=>{G.world.draw();if(run){G.bench?.step(dt);G.worldTick();G.kitStep();G.traces.update(dt);G.motionRig.view()}}
 G.restoreLook=()=>G.motionRig.restore()
 window.addEventListener('pointerdown',()=>{if(run&&!G.busy())G.input()},true)
 window.addEventListener('pointermove',e=>{if(run&&(e.movementX||e.movementY))G.input()})
 document.addEventListener('pointerlockchange',()=>{
  if(!touch&&G.hadLock&&run&&!G.busy()&&!document.pointerLockElement&&performance.now()-G.closedAt>300)finish('pause')
  G.hadLock=!G.overlay&&!!document.pointerLockElement
 })
 if(!G.trial&&!G.seasonMode)dawnColumn(G)
 else{G.worldTick=()=>{};G.alarm=()=>{};G.openGate=()=>{}}
 G.conclude=()=>dawnFinale(G)
 if(typeof dawnSceneEvents==='function')dawnSceneEvents(G)
 resize()
 document.documentElement.removeAttribute('data-dawn-loading')
 const startURL=new URL(location.href)
 if(startURL.searchParams.get('replay')==='1'){
  startURL.searchParams.delete('replay');history.replaceState(null,'',startURL)
  if(G.season.cleared[G.index]&&!G.read())G.launch('new')
 }
 return G
}
if(fieldOnly&&document.documentElement?.hasAttribute?.('data-dawn')&&!document.documentElement.hasAttribute('data-echo-graphics-failed')){
 if(fieldOnly)EchoGrove.prepare().then(dawnEpisode).catch(e=>{
  console.error(e)
  document.documentElement.setAttribute('data-dawn-loading','failed')
 })
 else dawnEpisode()
}
