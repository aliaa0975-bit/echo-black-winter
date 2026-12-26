// Native controls keep keyboard, screen-reader and touch behaviour consistent.
function dawnLibrary(G){
 const E=EchoCampaign,o=G.prefs,season=G.season,db=season.maps
 const tag=n=>String(n).padStart(2,'0')
 const title=n=>n===1?'الحلقة الأولى':'الحلقة '+tag(n)
 const gear='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><path d="M3 7h9m6 0h3M3 17h3m6 0h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/></svg>'
 const list='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v5H3zM14 15h7v5h-7z"/></svg>'
 $('menu').insertAdjacentHTML('beforeend',`
  <nav id="dawnNav" dir="rtl">
   <button id="chapterList">${list}الحلقات</button>
   <button id="deviceSetup">${gear}الإعدادات</button>
  </nav>
  <button type="button" id="chapterNext" hidden>الحلقة التالية ←</button>
  <div id="loadSupply" hidden role="status"><progress id="supplyBar" max="1" value="0"></progress><span id="supplyLabel"></span></div>`)
 document.body.insertAdjacentHTML('beforeend',`
  <dialog id="library" dir="rtl" aria-labelledby="libTitle"><header>
    <h2 id="libTitle"></h2><button id="libBack" aria-label="إغلاق">×</button>
   </header><div id="libBody"></div><footer id="libActions"></footer></dialog>
  <output id="medalToast" role="status" dir="rtl" hidden></output>`)
 const dialog=$('library'),body=$('libBody'),buttons=$('libActions'),next=$('chapterNext')
 const current=G.index
 const name=title(current)+'  /  '+G.map.title
 $('menu').querySelector('small span').textContent=tag(current)+' · V87'
 const old=G.read()
 if(!old||current!==1)$('goal').textContent=name
 document.title='صدى | '+name+' · V87'
 const replay=()=>{if(G.seasonMode&&G.started&&$('chapterDifficulty'))$('chapterDifficulty').disabled=true;if(season.cleared[current])$('campaign').innerHTML='أعد الحلقة <span>←</span>'}
 const following=()=>{
  next.hidden=!season.cleared[current]||!season.available(current+1)
  if(!next.hidden)next.textContent='تابع إلى '+db[current].title+'  ←'
 }
 replay();following()
 if(G.seasonMode){
  $('menu').insertAdjacentHTML('beforeend','<label id="chapterDiff" dir="rtl">الصعوبة للبداية الجديدة <select id="chapterDifficulty"><option value="easy">سهل</option><option value="normal">متوسط</option><option value="hard">صعب</option></select></label>')
  const difficulty=$('chapterDifficulty');difficulty.value=o.difficulty
  difficulty.onchange=()=>{o.difficulty=difficulty.value;if(!G.started)G.data.difficulty=o.difficulty;G.savePreferences()}
  $('menu').insertAdjacentHTML('beforeend','<div id="forestTransfer" dir="rtl"><button id="chapterSaveOut">صدّر الحفظ</button><button id="chapterSaveIn">استورد الحفظ</button><input id="chapterSaveFile" type="file" accept="application/json,.json" hidden><a href="forest-offline.html">حزمة دون إنترنت</a><small id="chapterSaveStatus" role="status"></small></div>')
  const report=t=>$('chapterSaveStatus').textContent=t
  $('chapterSaveOut').onclick=()=>report(G.exportForest()?'تم تنزيل حفظ الحلقة':'لا يوجد حفظ سليم')
  $('chapterSaveIn').onclick=()=>{if(!run)$('chapterSaveFile').click()}
  $('chapterSaveFile').onchange=async()=>{
   const field=$('chapterSaveFile'),file=field.files?.[0];field.value=''
   if(!file||run)return
   try{
    if(file.size>EchoArchive.transferLimit)throw Error('size')
    const data=G.inspectForestImport(await file.text())
    if(confirm('استبدال حفظ هذه الحلقة فقط؟')&&G.importForest(data))location.reload()
   }catch{report('الملف غير صالح لهذه الحلقة')}
  }
 }
 next.onclick=()=>location.assign(G.href(current+1))
 G.menuState=state=>{
  replay();following()
  if(state!=='won')next.hidden=true
  if(state==='pause')$('goal').textContent=G.map.title+'  ·  '+Object.keys(G.data.done).length+' / '+G.route.all.length
  if(state==='won'&&!season.saved)$('goal').textContent+='  ·  تعذّر تثبيت التقدّم على الجهاز'
 }
 G.loading=()=>{
  const n=reels.filter(a=>a.get()).length
  $('loadSupply').hidden=!entering&&n===reels.length
  $('supplyBar').value=n/reels.length
  $('supplyLabel').textContent='ملفّات الصوت  '+n+' / '+reels.length
  for(const b of [next,$('deviceSetup'),$('chapterList')])b.disabled=!!entering
 }
 G.loading()
 let timer=0
 G.notify=msg=>{
  const toast=$('medalToast')
  toast.hidden=false;toast.textContent='✦   '+msg
  clearTimeout(timer);timer=setTimeout(()=>toast.hidden=true,3300)
 }
 function show(heading,content,footer=''){
  $('libTitle').textContent=heading
  body.innerHTML=content;buttons.innerHTML=footer
  buttons.hidden=!footer
  if(!dialog.open)dialog.showModal()
  G.menuOpen=true
  body.scrollTop=0
  $('libBack').focus({preventScroll:true})
 }
 G.closeMenu=()=>{dialog.close();G.menuOpen=false}
 $('libBack').onclick=G.closeMenu
 dialog.addEventListener('cancel',e=>{e.preventDefault();G.closeMenu()})
 dialog.addEventListener('close',()=>{G.menuOpen=false})
 function chapters(){
  const medals=Object.entries(E.awards)
  const count=Object.keys(season.medals).length
  show('حلقات الشتاء الأسود',`
   <div class="chapterGrid">${db.map(({id,title,location})=>{
    const open=season.available(id),clear=season.cleared[id]
    let save=false
    try{save=['a','b'].some(k=>!!localStorage.getItem(E.chapterKey(id,G.seasonMode,G.previewMode)+k))}catch{}
    const status=!open?'أكمل الحلقة '+tag(id-1):clear?'✓  مكتملة':save?'الحفظ متاح':'متاحة'
    return `<button type="button" class="sceneTile ${id===current?'selected':''}" ${open?'':'disabled'} data-chapter="${id}">
     <img src="${G.seasonMode?'dawn/stills/season-'+tag(id)+'.svg':'dawn/stills/01.webp'}" alt="" loading="lazy">
     <bdi>${tag(id)}</bdi><span>${status}</span>
     <strong>${title}</strong><small>${G.seasonMode?G.season.maps[id-1].landscape:E.names[id-1][0]} · ${location}</small></button>`
   }).join('')}</div>
   <p><a href="./?episode=1&amp;preview=1">معاينة الحلقات الـ15 دون تغيير تقدم القصة</a> · <a href="./?episode=1">الموسم الرئيسي</a> · <a href="./?episode=1&amp;prologue=1">قبل الفجر (الحلقة الأصلية المحفوظة)</a> · <a href="./?forest=1">الغابة الحرة</a></p><h3>الإنجازات  ${count} / ${medals.length}</h3><div class="medals">${medals.map(([code,name])=>
    '<span class="'+(season.medals[code]?'unlocked':'')+'">'+(season.medals[code]?'✦ ':'◇ ')+name+'</span>').join('')}</div>
   <p class="licences"><a target="_blank" rel="noopener" href="dawn/materials/credits.txt">حقوق الخامات الجديدة</a><a target="_blank" rel="noopener" href="models/credits.txt">المجسّمات والحركة</a><a target="_blank" rel="noopener" href="textures/credits.txt">الخامات الأصلية</a></p>`)
  for(const b of body.querySelectorAll('[data-chapter]'))b.onclick=()=>{
   const n=Number(b.dataset.chapter)
   if(!season.available(n))return
   if(n===current){G.closeMenu();return}
   if(mode==='pause'&&!G.film.active&&!G.inCombat())G.save(true)
   if(mode==='pause'&&G.inCombat()&&!confirm('بوسط الاشتباك راح ترجع لآخر نقطة حفظ. تغادر الحلقة؟'))return
   location.assign(G.href(n))
  }
 }
 $('chapterList').onclick=chapters
 const hardware=['جودة الخامات','الظلال','الإضاءة','النباتات','تفاصيل الطقس']
 function preferences(){
  const draft={...o}
  const select=(key,title)=>`<label class="option"><span>${title}</span><select dir="ltr" name="${key}">
    ${E.labels.map((v,i)=>'<option value="'+i+'" '+(o[key]===i?'selected':'')+'>'+v+'</option>').join('')}</select></label>`
  const range=(key,title,min,max,step=.01)=>`<label class="slider"><span>${title}</span><output>${o[key]}</output>
   <input type="range" dir="ltr" name="${key}" min="${min}" max="${max}" step="${step}" value="${o[key]}"></label>`
  const check=(key,title)=>`<label class="toggle"><input type="checkbox" name="${key}" ${o[key]?'checked':''}>${title}</label>`
  show('إعدادات اللعبة',`<div class="mix">
   <fieldset><legend>الصورة</legend>
    <div class="pixelReadout">دقّة الرسم الحالية <bdi id="actualPixels">${G.displayReadout().current}</bdi></div>
    <label class="option"><span>دقّة الرسم</span><select name="pixelTarget">
     ${EchoDisplay.edges.filter(e=>e<=G.device.maxEdge&&(!G.device.mobile||e<=1920)).map((v,i)=>
     '<option value="'+v+'" '+(v===o.pixelTarget?'selected':'')+'>'+(['تلقائية','دقّة الشاشة','HD · 1280','Full HD · 1920','QHD · 2560','4K · 3840'][i])+'</option>').join('')}
    </select></label>
    <p id="targetSize"></p>
    ${select('preset','جودة العرض')}${E.levels.map((k,i)=>select(k,hardware[i])).join('')}
${G.enhanced?'<label class="option"><span>هدف معدل الإطارات</span><select name="targetFPS">'+[0,30,60].map(v=>'<option value="'+v+'" '+(o.targetFPS===v?'selected':'')+'>'+(v?String(v)+' FPS':'تلقائي')+'</option>').join('')+'</select></label>':''}
    ${check('adaptive','تعديل الدقّة تلقائياً')}${check('grade','التدرّج اللوني السينمائي')}
    <p id="applyHint"></p></fieldset>
   <fieldset><legend>التحكّم والكاميرا</legend>${range('look','حساسية النظر',.3,2.2,.05)}${range('fov','مجال الرؤية °',49,91,1)}
    ${range('motion','اهتزاز الكاميرا',0,1,.05)}${range('lift','ارتفاع أزرار اللمس',10,30,1)}
    ${check('reduced','حركة خفيفة')}${check('lefty','عكس جهات اللمس')}${check('noFlash','تقليل الوميض')}${check('contrast','تباين عالٍ')}${check('hands','إظهار السلاح واليدين')}</fieldset>
   ${G.enhanced?`<fieldset><legend>التحكّم وإمكانية القراءة</legend>
    ${range('textSize','حجم النصوص',.85,1.55,.05)}
    ${check('gamepad','استخدام يد التحكم')}
    ${range('padLook','حساسية عصا النظر',.4,2.3,.05)}
    ${range('deadzone','المنطقة الميتة للعصا',.06,.38,.01)}
    ${check('invertPad','عكس الاتجاه العمودي للعصا')}
    ${check('rumble','اهتزاز الجهاز أو يد التحكم عند الدعم')}
    <p>العصا اليسرى للحركة واليمنى للنظر. ⁦LT / RT⁩ للتقريب والإطلاق، ⁦A⁩ للتفاعل، ⁦B⁩ للانحناء، ⁦X⁩ للتلقيم، ⁦Y⁩ للتبديل، ⁦LB / RB⁩ للكاتم والقنبلة. السهمان ↑ للضماد و↓ لفحص السلاح.</p>
    ${touch?`<button class="input-extra" id="moveKeys">رتّب أزرار اللمس</button>
    <p>ترتيب مستقل لكل اتجاه شاشة.</p>
    ${window.DeviceMotionEvent&&isSecureContext?
    `${check('gyro','توجيه النظر بإمالة الجهاز')}${range('gyroLook','حساسية الجيروسكوب',.25,3,.05)}<p id="motionInfo">يلزم سماح الجهاز بالوصول إلى مستشعر الحركة.</p>`:'<p>مستشعر الحركة غير متاح في هذا المتصفح.</p>'}`:''}
   </fieldset>`:''}
   <fieldset><legend>الصوت</legend>${range('volume','الصوت العام',0,1)}${range('score','الموسيقى',0,1)}
    ${range('speech','النداءات',0,1)}${range('fx','أصوات البيئة والمؤثرات',0,1)}${check('subtitles','نصّ النداءات')}
    <p>تُحفظ الخيارات على هذا الجهاز. الحفظ التلقائي مستقل لكل حلقة.</p></fieldset>
  </div>`,'<span id="libMessage" role="status"></span><button id="applyDevice">حفظ</button>')
  const inputs=body.querySelectorAll('[name]')
  const needsBuild=()=>['preset',...E.levels].some(k=>draft[k]!==o[k])
  function update(){
   const scale=EchoDisplay.fit(draft,renderWidth,renderHeight,devicePixelRatio||1,G.device)
   $('actualPixels').textContent=G.displayReadout().current
   $('targetSize').textContent='الحدّ حسب الشاشة والجهاز  ⁦'+Math.floor(renderWidth*scale)+' × '+Math.floor(renderHeight*scale)+'⁩'+(draft.adaptive?'  ·  يقل تلقائياً عند بطء الرسم':'')
   const blocked=needsBuild()&&mode==='pause'&&(G.inCombat()||G.film.active||!!G.data.battle)
   $('applyDevice').disabled=blocked
   $('applyDevice').textContent=needsBuild()?'حفظ وإعادة تحميل':'حفظ'
   $('applyHint').textContent=!needsBuild()?'':blocked?'غيّر مستوى الرسومات بعد المشهد والاشتباك.':'تحتاج تغييرات الرسومات إعادة تجهيز الخريطة. تبقى نقطة الحفظ.'
  }
  const reflow=()=>{if(dialog.open&&$('actualPixels'))update()}
  window.addEventListener('resize',reflow)
  dialog.addEventListener('close',()=>window.removeEventListener('resize',reflow),{once:true})
  for(const el of inputs)el.oninput=()=>{
   const key=el.name
   draft[key]=el.type==='checkbox'?el.checked:Number(el.value)
   if(el.type==='range')el.previousElementSibling.textContent=el.value
   if(key==='preset'){
    E.setLevel(draft.preset,draft)
    for(const field of inputs)if(E.levels.includes(field.name))field.value=draft[field.name]
   }
   update()
  }
  update()
  if($('moveKeys'))$('moveKeys').onclick=()=>G.controls.layout.edit()
  $('applyDevice').onclick=async()=>{
   const reload=needsBuild()
   if(G.controls&&draft.gyro&&!G.controls.gyro&&$('motionInfo')){
    const allowed=await G.controls.ask()
    if(!allowed){
     $('motionInfo').textContent='ما حصلنا على إذن الحركة. تگدر تسمح بيه من إعدادات الجهاز أو تحفظ من دونه.'
     draft.gyro=false;body.querySelector('[name=gyro]').checked=false
     $('libMessage').textContent='تعذّر تفعيل الميل. احفظ مجدداً لتطبيق الخيارات الأخرى.'
     $('motionInfo').scrollIntoView({block:'nearest'})
     return
    }
   }
   if(reload&&mode==='pause'&&!G.save(true)){$('libMessage').textContent='تعذّر حفظ التقدم. لن نعيد التحميل.';return}
   Object.assign(o,draft)
   G.applyPreferences()
   if(!G.savePreferences()){$('libMessage').textContent='التخزين محجوب. الخيارات لهذه الجلسة فقط.';return}
   G.closeMenu()
   if(reload)location.reload()
  }
 }
 $('deviceSetup').onclick=preferences
}
