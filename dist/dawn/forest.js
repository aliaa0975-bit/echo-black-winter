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
  G.beginWalk(false);G.save()
 }
 G.forestMenu=()=>{
  document.documentElement.setAttribute('data-forest','')
  document.title='صدى | غابة الصنوبر'
  $('menu').querySelector('small span').textContent='FOREST'
  $('chapterList').hidden=$('chapterNext').hidden=$('dawnBack').hidden=true
  $('goal').textContent=G.recovered?'غابة الصنوبر · استعدنا آخر حفظ سليم':'غابة الصنوبر'
  $('campaign').textContent=G.read()?'دخول من البداية':'ادخل الغابة'
  $('campaign').onclick=()=>{
   if(G.read()&&!confirm('تبدأ تجربة الغابة من جديد؟ حفظ الحلقة يبقى مثل ما هو.'))return
   G.launch('new')
  }
  $('menu').querySelector('.pc').innerHTML='<kbd>WASD</kbd> حركة　<kbd>I</kbd> فحص السلاح<br><kbd>M</kbd> أجواء الغابة　<kbd>P</kbd> توقّف'
  $('menu').querySelector('.touch').innerHTML='حرّك العصا واسحب للنظر حولك<br>المس عدّاد الطلقات لفحص السلاح'
  $('dawnMap').innerHTML='الأجواء <kbd>M</kbd>'
  $('dawnMap').setAttribute('aria-label','أجواء الغابة')
  G.menuState=state=>{
   $('goal').textContent=state==='pause'?'غابة الصنوبر':'ارجع إلى آخر نقطة بالغابة'
   $('campaign').textContent='دخول من البداية'
  }
 }
 G.forestPanel=panel=>{
  const skies=[['أول الفجر',5.69,31],['شمس الصبح',8.12,114],['مطر غزير',10.11,26],['الغروب',17.48,319],['ضوء القمر',21.71,113]]
  panel(`<div class="forestWeather" dir="rtl"><small>ECHO　/　FOREST</small><h2>أجواء الغابة</h2>
   <p>دقّة الرسم <bdi dir="ltr">${G.displayReadout().current}</bdi></p>
   <div>${skies.map(([name],i)=>'<button data-light="'+i+'">'+name+'</button>').join('')}</div>
   <p>افتح الإعدادات من قائمة التوقف لتعديل الخامات والظلال والإضاءة.</p>
   <button id="forestSave">احفظ هنا</button></div>`)
  $('forestSave').onclick=()=>{if(G.save())G.closePanel();else $('forestSave').textContent='تعذّر الحفظ على الجهاز'}
  for(const b of document.querySelectorAll('[data-light]'))b.onclick=()=>{
   const [,hour,weather]=skies[Number(b.dataset.light)]
   G.data.atmosphere={at:G.data.activeTime,hour,weather}
   G.refreshClimate(G.data.activeTime);G.closePanel()
  }
 }
 return {get active(){return active},direct:arrival,skip,camp(){}}
}
