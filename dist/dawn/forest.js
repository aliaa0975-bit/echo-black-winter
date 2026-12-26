// The same trees, paths, patrols and interaction code as Before Dawn.
// This view deliberately has its own save slots and no story triggers.
function dawnForest(G){
 const p=c.position
 let active=true
 function arrival(){
  G.travel(-64,686)
  G.data.atmosphere={at:G.data.activeTime,hour:7.06,weather:116}
  yaw=-1.17;pitch=-.093;c.rotation.set(pitch,yaw,0,'YXZ')
  G.refreshClimate(G.data.activeTime);G.world.draw()
 }
 function skip(){active=false}
 G.forestStart=()=>{
  if(G.started){
   G.restore({...G.route.fresh(),x:-64,z:686,yaw:-1.17,feet:0})
  }
  G.resetSlots();G.started=true;skip();arrival()
  Object.assign(kit,{rifle:true,ak:180,pistol:48,grenades:3})
  sidearm=swapTo=false;stored=P19.capacity;rounds=AK.capacity
  G.beginWalk(false);radio('wood',4,9);G.save()
 }
 G.forestMenu=()=>{
  document.documentElement.setAttribute('data-forest','')
  document.title='صدى | غابة الصنوبر V88'
  $('menu').querySelector('small span').textContent='FOREST · V88'
  $('chapterList').hidden=$('chapterNext').hidden=$('dawnBack').hidden=true
  $('goal').textContent=G.recovered?'غابة الصنوبر · استعدنا آخر حفظ سليم':'غابة الصنوبر'
  $('campaign').textContent=G.read()?'دخول من البداية':'ادخل الغابة'
  $('campaign').onclick=()=>{
   if(G.read()&&!confirm('تبدأ تجربة الغابة من جديد؟ حفظ الحلقة يبقى مثل ما هو.'))return
   G.launch('new')
  }
  $('menu').querySelector('.pc').innerHTML='<kbd>WASD</kbd> حركة　<kbd>I</kbd> فحص السلاح<br><kbd>M</kbd> الأجواء والنشاطات　<kbd>P</kbd> توقّف'
  $('menu').querySelector('.touch').innerHTML='حرّك العصا واسحب للنظر حولك<br>المس عدّاد الطلقات لفحص السلاح'
  $('dawnMap').innerHTML='الأجواء والنشاطات <kbd>M</kbd>'
  $('dawnMap').setAttribute('aria-label','أجواء الغابة ونشاطات الاستكشاف')
  const transfer=document.createElement('div');transfer.id='forestTransfer';transfer.dir='rtl'
  transfer.innerHTML='<button id="forestExport" type="button">صدّر حفظ الغابة</button><button id="forestImport" type="button">استورد حفظ الغابة</button><input id="forestFile" type="file" accept="application/json,.json" hidden><a href="./?episode=1">الحلقات</a><a href="forest-offline.html">حزمة بدون إنترنت</a><small id="forestTransferStatus" role="status"></small>'
  $('dawnNav').after(transfer)
  const status=text=>$('forestTransferStatus').textContent=text
  $('forestExport').onclick=()=>status(G.exportForest()?'نزل ملف الحفظ.':'ماكو حفظ سليم للتصدير.')
  $('forestImport').onclick=()=>{if(!run)$('forestFile').click()}
  $('forestFile').onchange=async()=>{
   const input=$('forestFile'),file=input.files?.[0];input.value=''
   if(!file||run)return
   if(file.size>EchoArchive.transferLimit){status('الملف أكبر من حجم حفظ الغابة.');return}
   let data
   try{data=G.inspectForestImport(await file.text())}catch{status('هذا مو ملف حفظ غابة صالح. ما تغيّر الحفظ.');return}
   if(run||!confirm('تستبدل نقطة حفظ الغابة بهذا الملف؟ تبقى النسخة السابقة للاسترجاع، وحفظ الحلقة ما يتغيّر.'))return
   if(!G.importForest(data)){status('تعذّر الاستيراد. بقي الحفظ السابق.');return}
   status('تم استيراد الحفظ. جاري إعادة فتح الغابة.');location.reload()
  }
  G.menuState=state=>{
   $('goal').textContent=state==='pause'?'غابة الصنوبر':'ارجع إلى آخر نقطة بالغابة'
   $('campaign').textContent='دخول من البداية'
  }
 }
 G.forestPanel=panel=>{
  const skies=[['أول الفجر',5.69,31,'natural'],['شمس الصبح',8.12,114,'still'],['الظهيرة',12.4,114,'still'],['العصر',15.5,114,'still'],['مطر خفيف',10.11,26,'drizzle'],['مطر غزير',10.11,26,'natural','heavy'],
   ['ضباب كثيف',6.68,67,'fog'],['ثلج',9.18,62,'snow'],['عاصفة ثلجية',10.24,62,'snow','blizzard'],['مطر ثلجي',10.24,62,'snow','sleet'],['غبار ورياح',13.2,84,'sand'],
   ['الغروب',17.48,319,'natural'],['ضوء القمر',21.71,113,'still']]
  const bench=G.bench?.session,stats=bench?.report()
  panel(`<div class="forestWeather" dir="rtl"><small>ECHO　/　FOREST</small><h2>أجواء الغابة ونشاطاتها</h2><p>الوقت الحالي: <bdi>${Math.floor(G.weather.hour)}:${String(Math.floor(G.weather.hour%1*60)).padStart(2,'0')}</bdi> · تتغيّر أصوات الطبيعة مع الوقت والطقس.</p>
   <p>دقّة الرسم <bdi dir="ltr">${G.displayReadout().current}</bdi></p>
   <div>${skies.map(([name],i)=>'<button data-light="'+i+'">'+name+'</button>').join('')}</div>
   <p>افتح الإعدادات من قائمة التوقف لتعديل الخامات والظلال والإضاءة.</p>
   <section class="forestBenchmark"><h3>فحص الأداء (حتى ٣٠ دقيقة لعب فعلي)</h3>
   <p id="forestBenchStats">${stats?.started?'زمن القياس '+Math.floor(stats.activeSeconds)+' ثانية · متوسط '+(stats.averageFPS?.toFixed(1)||'—')+' FPS':'لم يبدأ قياس جديد'}</p>
   <div><button id="forestRecord">${bench?.active?'أوقف القياس':'ابدأ قياساً حراً'}</button><button id="forestRoute">مسار ثابت · ٦ محطات</button><button id="forestReport" ${bench?.hasSession?'':'disabled'}>نزّل تقرير JSON</button></div>
   <p>القياس لا يشمل القوائم، ولا يدّعي حرارة الجهاز أو استهلاك الطاقة. زمن GPU متاح فقط عند دعم الاستعلامات.</p></section>
   ${G.sceneEvents?.forestMarkup?.()||''}
   <button id="forestSave">احفظ هنا</button><button id="forestExportPanel">صدّر آخر حفظ</button></div>`)
  $('forestRecord').onclick=()=>{if(bench.active){bench.stop();G.forestPanel(panel)}else{G.bench.start();G.closePanel()}}
  $('forestRoute').onclick=()=>{if(G.bench.start(true))G.closePanel();else $('forestBenchStats').textContent='تعذّر تثبيت المحطات. ارجع لبداية الغابة.'}
  $('forestReport').onclick=()=>G.bench.download()
  $('forestExportPanel').onclick=()=>{if(!G.exportForest())$('forestExportPanel').textContent='ماكو حفظ للتصدير'}
  $('forestSave').onclick=()=>{if(G.save())G.closePanel();else $('forestSave').textContent='تعذّر الحفظ على الجهاز'}
  for(const b of document.querySelectorAll('[data-light]'))b.onclick=()=>{
   const [,hour,weather,preset,detail]=skies[Number(b.dataset.light)]
   G.data.atmosphere={at:G.data.activeTime,hour,weather,preset,...(detail?{detail}:{})}
   G.refreshClimate(G.data.activeTime);G.closePanel()
  }
 }
 return {get active(){return active},direct:arrival,skip,camp(){}}
}
