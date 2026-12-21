// The range owns the input handlers. Its touch buttons and keyboard shortcuts
// lead to the same field commands, including the contextual action.
function fieldInterface(G){
 'use strict'
 const R=HavenRules,F=FieldSim,L=G.text,U=G.local,o=G.prefs,p=c.position
 const shell=$('shell'),sheet=$('sheet'),content=$('content'),mast=$('mast')
 let toastTimer,barTimer,refreshAfter=0,compassUntil=0,warningUntil=0,rebinding=null,blockUntil=0
 const shapes={
  play:'M6 3 20 12 6 21Z',pause:'M8 5V19M16 5V19',
  cross:'M5 5 19 19M19 5 5 19',back:'M4 12H20M12 4 4 12 12 20',
  full:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15',
  small:'M9 3V9H3 M15 3V9H21 M21 15H15V21 M3 15H9V21',
  target:'M12 1V7M12 17V23M1 12H7M17 12H23M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12 M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
  map:'M3 5L9 3 15 5 21 3V19L15 21 9 19 3 21Z M9 3V19 M15 5V21',
  squad:'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8 M5 21V19Q5 15 12 15T19 19V21 M5 6Q1 9 5 12M3 15Q1 16 1 19M19 6Q23 9 19 12M21 15Q23 16 23 19',
  pack:'M9 6V3H15V6M4 20V10Q4 6 9 6H15Q20 6 20 10V20Q20 21 19 21H5Q4 21 4 20Z M4 12H20 M10 16H14 M12 14V18',
  tuning:'M3 5H7 M11 5H21 M3 12H14 M18 12H21 M3 19H7 M11 19H21 M7 3V7H11V3Z M14 10V14H18V10Z M7 17V21H11V17Z',
  compass:'M21.7 12A9.7 9.7 0 1 1 2.3 12A9.7 9.7 0 1 1 21.7 12 M16.5 7.5L10.5 10.5 7.5 16.5 13.5 13.5Z M10.5 10.5L13.5 13.5',
  endless:'M12 12C10 9 8 7 6 7A5 5 0 0 0 6 17C10 17 13 7 18 7A5 5 0 0 1 18 17C16 17 14 15 12 12Z',
  save:'M4 3H17L21 7V21H3V3Z M8 3V9H16V3 M7 21V14H17V21',
  journal:'M6 3H20V21H6Q3 21 3 18V6Q3 3 6 3Z M3 18Q3 16 6 16H20M8 7H15M8 10H13',
  archive:'M3 3H21V8H3Z M5 8V21H19V8M10 12H14',
  report:'M5 2H15L20 7V22H5Z M15 2V8H20 M9 18V15 M12 18V11 M15 18V13',
  camera:'M3 7H7L9 4H15L17 7H21V20H3Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
  replay:'M3 11A9 9 0 1 1 6 19M3 4V11H10 M11 9L16 12 11 15Z',
  exit:'M10 4H4V20H10 M9 12H22M16 6L22 12 16 18',
  file:'M5 4H19V20H5Z M9 8H15M9 12H15M9 16H12',
  done:'M3 12 9 18 21 5',clock:'M21.7 12A9.7 9.7 0 1 1 2.3 12A9.7 9.7 0 1 1 21.7 12 M12 6V12L16 15',
  sound:'M3 10H7L12 5V19L7 14H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
  screen:'M2 4H22V17H2Z M12 17V21 M8 21H16',
  keyboard:'M2 5H22V19H2Z M6 9H6.1M10 9H10.1M14 9H14.1M18 9H18.1 M6 12H6.1M10 12H10.1M14 12H14.1M18 12H18.1M9 15H15',
  puzzle:'M4 4H10A2 2 0 1 1 14 4H20V10A2 2 0 1 0 20 14V20H14A2 2 0 1 0 10 20H4V14A2 2 0 1 1 4 10Z',
  plus:'M12 4V20M4 12H20',minus:'M4 12H20'
 }
 function el(parent,tag,cls='',text){
  const n=document.createElement(tag)
  if(cls)n.className=cls
  if(text!==undefined)n.textContent=text
  parent?.append(n)
  return n
 }
 function icon(name){
  const ns='http://www.w3.org/2000/svg'
  const n=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
  n.setAttribute('viewBox','0 0 24 24');n.setAttribute('aria-hidden','true');n.setAttribute('class','icon '+name)
  path.setAttribute('d',shapes[name]);n.append(path);return n
 }
 function btn(parent,id,text,fn,art='',cls='row',meta=''){
  const b=el(parent,'button',cls)
  b.type='button';b.dataset.action=id
  if(art)b.append(icon(art))
  if(text)el(b,'span','',text)
  if(meta!=='')el(b,'small','',meta)
  b.onclick=fn
  return b
 }
 function sym(id,art,label){
  $(id).replaceChildren(icon(art))
  $(id).title=label;$(id).setAttribute('aria-label',label)
 }
 const txt=(id,v)=>{const n=$(id);if(n&&n.textContent!==v)n.textContent=v}
 function notify(message,duration=2.6,kind=''){
  if(!message||!kind&&performance.now()<blockUntil)return
  clearTimeout(toastTimer)
  const toast=$('toast')
  toast.className=kind;toast.textContent=String(message);toast.hidden=false
  if(kind==='danger')blockUntil=performance.now()+1450
  toastTimer=setTimeout(()=>toast.hidden=true,Math.max(300,duration*1000))
 }
 const alert=m=>notify(m,3.1,'danger')
 function starting(on){
  clearInterval(barTimer)
  const pane=$('busy')
  pane.hidden=!on
  sheet.inert=mast.inert=on
  if(!on)return
  pane.replaceChildren()
  const row=el(pane,'div','loading')
  el(row,'strong','',L('تجهيز الميدان','Preparing the field'))
  const bar=el(row,'progress'),label=el(row,'span')
  bar.max=reels.length+1
  function update(){
   const n=reels.filter(v=>v.get()).length
   bar.value=n+1
   label.textContent=n===reels.length?L('تجهيز القطاع…','Loading sector…'):L('تحميل الصوت','Loading audio')+'  '+n+' / '+reels.length
  }
  update();barTimer=setInterval(update,320)
 }
 function saved(reason,ok){
  if(!ok)alert(L('الحفظ مؤقّت. صدّر ملفك قبل إغلاق الصفحة.','Session only. Export your save before closing.'))
  else if(reason==='manual')notify(L('تم الحفظ على هذا الجهاز','Saved on this device'),2.1,'good')
  else if(reason==='objective'||reason==='auto')notify(L('تم الحفظ تلقائياً','Checkpoint saved'),1.8,'good')
 }
 function front(lane,n){
  notify(G.native?U(G.places[lane].slice(1))+'  ·  '+U(R.statuses[n]):U(F.places[lane].slice(1))+'  ·  '+U(R.statuses[n]),2.4,n===3?'danger':n===2?'':'good')
 }
 const news=m=>notify(L('اللاسلكي  ·  ','Radio  ·  ')+m,3.6)
 function direction(pt,kind){
  if(!o.visual||!pt)return
  const angle=Math.atan2(pt.x-p.x,p.z-pt.z)+yaw
  const sign=Math.sin(angle)
  const arrow=Math.abs(sign)>.44?(sign>0?'→':'←'):Math.cos(angle)>0?'↑':'↓'
  $('warning').hidden=false;warningUntil=clock+.97
  const action=kind==='blast'?L('انفجار','Blast'):L('إطلاق','Fire')
  txt('warning',arrow+'  '+action)
 }
 const modeName=name=>name==='field'?(G.native?L('خطّ الصمت','Line of Silence'):L('ميدان التجارب','Proving ground')):name==='endless'?L('الحرب المستمرة','Endless war'):L('تدريب الفرقة','Squad training')
 const command=i=>{
  if(G.native&&!G.training.on&&!G.state.field.squad)G.squad(true)
  G.resume();G.cast.setOrder(i)
 }
 function rebind(e){
  if(!rebinding)return false
  e.preventDefault()
  if(e.repeat)return true
  if(e.code!=='Escape'){
   if(!/^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|Shift(Left|Right)|Enter|Backspace|Bracket(Left|Right)|Comma|Period|Slash)$/.test(e.code)){
    alert(L('اختر حرفاً أو رقماً أو سهماً','Choose a letter, a number or an arrow'));return true
   }
   const other=Object.keys(o.controls).find(k=>o.controls[k]===e.code)
   if(other)o.controls[other]=o.controls[rebinding]
   o.controls[rebinding]=e.code;G.setPreferences();refresh()
  }
  rebinding=null;redraw()
  return true
 }
 const panels=fieldPanels(G,{el,btn,icon,content,modeName,redraw,command,notify,alert,
  bind(k){rebinding=k;redraw()},binding:()=>rebinding})
 function open(page,detail,retain=false){
  const scroll=retain?sheet.scrollTop:0
  if(page!=='controls')rebinding=null
  shell.dataset.page=page;shell.hidden=false
  $('hud').style.display='none'
  content.replaceChildren()
  if(!retain){$('toast').hidden=true;blockUntil=0}
  if(page!=='photo'&&panels[page])panels[page](detail)
  if(!retain)sheet.focus({preventScroll:true})
  sheet.scrollTop=scroll
 }
 function redraw(){open(G.overlay,G.detail,true)}
 function close(){
  shell.hidden=true
  $('toast').hidden=true;blockUntil=0;content.replaceChildren()
  $('hud').style.display='block';refreshAfter=-1
 }
 function toggleCompass(){compassUntil=clock+8;refreshAfter=-1}
 function refresh(){
  $('language').textContent=L('EN','عربي')
  $('language').lang=L('en','ar')
  if(G.native){
   const bind=(id,name)=>$(id).querySelector('kbd').textContent=G.binding(name)
   bind('use','interact');bind('mute','can');bind('grenade','grenade')
   $('pause').setAttribute('aria-label',L('إيقاف مؤقت','Pause')+' · '+G.binding('pause'))
   $('sheet').setAttribute('aria-label',L('خيارات اللعب','Game options'))
   $('rangeOptions').hidden=false
   return
  }
  document.title=L('صدى | الشتاء الأسود · ميدان التجارب','ECHO | Black Winter · Proving ground')
  sym('full',document.fullscreenElement?'small':'full',L('ملء الشاشة','Full screen'))
  sym('pause','pause',L('إيقاف مؤقت','Pause')+' · '+G.binding('pause'))
  sym('squad','squad',L('الأوامر','Orders')+' · '+G.binding('orders'))
  sym('fieldMap','map',L('الخريطة','Map')+' · '+G.binding('map'))
  sym('pack','pack',L('الحقيبة','Kit')+' · '+G.binding('bag'))
  sym('fieldHub','tuning',L('أدوات الميدان','Field tools'))
  txt('fire',L('إطلاق','Fire'));txt('reload',L('تلقيم','Reload'))
  $('use').querySelector('kbd').textContent=G.binding('interact')
  $('grenade').setAttribute('aria-label',L('قنبلة','Grenade'))
  $('hud').setAttribute('aria-label',L('اللعب','In game'))
  refreshAfter=-1
 }
 function resetClock(){
  refreshAfter=compassUntil=warningUntil=-1
  if(G.native){$('warning').hidden=true;$('bearing').hidden=true}
 }
 function hud(dt){
  if(clock<refreshAfter&&dt)return
  refreshAfter=clock+.074
  const st=G.state,f=st.field,drill=G.training.on
  if(G.native){
   $('warning').hidden=clock>warningUntil||!o.visual
   G.hud(clock<compassUntil,panels.lesson(G.training.step))
   return
  }
  const target=G.field.locate(),v=G.field.interaction(),q=G.field.site(),w=G.weather
  const guide=G.assist!==2||drill||clock<compassUntil||f.zoneTime<5||!!G.cast.wounded().length
  $('bearing').hidden=$('mission').hidden=!guide
  $('hud').classList.toggle('drill',drill)
  if(guide){
   const pt=target.ahead
   const angle=Math.atan2(pt.x-p.x,p.z-pt.z)+yaw
   $('needle').style.transform='rotate('+angle.toFixed(2)+'rad)'
   txt('meters',Math.ceil(target.distance)+L(' م',' m'))
   const fnt=st.fronts[st.lane]
   $('sector').style.color=drill?'':R.palette[fnt]
   txt('sector',drill?modeName('drill')+'  '+(1+G.training.step)+' / '+G.training.size:L(q.name,q.english)+'  ·  '+U(R.statuses[fnt]))
   txt('objective',target.label)
   $('taskBar').firstElementChild.style.transform='scaleX('+clamp(target.progress||0,0,1).toFixed(2)+')'
   $('taskBar').hidden=!target.progress&&!drill
   const ev=st.direct.event
   const sub=drill?panels.lesson(G.training.step):ev?Math.max(0,Math.ceil(ev.expires-st.played))+L(' ث متبقية',' s left'):U(F.climates[w.code])+'  ·  '+U(R.orders[st.order])
   txt('progress',sub)
  }
  txt('info',G.horizon.riding?G.horizon.kmh+' km/h':'✚  '+Math.ceil(hp))
  $('health').value=hp
  $('hud').classList.toggle('danger',hp<=35)
  $('hud').classList.toggle('ride',G.horizon.riding)
  $('warning').hidden=clock>warningUntil||!o.visual
  $('use').hidden=!v
  if(v){
   $('use').setAttribute('aria-disabled',String(!kitFree()&&v.type!=='mount'))
   txt('actionText',v.text)
  }
  txt('weapon',loading?L('تلقيم…','Loading…'):(sidearm?'P-39':'R-42')+(muted()?L('  ·  كاتم','  ·  S'):''))
  txt('swap',!kit.rifle?L('تبديل','Swap'):sidearm?'R-42':'P-39')
  txt('pickup',clock<pickupUntil?pickupText.replaceAll('AK-47','R-42').replaceAll('P19','P-39'):'')
  txt('muteLabel',muted()?L('فكّ','Off'):L('كاتم','Can'))
  txt('crouch',crouched?L('انهض','Stand'):L('انحنِ','Crouch'))
  txt('zoom',zoom?L('بعّد','Out'):L('صوّب','Aim'))
  $('fieldHub').hidden=$('pack').hidden=$('fieldMap').hidden=drill
  $('grenade').hidden=drill
  const t=st.field.zoneTime
  txt('note',!drill&&o.tips&&t>1&&t<6&&!G.inBattle?(touch?L('اسحب للنظر · افتح أدوات الميدان من الأعلى','Swipe to look · Field tools above'):L('التحكم بالماوس · P لقائمة الميدان','Look with the mouse · P for field menu').replace('P',G.binding('pause'))):'')
 }
 function init(){
  $('language').onclick=()=>{
   o.lang=o.lang==='ar'?'en':'ar';G.setPreferences();refresh();redraw()
  }
  $('importFile').onchange=e=>{G.importSave(e.target.files[0]);e.target.value=''}
  if(G.native){
   $('rangeOptions').onclick=()=>{if(!entering&&!demo&&!run)G.show('options')}
   $('rangeContinue').onclick=()=>G.continue()
   refresh();return
  }
  $('squad').onclick=()=>G.show('orders')
  $('pack').onclick=()=>G.show('bag')
  $('fieldMap').onclick=()=>G.show('map')
  $('fieldHub').onclick=()=>G.show('field')
  document.addEventListener('fullscreenchange',refresh)
  refresh()
 }
 function photo(replay,duration){
  const surface=el(content,'div','lens')
  G.capture.bind(surface)
  const top=el(content,'div','phototop')
  btn(top,'stop',L('رجوع','Back'),()=>G.capture.stop(),'back','small')
  el(top,'strong','',replay?L('إعادة العرض','Replay'):L('تصوير حر','Photo mode'))
  btn(top,'jpeg',L('حفظ الصورة','Save photo'),()=>G.capture.save(),'camera','small primary')
  const box=el(content,'div','camera-panel')
  if(replay){
   const row=el(box,'div','scrubber')
   btn(row,'toggle',L('توقّف','Pause'),()=>G.capture.toggle(),'','small').id='toggle'
   const s=el(row,'input')
   s.type='range';s.id='seek';s.step='.01';s.min='0';s.max=duration;s.value='0';s.dir='ltr'
   s.setAttribute('aria-label',L('زمن الإعادة','Replay time'));s.oninput=()=>G.capture.seek=Number(s.value)
   el(row,'output').id='position'
  }else{
   const row=el(box,'div','arrows');row.dir='ltr'
   for(const [label,x,y,z] of [['←',-.39,0,0],['↑',0,0,-.39],['↓',0,0,.39],['→',.39,0,0],['−',0,-.34,0],['+',0,.34,0]]){
    btn(row,'move',label,()=>G.capture.move(x,y,z),'','small')
   }
   el(row,'small','',touch?L('اسحب للنظر','Drag to look'):'W A S D · Q E')
  }
  const sliders=el(box,'div','duo')
  panels.slider(sliders,'zoom',L('مجال الرؤية','Lens'),c.fov,25,97,1,v=>G.capture.zoom=v)
  panels.slider(sliders,'light',L('الضوء','Light'),1,.35,2.7,.05,v=>G.capture.light=v)
 }
 function scrub(age,paused){
  if(!$('seek'))return
  $('seek').value=age
  txt('position',age.toFixed(1)+' / '+Number($('seek').max).toFixed(1))
  txt('toggle',paused?L('تشغيل','Play'):L('توقّف','Pause'))
 }
 G.ui={init,open,close,resetClock,notify,news,direction,front,saved,alert,starting,refresh,hud,rebind,command,toggleCompass,photo,scrub}
}

// Both layouts route remapped keys through the same touch actions.
function fieldInput(G,locked){
 const moveKeys={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}
 const binding=code=>Object.keys(G.prefs.controls).find(k=>G.prefs.controls[k]===code)
 G.key=e=>{
  if(G.ui.rebind(e))return true
  if(e.ctrlKey||e.altKey||e.metaKey||locked())return true
  const code=e.code,k=binding(code)
  if(G.photograph){G.capture.key(e);return true}
  if(G.overlay){
   if(!e.repeat&&code==='Escape'&&G.overlay!=='home'){e.preventDefault();G.back()}
   else if(G.overlay==='orders'&&!e.repeat&&/^Digit[1-8]$/.test(code))G.ui.command(Number(code.slice(-1))-1)
   return true
  }
  if(!run)return !demo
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
  if(k==='zoom'&&!G.overlay)focusGun(false)
  if(moveKeys[k])keys[moveKeys[k]]=false
 }
}
