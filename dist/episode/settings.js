// Device preferences are independent from a story save. An older profile
// cannot change the challenge selected for an in-progress run.
const HavenSettings=(()=>{
 const names={
  forward:['تقدّم','Forward'],back:['تراجع','Back'],left:['يسار','Left'],right:['يمين','Right'],
  fire:['إطلاق','Fire'],zoom:['تصويب','Aim'],interact:['تفاعل','Interact'],reload:['تلقيم','Reload'],
  switch:['تبديل','Switch weapon'],crouch:['انحناء','Crouch'],grenade:['قنبلة','Grenade'],can:['كاتم','Suppressor'],
  orders:['أوامر الفرقة','Orders'],map:['الخريطة','Map'],book:['الدفتر','Journal'],bag:['الحقيبة','Field kit'],
  heal:['ضماد','Dressing'],photo:['تصوير','Photo'],compass:['البوصلة','Compass'],pause:['توقّف','Pause']
 }
 const controls={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',fire:'Space',zoom:'KeyZ',interact:'KeyE',reload:'KeyR',
  switch:'KeyQ',crouch:'KeyC',grenade:'KeyG',can:'KeyF',orders:'KeyV',map:'KeyM',book:'KeyJ',bag:'KeyB',heal:'KeyH',
  photo:'KeyO',compass:'KeyT',pause:'KeyP'}
 const defaults={
  lift:19,area:1,climate:'auto',phase:'auto',quiet:false,lang:'ar',dub:'en',hud:'auto',volume:.92,fx:1,speech:1,score:.47,look:1,fov:66,font:1,motion:.88,
  noRing:false,noFlash:false,limit:false,subtitles:true,speakers:true,contrast:false,visual:true,
  hands:true,quality:'auto',tips:true,outlines:true,combat:1,puzzle:1,realism:1,lefty:false,reduced:false
 }
 const key='echo.haven.prefs.1'
 function load(db){
  let prefs={...defaults,controls:{...controls}}
  try{
   let s=JSON.parse(db?.getItem(key)||'{}')
   for(let k in defaults)if(typeof s[k]===typeof defaults[k])prefs[k]=s[k]
   for(let k in controls)if(typeof s.controls?.[k]==='string'&&/^[A-Za-z0-9]+$/.test(s.controls[k]))prefs.controls[k]=s.controls[k]
  }catch{}
  return prefs
 }
 return {load,key,names,controls,defaults}
})()
function havenPersonal(G){
 const R=HavenRules,S=HavenSettings
 const prefKey=G.native?'echo.range.prefs.v1':S.key
 const prefsDb=G.native?{getItem(){return G.db?.getItem(prefKey)}}:G.db
 G.prefs=S.load(prefsDb)
 if(G.native){
  let initial=true
  try{initial=!prefsDb.getItem()}catch{}
  if(initial)Object.assign(G.prefs,{fov:62,area:0,score:0,volume:1,motion:1,hud:'full'})
  const o=G.prefs
  for(const key of ['combat','puzzle','realism'])if(![0,1,2].includes(o[key]))o[key]=1
  if(!Number.isInteger(o.area)||!EchoRange.sites[o.area])o.area=0
  if(!Object.hasOwn(FieldSim.climates,o.climate))o.climate='auto'
  if(!Object.hasOwn(FieldSim.phases,o.phase))o.phase='auto'
  for(const key of ['volume','fx','speech','score','motion'])o[key]=clamp(o[key],0,1)
  o.lift=clamp(Math.round(o.lift),10,30)
  o.font=clamp(o.font,.9,1.35);o.look=clamp(o.look,.3,2.2);o.fov=clamp(o.fov,49,89)
 }
 if(typeof PortDub==='undefined')G.prefs.dub='en'
 G.text=(ar,en)=>G.prefs.lang==='en'?en:ar
 G.local=x=>x?G.text(x[0],x[1]):''
 G.level=R.profile(G.state)
 G.fieldOfView=ratio=>clamp(G.prefs.fov+(ratio<1?(G.native?16:12):0),49,96)
 G.binding=name=>(G.prefs.controls[name]||'').replace(/^(Key|Digit)/,'')
 G.setPreferences=()=>{
  let o=G.prefs
  try{G.db?.setItem(prefKey,JSON.stringify(o))}catch{}
  let d=G.native?$('rangePanels'):document.documentElement
  d.lang=o.lang==='en'?'en':'ar-IQ'
  d.dir=G.text('rtl','ltr')
  d.style?.setProperty?.('--reader',String(o.font))
  for(let k of ['contrast','visual','noFlash','speakers','lefty','reduced'])d.classList?.toggle(k,o[k])
  $('comms').dir=d.dir;$('comms').lang=d.lang
  if(!o.subtitles)$('comms').hidden=true
  if(portMix?.gain)portMix.gain.value=o.volume
  if(master?.threshold&&master.ratio){
   master.threshold.value=o.limit?-20:-7;master.ratio.value=o.limit?11:5
  }
  G.low=o.quality==='lite'||o.quality==='auto'&&(touch||navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)
  G.motion=o.reduced?Math.min(.23,o.motion):o.motion
  G.assist=o.hud==='full'?0:o.hud==='compact'?1:o.hud==='bare'?2:G.state.axes[2]
  d.dataset.immersion=String(G.assist)
  if(G.native){
   const h=$('hud').classList
   $('hud').style.setProperty('--thumb-lift',o.lift+'%')
   for(const k of ['contrast','noFlash','speakers','lefty','reduced'])h.toggle(k,o[k])
   h.toggle('noHints',!o.tips);h.toggle('dimUse',!o.outlines)
   h.toggle('minimal',G.assist===2);h.toggle('compact',G.assist===1)
   if(G.quality===o.quality){resize();return}
   G.quality=o.quality
  }
  resolution=o.quality==='lite'?(G.native&&touch?.84:1):o.quality==='fine'?(touch?1.43:1.78):(touch?1.15:1.46)
  resize()
 }
 G.debugVisibility=()=>{if(!G.prefs.hands)G.hideHands=true}
 const b=()=>G.state.body
 let prev=0,sprint=0,noticeAt=0,breathAt=0
 G.vitals={
  reset(){sprint=noticeAt=prev=breathAt=0;G.mobility=1},
  tick(dt){
   const st=G.state,w=b(),weather=G.weather,o=st.axes[2],depth=[.43,.82,1.24][o]
   const under=G.shelter(c.position)
   let fire=G.land.hearths.some(h=>Math.hypot(c.position.x-h.x,c.position.z-h.z)<4.9)
   const tight=hp<45||w.injury>.418
   let stepUp=pace>.68&&stance<.24
   let load=clamp((totalAmmo()/600*.49+kit.grenades/12*.21+(kit.rifle?.27:.04)),0,1)
   w.weight=load
   w.stamina=clamp(w.stamina+dt*(stepUp?-(.0245+load*.016)*depth:under?.136:.089),0,1)
   w.thirst=clamp(w.thirst+dt*(pace*.00042+.000226)*depth,0,1)
   w.hunger=clamp(w.hunger+dt*.000272*depth,0,1)
   w.wet=clamp(w.wet+dt*(under||fire?-.031:weather.wetness*.026),0,1)
   w.cold=clamp(w.cold+dt*(fire?-.062:under?-.022:(weather.cold*(.8+w.wet)-pace*.78)*.00245*depth),0,1)
   w.dirt=clamp(w.dirt+dt*(G.onSoil(c.position)&&!under?.00058*pace:0),0,1)
   w.heat=clamp(w.heat-dt*.027,0,1)
   w.injury=clamp(w.injury-dt*(G.inBattle?.00023:.0038),0,1)
   w.fear=clamp(w.fear+dt*(G.inBattle?G.strength*.014+pressure*.37-.016:-.052),0,1)
   if(w.stamina<.26&&G.strength>0)expose(dt*(.19+.13*w.fear))
   G.mobility=clamp(1-depth*(w.injury*.157+Math.max(0,.4-w.stamina)*.296+w.cold*.064+
     w.hunger*.038+w.thirst*.039+load*.077),.59,1)
   if(clock>noticeAt){
    if(w.cold>.85){G.speech.later('m17',null,4);noticeAt=clock+155}
    else if(w.stamina<.08&&st.roster.miller.joined){G.speech.later('m18',null,3);noticeAt=clock+122}
   }
   if(clock>breathAt&&weather.cold>.69&&!under&&G.prefs.motion>.25&&!G.low){
    const dir=c.getWorldDirection(new V()),o=c.position.clone().addScaledVector(dir,.36)
    o.y-=.177;puff(o,dir.multiplyScalar(.32).add(new V(weather.wind*.084,.21,.01)),.287,.54)
    breathAt=clock+2.81+w.stamina*1.83
   }
   if(dt>0&&G.motion>0){
    let t=clock,shiver=w.cold*.00097*Math.sin(t*28.2)+w.fear*.00074*Math.sin(t*13)
    let fatigue=(1-w.stamina)*.0017*Math.sin(t*4.72)+w.injury*.0014*Math.sin(t*2.9)
    c.rotation.x+=(fatigue+shiver)*G.motion*depth*(zoom?.69:1)
    c.rotation.z+=G.motion*depth*.0012*Math.sin(t*7.13)*w.heat
   }
   if(G.prefs.noFlash){flash.visible=false;flare.intensity=0;for(let a of bots)a.flash.visible=false}
  }
 }
 G.bodyHit=n=>{
  const w=b()
  w.injury=clamp(w.injury+n*[.0025,.0058,.009][G.state.axes[2]],0,1)
  w.fear=clamp(w.fear+n*.012,0,1)
  G.capture?.record('wounded')
 }
 G.fired=due=>{
  G.input();G.state.shots++;G.lastPlayerShot=due
  b().heat=clamp(b().heat+(sidearm?.026:.034),0,1)
  b().dirt=clamp(b().dirt+.0011,0,1)
  const resistance=[.32,.74,1][G.state.axes[2]]
  driveUp*=1+(.095*b().heat+.082*b().dirt)*resistance
  if(G.state.shots%6===1)G.capture?.record('fire')
  G.training?.achieve('fire')
 }
 G.scored=(a,h)=>{
  if(a.surrendered)return
  G.state.hits++
  if(a.hp<=0)G.capture?.record(h.zone==='head'?'sentry':'hit')
 }
}

