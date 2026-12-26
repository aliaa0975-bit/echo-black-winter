function dawnUI(G){
 const R=G.route,p=c.position
 const distance=q=>Math.round(Math.hypot(q.x-p.x,q.z-p.z))
 const time=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
 const count=d=>Object.keys(d.done).length
 let until=0,refresh=-1,ring=''
 $('pause').innerHTML='<svg width="15" height="16" fill="currentColor" aria-hidden="true"><path d="M2 1h4v14H2zM10 1h4v14h-4z"/></svg>'
 document.title='صدى | الحلقة الأولى · قبل الفجر'
 document.body.insertAdjacentHTML('beforeend',`
 <div id="dawnFilm" hidden dir="rtl"><div id="dawnLine"></div><button id="skipDawn">تخطَّ المشهد</button></div>
 <section id="dawnPanel" dir="rtl" hidden role="dialog" aria-modal="true" aria-label="دفتر الميدان">
  <div id="dawnPaper"><div id="dawnSheet"></div><button id="closeDawn">تابع اللعب</button></div>
 </section>
 <div id="dawnTools" hidden dir="rtl"><button id="dawnMap" aria-label="الخريطة والدفتر">خريطة <kbd>M</kbd></button><button id="dawnMeds" aria-label="ضماد">✚ ٢</button></div>
 <div id="dawnGuide" dir="rtl" hidden><div id="dawnObj"></div><div id="dawnDir"></div></div>
 <div id="dawnAlert" role="status" dir="rtl" hidden></div>
 <div id="dawnCheck" hidden dir="rtl">✓ حُفظت النقطة</div>`)
 const toggle=show=>{
  $('dawnGuide').hidden=$('dawnTools').hidden=!show
  if(!show)$('dawnAlert').hidden=$('dawnCheck').hidden=true
 }
 G.showHud=toggle
 $('dawnLink').hidden=$('files').hidden=$('credits').hidden=true
 $('listen').hidden=$('listenP').hidden=$('district').hidden=true
 $('campaign').innerHTML='ابدأ الحلقة <span>←</span>'
 $('menu').querySelector('.pc').innerHTML='<kbd>WASD</kbd> حركة &nbsp; <kbd>E</kbd> تفاعل &nbsp; <kbd>M</kbd> خريطة<br><kbd>H</kbd> ضماد &nbsp; <kbd>Q</kbd> تبديل السلاح &nbsp; <kbd>P</kbd> توقّف'
 $('menu').querySelector('.touch').innerHTML='حرّك العصا واسحب للتصويب<br>اضغط على الهدف للتفاعل والخريطة لتغيير المسار'
 $('menu').querySelector('small').innerHTML='<svg width="39" height="20" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M1 8v4m5-8v12m5-15v18m5-14v10m5-8v6m5-11v16m5-12v8m5-6v4"/></svg> ECHO <span> 01</span>'
 $('weapon').insertAdjacentHTML('beforebegin','<button type="button" id="dawnInspect" aria-label="افحص السلاح" aria-keyshortcuts="I" title="فحص السلاح · I" dir="ltr"></button>')
 const inspect=$('dawnInspect')
 inspect.append($('weapon'),$('ammo'))
 inspect.onclick=()=>{
  if(G.busy())return
  if(!G.motionRig.request())G.message('اثبت بمكان آمن واخرج من التصويب حتى تفحص السلاح.',2.1)
  else lockView()
 }
 $('menu').insertAdjacentHTML('beforeend','<a id="dawnBack" href="./">العودة إلى خطّ الصمت</a>')
 const old=G.read()
 $('titleText').textContent='صدى'
 $('goal').textContent=old?G.map.title+' · آخر حفظ '+count(old)+' / '+R.all.length+' · '+time(old.activeTime):G.map.title+' · '+G.map.location
 $('start').hidden=!old||!!old.done[R.all.at(-1).id]
 $('start').textContent='تابع من نقطة الحفظ'
 $('menu').classList.toggle('hasDawnSave',!$('start').hidden)
 $('retry').hidden=true
 $('campaign').onclick=()=>{
  const checkpoint=G.read()
  if(checkpoint&&!checkpoint.done[R.all.at(-1).id]){
   if(!confirm('تبدأ من جديد وتمسح نقطة حفظ «'+G.map.title+'»؟'))return
  }
  G.launch('new')
 }
 $('start').onclick=()=>G.launch(mode==='pause'?'resume':'load')
 $('retry').onclick=()=>G.launch('load')
 $('skipDawn').onclick=()=>{G.film.skip();if(run&&!G.busy())lockView()}
 $('dawnMeds').onclick=()=>G.medical()
 $('dawnMap').onclick=()=>G.journal()
 $('closeDawn').onclick=()=>G.closePanel()
 G.message=(line,duration=4)=>{
  $('dawnAlert').textContent=line;until=clock+duration
 }
 function angle(q){return Math.atan2(q.x-p.x,p.z-q.z)+yaw}
 G.compass=(q,lead,danger,friend,look)=>{
  if(clock<refresh&&clock>refresh-.15)return
  refresh=clock+.108
  const d=G.data,lookout=q.kind==='look'&&G.atLookout()&&G.feet>7
  $('info').textContent='♥ '+Math.ceil(hp)
  $('info').style.setProperty('--health',Math.max(0,hp)+'%')
  $('progress').textContent=count(d)+' / '+R.all.length
  $('dawnMeds').textContent='✚ '+d.meds
  $('dawnCheck').hidden=!(G.savedUntil>clock)||G.noStorage
  $('dawnAlert').hidden=clock>=until
  let alert=bots.some(a=>a.alert&&a.visibleTarget)?'اشتباك':bots.some(a=>!a.alert&&a.investigate>clock)?'الدورية تفتّش':bots.some(a=>a.alert&&a.activityName==='search')?'فقدوا أثرك':''
  if(G.trial){
   const bench=G.bench?.session,route=bench?.route
   $('progress').textContent=alert||(bench?.active?'قياس '+Math.floor(bench.counters.activeSeconds)+' ث':'الغابة')
   if(route&&!route.complete&&bench.active){
    const target=route.current
    $('dawnObj').textContent='محطة '+(route.index+1)+' / '+route.size+' · '+target.name
    const bar=$('dawnDir');if(!bar.firstChild)bar.innerHTML='<b aria-hidden="true">↑</b> <span></span>'
    bar.firstChild.style.transform='rotate('+angle(target)+'rad)';bar.lastChild.textContent=distance(target)+' م · اثبت ٤ ثوانٍ'
    bar.classList.remove('red')
   }else{$('dawnObj').textContent='';$('dawnDir').textContent=''}
   return
  }
  if(G.seasonMode){const stage=R.stageOf(d);$('progress').textContent='مرحلة '+(stage+1)+'/8 · '+Math.floor(d.stageCombat[stage]/60)+' / 15 د قتال'}
  const name=G.atLookout()&&q.kind!=='look'?'انزل من منحدر المرصد':lookout?'قرّب على الجسر لثانيتين':q.title
  $('dawnObj').textContent=name
  const text=(lookout&&zoom?Math.round(look*50)+'٪':distance(lead)+' م')+
    (G.battleHint?'  ·  '+G.battleHint:q.key==='support'?'  ·  القافلة '+time(Math.max(0,R.minimum-d.activeTime)):friend>7?'  ·  المرافق '+Math.round(friend)+' م':alert?'  ·  '+alert:'')
  const bar=$('dawnDir')
  if(!bar.firstChild)bar.innerHTML='<b aria-hidden="true">↑</b> <span></span>'
  bar.firstChild.style.transform='rotate('+angle(lead)+'rad)'
  bar.lastChild.textContent=text
  bar.classList.toggle('red',danger||!!alert)
 }
 function panel(markup){
  G.overlay=true;G.touchInput.reset();keys={};held=queued=false;jx=jy=0;last=padId=null;focusGun(false)
  G.hadLock=false;document.exitPointerLock?.()
  $('dawnPanel').hidden=false;$('dawnSheet').innerHTML=markup
  $('dawnPaper').scrollTop=0
  $('closeDawn').focus({preventScroll:true})
  toggle(false)
 }
 G.closePanel=()=>{
  $('dawnPanel').hidden=true;G.closedAt=performance.now();G.overlay=false;toggle(true);G.timerStart();lockView()
 }
 function map(){
  const el=$('dawnAtlas'),a=el.getContext('2d'),w=el.width,h=el.height
  const X=x=>(x+740)*w/1480,Y=z=>(z+945)*h/1940
  a.fillStyle='#152c2c';a.fillRect(0,0,w,h)
  a.strokeStyle='#91b5a52e';a.lineWidth=1
  for(let x=0;x<w;x+=40)for(let y=0;y<h;y+=40)a.strokeRect(x,y,40,40)
  if(!G.seasonMode){a.fillStyle='#396677';a.fillRect(0,Y(-40),w,Y(40)-Y(-40));a.fillStyle='#dab875';a.fillRect(X(0)-5,Y(-43),10,Y(43)-Y(-43))}
  a.strokeStyle='#a0987370';a.lineWidth=3
  for(let {points} of Object.values(R.chains)){
   a.beginPath();for(let q of points)a.lineTo(X(q.x),Y(q.z));a.stroke()
  }
  const dot=(q,color,r)=>{a.fillStyle=color;a.beginPath();a.arc(X(q.x),Y(q.z),r,0,6.29);a.fill()}
  for(let q of R.all)if(G.data.done[q.id])dot(q,'#94bc9d',4)
  for(let q of G.world.cuts){
   a.strokeStyle=G.data.opened[q.id]?'#54e4dc':'#999589';a.lineWidth=3;a.strokeRect(X(q.x)-6,Y(q.z)-6,12,12)
  }
  a.font='bold 21px Arial';a.textAlign='center'
  for(let [label,x,z] of (G.seasonMode?G.map.stages.map(s=>['قطاع '+(s.index+1),s.x,s.z]):[['شمال ↑',0,-881],['محطة النقل',220,-286],['السوق',0,-520],['الجسر',-162,0],['القرية',-30,590],['المغارة',-540,280],['المنشرة',477,605],['الكهف',0,881]])){
   if(G.seasonMode){const stage=G.map.stages.find(q=>q.x===x&&q.z===z);const current=R.stageOf(G.data);a.fillStyle=stage.index<current?'#82c487':stage.index===current?'#f7bc5c':'#9b817e';a.fillRect(X(x)-10,Y(z)-10,20,20)}
   a.fillStyle='#ede4c6';a.fillText(label,X(x),Y(z)-14)
  }
  for(let q of G.targets())dot(q,q===G.target()?'#ffc551':'#f4e6b9',10)
  a.translate(X(p.x),Y(p.z));a.rotate(-yaw);a.beginPath();a.moveTo(0,-17);a.lineTo(11,11);a.lineTo(0,6);a.lineTo(-11,11);a.closePath()
  a.fillStyle='#74f9ff';a.fill();a.strokeStyle='#071c1c';a.stroke()
 }
 G.journal=()=>{
  if(G.overlay){G.closePanel();return}
  if(G.busy())return
  if(G.trial){G.forestPanel(panel);return}
  const d=G.data,goals=G.targets(),target=G.target()
  panel(`<div class="journal"><div><canvas id="dawnAtlas" width="600" height="760" aria-label="خريطة المنطقة"></canvas>
   <p>▲ أنت  ·  ● هدف  ·  □ ممر مختصر</p></div><div>
   <small>BLACK WINTER   /   ${String(G.index).padStart(2,'0')}</small><h2>${G.map.title} · دفتر الميدان</h2>
   ${goals.map(q=>`<button data-path="${G.seasonMode?q.id:q.key}" class="${q===target?'chosen':''}">${G.seasonMode?(q.optional?'اختياري':'الهدف الرئيسي'):R.chains[q.key].name} · ${distance(q)} م<br>${q.title}</button>`).join('')}
   <p>${d.battle?'ابقَ ضمن ٥٥ م من نقطة الدفاع.':d.follower?'رافق الناجي حتى يصل إلى الموقع التالي.':goals.length>1?'اختر درباً لتوجيه السهم. افتح الممرات من الشمال وخذ المؤن من الصناديق قرب براميل النار.':'السهم يشير إلى وجهتك. عند الدفاع اتبع السهم الأحمر نحو الحرس.'}</p>
   <p>${G.seasonMode?'المرحلة '+(R.stageOf(d)+1)+' / 8 · القتال المعتمد '+time(d.stageCombat[R.stageOf(d)])+' / 15:00 · '+(G.previewMode?'معاينة اختبار (لا تفتح الموسم)':'وضع القصة'):''}</p><p>اللعب <bdi>${time(d.activeTime)}</bdi> · القتال <bdi>${time(d.combat)}</bdi><br>${G.seasonMode?'الملفات الاختيارية: '+Object.keys(d.extras||{}).length+' / '+R.optional.length:'وصول القافلة بعد '+time(Math.max(0,R.minimum-d.activeTime))}<br>المسافة ${(d.walked/1000).toFixed(2)} كم · إنذارات الغابة ${Object.keys(d.alarms).length}</p>
   <details><summary>التحكّم والإمداد</summary><p>خذ الكلاشنكوف من جندي سقط. تلقى ضمادات وذخيرة بصناديق الخشب المعلّمة قرب براميل النار. الانحناء يخفّض صوت خطواتك. الشجيرات تخفّف ظهورك للدورية. اضغط عدّاد الطلقات أو ⁦I⁩ لفحص السلاح.</p><p>للكمبيوتر استعمل WASD للحركة، E للتفاعل، R للتلقيم، C للانحناء، F للكاتم، G للقنبلة، H للضماد وQ لتبديل السلاح. اضغط زر الماوس الأيمن أو Z لتقريب المنظار.</p></details>
   <button id="dawnSave">حفظ على هذا الجهاز</button>
   ${G.seasonMode?'<button id="chapterBench">بدء/إيقاف قياس الأداء</button><button id="downloadBench">تنزيل تقرير الأداء</button><button id="chapterExport">تصدير حفظ الحلقة</button><small id="chapterExportState"></small>':''}
   <button id="dawnCamera"></button>
   <details open><summary>الأدلة والنداءات</summary>
   ${Object.keys(d.done).reverse().map(id=>'<p>'+R.byId[id].story+'</p>').join('')||'<p>استكشف أثر القافلة عند مفترق الطرق.</p>'}</details>
   </div></div>`)
  map()
  const camera=$('dawnCamera')
  const show=()=>{camera.textContent='حركة الكاميرا  ·  '+(G.prefs.reduced?'خفيفة':'طبيعية');camera.setAttribute('aria-pressed',String(G.prefs.reduced))}
  show()
  camera.onclick=()=>{
   G.prefs.reduced=!G.prefs.reduced
   G.motion=G.prefs.reduced?Math.min(.23,G.prefs.motion):G.prefs.motion
   $('hud').classList.toggle('reduced',G.prefs.reduced)
   try{localStorage.setItem('echo.dawn.camera',G.prefs.reduced?'soft':'normal')}catch{}
   show()
  }
  $('dawnSave').onclick=()=>{$('dawnSave').textContent=G.save()?'✓ تمّ الحفظ':'الحفظ المحلي غير متاح'}
  if(G.seasonMode){
   $('chapterBench').onclick=()=>{if(G.bench.session.active)G.bench.session.stop();else G.bench.start();G.closePanel()}
   $('downloadBench').onclick=()=>G.bench.download()
   $('chapterExport').onclick=()=>$('chapterExportState').textContent=G.exportForest()?'تم تنزيل الملف':'احفظ أولاً'
  }
  for(let button of document.querySelectorAll('[data-path]'))button.onclick=()=>{
   d.selected=button.dataset.path;G.closePanel()
  }
 }
 G.puzzle=q=>{
  if(q.quiz){
   const {prompt,choices,answer}=q.quiz;let mistakes=0
   panel('<div class="puzzle"><h2>'+q.title+'</h2><p>'+prompt+'</p><div class="keys">'+choices.map((v,i)=>'<button data-choice="'+i+'">'+v+'</button>').join('')+'</div><p id="result" role="status"></p><button id="puzzleHelp">طلب المساعدة (تخفيض المكافأة)</button></div>')
   $('puzzleHelp').onclick=()=>{
    if(confirm('تجاوز اللغز بالمساعدة؟ لا تُمنح مكافأة الحل المستقل.')){
     G.data.assisted[q.id]=true;G.closePanel();G.complete(q)
    }
   }
   for(const b of document.querySelectorAll('[data-choice]'))b.onclick=()=>{
    if(choices[Number(b.dataset.choice)]===answer){G.closePanel();G.complete(q)}
    else{mistakes++;$('result').textContent='راجع الدليل وحاول مجدداً.'+(G.data.difficulty==='easy'||G.data.difficulty==='normal'&&mistakes>=2?' التلميح: '+answer:'')}
   }
   return
  }
  const code=R.codes[q.id],repair=q.kind==='repair'
  const target=code|| (repair?'3124':'2413')
  ring=''
  const labels=repair?['المصهر','الذراع','الكابل','التشغيل']:['الجرس','الأرضي','الإشارة','البطارية']
  const hint=code?'ارجع لدليل '+({lamp:'المكتب',tower:'بيت الطبيب',switch:'الجذوع',station:'التذاكر'}[q.id])+' بالدفتر، واضبط الأرقام من اليسار.':(repair?'ثبّت الكابل، ركّب المصهر، ارفع الذراع ثم شغّل الجهاز.':'افصل الأرضي ثم البطارية، وبعدها الجرس وخط الإشارة.')
  panel(`<div class="puzzle"><small>${code?'HF   /   03':'FIELD   /   04'}</small><h2>${q.title}</h2><p>${hint}</p>
   <output dir="ltr" id="dial"></output><div class="keys">${[...(code?'123456789':'1234')].map(k=>'<button data-n="'+k+'">'+(code?k:labels[+k-1])+'</button>').join('')}</div>
   <p id="result"></p><button id="clearDial">مسح</button>
   ${code?'<details><summary>الدليل</summary><p>'+R.byId[({lamp:'ledger',tower:'house',switch:'yard',station:'ticket'})[q.id]].story+'</p></details>':''}</div>`)
  const display=()=>{$('dial').textContent=ring.padEnd(target.length,'–').split('').join('   ')}
  display()
  $('clearDial').onclick=()=>{ring='';display();$('result').textContent=''}
  for(let b of document.querySelectorAll('[data-n]'))b.onclick=()=>{
   ring+=b.dataset.n;display();clip('receiver',.18)
   if(ring===target){G.closePanel();G.complete(q);return}
   if(ring.length===target.length){ring='';$('result').textContent='ما اشتغل. راجع الترتيب وحاول مرة ثانية.'}
  }
 }
 G.summary=state=>{
  toggle(false);$('dawnPanel').hidden=$('dawnFilm').hidden=true
  const d=G.data,won=state==='won',pause=state==='pause'
  $('menu').classList.toggle('hasDawnSave',!won&&!pause)
  $('start').hidden=won;$('retry').hidden=true;$('campaign').hidden=pause;$('district').hidden=true
  $('start').textContent=pause?'تابع اللعب':'ارجع إلى آخر حفظ'
  $('titleText').textContent=won?(G.seasonMode?'اكتملت الحلقة':'عبرت القافلة'):pause?'توقّف':'سقطت'
  $('goal').textContent=won?R.all.at(-1).story:pause?G.map.title+'  ·  '+count(d)+' / '+R.all.length:'ارجع للساتر واستعمل الضماد'
  G.menuState?.(state)
  if(won){
   for(let el of $('menu').querySelectorAll('p'))el.textContent='لعب '+time(d.activeTime)+'  ·  قتال '+time(d.combat)+'  ·  '+d.route
  }
 }
}
