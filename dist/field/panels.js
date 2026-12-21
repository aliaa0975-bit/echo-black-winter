// Briefings, field orders, map and equipment. Save data is text only, never
// executable markup. A panel pauses the entire simulation until dismissed.
function fieldPanels(G,{el,btn,icon,content,modeName,redraw,command,notify,alert,bind,binding}){
 const R=HavenRules,F=FieldSim,A=ColdAtlas,S=HavenSettings,o=G.prefs,U=G.local,L=G.text
 const go=page=>()=>G.show(page)
 const area=i=>U((G.places||F.places)[i].slice(1))
 const date=ms=>new Date(ms).toLocaleString(o.lang==='ar'?'ar-IQ-u-nu-latn':'en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})
 const number=x=>String(x).padStart(2,'0')
 const stamp=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(number).join(':')
 const duo=m=>el(m,'div','duo'),grid=m=>el(m,'div','grid'),small=(m,s)=>el(m,'p','smallprint',s)
 const line=(m,s)=>el(m,'h3','section',s)
 const show=(m,key,title,art='',meta='',cls='row')=>btn(m,key,title,go(key),art,cls,meta)
 const label=(m,key,txt,color='')=>{
  const b=el(m,'div','datum');el(b,'span','',key)
  const v=el(b,'b','',txt);v.dir='auto';v.style.color=color;return b
 }
 function title(text,desc='',narrow=false){
  const main=el(content,'section','page'+(narrow?' narrow':''))
  const head=el(main,'header','page-title')
  btn(head,'back',L('رجوع','Back'),G.back,'back','small subtle')
  el(head,'h1','',text)
  if(run)btn(head,'return',L('العب','Play'),G.resume,'play','small resume')
  if(desc)small(main,desc)
  return main
 }
 function commit(rebuild=false){
  G.setPreferences();G.ui.refresh()
  if(rebuild)redraw()
 }
 function select(m,key,name,choices,val,onchange){
  const row=el(m,'label','option')
  el(row,'span','',name)
  const input=el(row,'select');input.name=key
  for(const [id,label] of Object.entries(choices)){
   const item=el(input,'option','',Array.isArray(label)?U(label):label)
   item.value=id
  }
  input.value=String(val)
  input.onchange=()=>onchange(input.value)
  return input
 }
 function slider(m,key,name,val,lo,hi,step,onchange){
  const row=el(m,'label','slider')
  el(row,'span','',name)
  const x=el(row,'input')
  x.type='range';x.min=lo;x.max=hi;x.step=step;x.value=val;x.name=key;x.dir='ltr'
  const output=el(row,'output','',Number(val).toFixed(step<1?2:0))
  x.oninput=()=>{output.textContent=Number(x.value).toFixed(step<1?2:0);onchange(Number(x.value))}
  return x
 }
 function toggle(m,key,name,val,fn){
  const row=el(m,'label','switch');el(row,'span','',name)
  const input=el(row,'input')
  input.type='checkbox';input.name=key;input.checked=val
  input.onchange=()=>fn(input.checked)
 }
 function check(m,key,ar,en){toggle(m,key,L(ar,en),o[key],v=>{o[key]=v;commit()})}
 function range(m,key,ar,en,lo=0,hi=1,step=.05){
  slider(m,key,L(ar,en),o[key],lo,hi,step,v=>{o[key]=v;commit()})
 }
 function choose(m,key,ar,en,items,number=false){
  return select(m,key,L(ar,en),items,o[key],v=>{o[key]=number?Number(v):v;commit()})
 }
 const rank=[['سهل','Easy'],['متوسط','Medium'],['صعب','Hard']]
 const levels=[['سينمائي','Cinematic'],['واقعي','Realistic'],['محاكاة','Simulation']]
 function axes(m,values){
  const settings=[['combat','القتال','Combat'],['puzzle','الألغاز','Puzzles'],['realism','الواقعية','Realism']]
  for(const [i,[key,ar,en]] of settings.entries()){
   const choices=i===2?levels:rank
   if(values)label(m,L(ar,en),U(choices[values[i]]))
   else choose(m,key,ar,en,choices,true)
  }
 }
 function options(){
  const m=title(L('خيارات اللعب','Game options'))
  const n=duo(m)
  show(n,'settings',L('الإعدادات','Settings'),'tuning')
  show(n,'saves',L('ملفات الحفظ','Saved games'),'save')
  btn(n,'drill',L('تدريب في الغابة','Forest drill'),()=>G.start('drill'),'target')
  const more=G.latest('endless')
  btn(n,'endless',modeName('endless'),()=>more?G.start('endless',more):G.show('restart','endless'),'endless','row',more?L('تابع','Resume'):'')
  line(m,L('صعوبة اللعب','Difficulty'))
  axes(grid(m))
  small(m,L('تُطبّق اختياراتك عند بدء لعب جديد. تحتفظ كل نقطة حفظ بدرجات الصعوبة الخاصة بها.','Applies to new games. Checkpoints retain their difficulty.'))
 }
 function home(){
  const panel=el(content,'section','home')
  const heading=el(panel,'div','heading')
  const tag=el(heading,'div','eyebrow',L('BLACK WINTER','ECHO   /   1942'))
  tag.dir='ltr'
  el(heading,'h1','',L('الشتاء الأسود','Black Winter'))
  const sub=el(heading,'div','subtitle',L('ميدان التجارب','Proving ground'))
  const marker=el(sub,'i');marker.setAttribute('aria-hidden','true')
  const nav=el(panel,'nav','mainlist')
  const save=G.latest('field')
  const launch=btn(nav,'start',save?L('متابعة الميدان','Continue'):L('دخول الميدان','Enter the field'),()=>G.start('field',save),'play','row primary')
  if(save)el(launch,'small','',area(save.data.lane))
  if(save)show(nav,'restart',L('تجربة جديدة','New field'),'plus')
  const more=G.latest('endless')
  btn(nav,'endless',modeName('endless'),()=>G.start('endless',more),'endless','row',more?L('تابع','Resume'):'')
  btn(nav,'drill',L('تدريب الفرقة','Squad training'),()=>G.start('drill'),'target')
  show(nav,'settings',L('الإعدادات','Settings'),'tuning')
  show(nav,'saves',L('ملفات الحفظ','Saved games'),'save')
  const extra=el(panel,'a','oldrange',L('ميادين صدى الأصلية','Original ECHO ranges'))
  extra.href='index.html';extra.append(icon('exit'))
  const credit=el(content,'div','coordinates');credit.dir='ltr'
  credit.append(icon('compass'));el(credit,'span','','PORT HAVEN');el(credit,'b','','1942')
 }
 function restart(mode='field'){
  const name=mode||'field',prev=G.latest(name)
  const m=title(L('تجربة جديدة','New run'),prev?L('تبدأ من جديد ويُستبدل الحفظ التلقائي لهذا الوضع فقط. يبقى حفظك اليدوي.','This replaces the automatic save for this mode. Your manual save is kept.'):'',true)
  axes(m)
  const list=G.places||F.places
  choose(m,'area','منطقة البداية','Starting sector',list.map((_,i)=>area(i)),true)
  if(name==='field')check(m,'quiet','ابدأ بلا اشتباك','Start in peace')
  btn(m,'new',modeName(name),()=>G.start(name),'play','row primary')
  if(prev)btn(m,'export',L('تنزيل الحفظ السابق','Download previous save'),()=>G.exportSave(name),'save')
 }
 function saves(){
  const m=title(L('ملفات الحفظ','Saved games'),L('الحفظ مرتبط بهذا المتصفح. نزّل نسخة حتى تنقلها بين أجهزتك.','Saves stay in this browser. Export a copy to move it between devices.'))
  for(const name of ['field','endless']){
   line(m,modeName(name))
   const exports=[]
   for(const slot of ['auto','manual']){
    const rec=G.latest(name,slot)
    if(!rec)continue
    exports.push(slot)
    const text=slot==='auto'?L('تلقائي','Automatic'):L('يدوي','Manual')
    const row=btn(m,'load-'+name+'-'+slot,text+'  ·  '+area(rec.data.lane),()=>G.start(name,rec),'play','row',stamp(rec.data.played))
    row.title=date(rec.date)
    small(m,date(rec.date)+'  ·  '+U(rank[rec.data.axes[0]])+'  /  '+U(levels[rec.data.axes[2]]))
   }
   const group=duo(m)
   for(const slot of exports){
    const auto=slot==='auto'
    if(!G.native&&!auto)continue
    const label=auto?L('تنزيل الحفظ التلقائي','Export autosave'):L('تنزيل الحفظ اليدوي','Export manual save')
    btn(group,'export-'+name+(auto?'':'-manual'),label,()=>G.exportSave(name,slot),'save')
   }
   if(!G.native||name==='endless')btn(group,'new-'+name,L('بدء جديد','Start new'),()=>G.show('restart',name),'plus')
  }
  line(m,L('نقل التقدم','Transfer'))
  btn(m,'import',L('استيراد ملف','Import a file'),()=>$('importFile').click(),'file')
 }
 function confirmImport(record){
  const m=title(L('استيراد حفظ','Import save'),L('سيتم استبدال الحفظ التلقائي لهذا الوضع.','Replaces the automatic save for this mode.'),true)
  const st=record.data
  label(m,modeName(st.mode),area(st.lane));label(m,L('الوقت','Time'),stamp(st.played))
  axes(m,st.axes)
  btn(m,'confirm',L('استيراد','Import'),()=>G.acceptImport(record),'done','row primary')
 }
 function settings(){
  const m=title(L('الإعدادات','Settings'))
  const n=duo(m)
  show(n,'access',L('العرض والوصول','Screen & access'),'screen')
  show(n,'audio',L('الصوت والترجمة','Sound & captions'),'sound')
  show(n,'controls',L('التحكم','Controls'),'keyboard')
  choose(n,'lang','اللغة','Language',{ar:'العربية',en:'English'}).onchange=e=>{o.lang=e.target.value;commit(true)}
  line(m,run?L('التجربة الحالية','Current run'):L('إعداد التجربة الجديدة','New run setup'))
  const a=grid(m)
  axes(a,run?G.state.axes:null)
  if(!run){
   const start=duo(m)
   if(!G.native)choose(start,'area','الموقع','Starting sector',F.places.map((_,i)=>area(i)),true)
   check(start,'quiet','إيقاف الاشتباكات عند البداية','Start with combat paused')
   choose(start,'climate','الطقس','Weather',F.climates);choose(start,'phase','الوقت','Time',F.phases)
  }else if(!G.training.on)show(m,'field',L('أدوات الميدان والطقس','Field tools & weather'),'tuning')
  small(m,L('تثبت مستويات القتال والألغاز والواقعية مع كل حفظ. التغييرات تخصّ التجارب الجديدة.','Difficulty and realism stay with a save. Changes apply to new runs.'))
 }
 function access(){
  const m=title(L('العرض والوصول','Screen & access')),n=duo(m)
  choose(n,'quality','الرسم','Graphics',{auto:['تلقائي','Auto'],lite:['خفيف','Light'],fine:['عالي','High']})
  choose(n,'hud','الواجهة','HUD',{auto:['تلقائية','Auto'],full:['كاملة','Full'],compact:['مختصرة','Compact'],bare:['مخفية','Minimal']})
  range(m,'fov','مجال الرؤية','Field of view',49,89,1)
  range(m,'motion','حركة الكاميرا','Camera motion')
  range(m,'font','حجم النص','Text size',.9,1.35)
  const g=duo(m)
  check(g,'contrast','تباين عالٍ','High contrast')
  check(g,'reduced','تقليل الحركة','Reduce motion')
  check(g,'noFlash','تعطيل الوميض','Disable flashes')
  check(g,'hands','إظهار السلاح واليدين','Show weapon & hands')
  check(g,'visual','مؤشرات اتجاه الصوت','Sound indicators')
  check(g,'outlines','تحديد نقاط التفاعل','Interaction outlines')
  check(g,'tips','تلميحات اللعب','Play tips')
 }
 function audio(){
  const m=title(L('الصوت والترجمة','Sound & captions'),'',true)
  range(m,'volume','الصوت العام','Master')
  range(m,'fx','المؤثرات','Effects')
  range(m,'speech','الحوار','Voices')
  range(m,'score','الموسيقى','Music')
  const n=duo(m)
  check(n,'limit','تخفيف الأصوات العالية','Limit peaks');check(n,'noRing','إيقاف الطنين','Disable ringing')
  check(n,'subtitles','الترجمة','Subtitles');check(n,'speakers','اسم المتحدث','Speaker names')
  if(typeof PortDub!=='undefined')choose(m,'dub','الدبلجة','Voice language',{en:'English',ar:'العربية'})
  else small(m,L('الأصوات بالإنجليزية. تتبع الترجمة لغة الواجهة.','Spoken English. Subtitles follow the interface language.'))
 }
 function controls(){
  const m=title(L('التحكم','Controls'),touch?L('حرّك العصا للمشي واسحب بإصبعك للنظر. يمكنك سحب زر الإطلاق للتصويب أثناء الرمي.','Move with the stick. Drag to look or slide Fire to aim while shooting.'):L('الفأرة للنظر والإطلاق. الزر الأيمن للتصويب. اختر أمراً ثم اضغط المفتاح الجديد.','Mouse to look and fire. Hold the right button to aim. Pick a command, then press a new key.'))
  range(m,'look','حساسية النظر','Sensitivity',.3,2.2)
  if(touch&&G.native){
   range(m,'lift','ارتفاع الأزرار بالعرض ٪','Landscape button height %',10,30,1)
   small(m,L('تگدر تضغط أكثر من زر سوه. إذا ظلّ إصبعك على الإطلاق، يرجع الرمي بعد القنبلة أو التلقيم.','Press several controls at once. Hold Fire to resume shooting after a throw or reload.'))
  }
  check(m,'lefty','عكس جانبي تحكم اللمس','Mirror touch controls')
  const n=duo(m)
  for(const [k,name] of Object.entries(S.names)){
   const active=binding()===k
   btn(n,'bind-'+k,U(name),()=>bind(k),'','row'+(active?' selected':''),active?L('اضغط مفتاحاً…','Press key…'):G.binding(k))
  }
  btn(m,'reset-controls',L('المفاتيح الافتراضية','Reset bindings'),()=>{o.controls={...S.controls};commit();bind(null)},'replay')
 }
 function pause(){
  const st=G.state,drill=G.training.on
  const m=title(L('توقّف مؤقت','Paused'),modeName(st.mode)+'   /   '+area(st.lane)+'   /   '+stamp(st.played))
  const n=duo(m)
  btn(n,'resume',L('متابعة اللعب','Resume'),G.resume,'play','row primary')
  if(!drill)show(n,'field',L('أدوات الميدان','Field tools'),'tuning')
  show(n,'orders',L('أوامر الفرقة','Squad orders'),'squad')
  if(G.native&&!drill)show(n,'desk',L('الإمدادات','Supply post'),'pack')
  if(!drill){
   show(n,'map',L('خريطة الحرب','War map'),'map')
   show(n,'bag',L('حقيبة المعدات','Equipment'),'pack')
   show(n,'journal',L('الدفتر والألغاز','Journal & puzzles'),'journal')
   show(n,'report',L('تقرير الميدان','Field report'),'report')
   show(n,'archive',L('الأرشيف','Archive'),'archive')
   btn(n,'photo',L('التصوير','Photo mode'),()=>G.capture.start(),'camera')
   btn(n,'replay',L('إعادة العرض','Replay'),()=>G.capture.start(true),'replay','row',Math.floor(G.capture.length)+' s')
   btn(n,'save',L('حفظ يدوي','Manual save'),()=>G.save('manual'),'save')
   btn(n,'export',L('تنزيل الحفظ','Export save'),()=>G.exportSave(st.mode),'file')
  }
  show(n,'settings',L('الإعدادات','Settings'),'tuning')
  btn(n,'exit',drill?L('إنهاء التدريب','End training'):L('احفظ واخرج','Save & exit'),()=>G.home(true),'exit')
  if(G.native&&!drill){
   const rec=G.latest(st.mode)
   if(rec)btn(n,'retry',L('إعادة من نقطة الحفظ','Restart checkpoint'),()=>G.restart(rec),'replay')
  }
  if(!drill&&(G.native||G.cast.wounded().length))show(n,'leave',L('الخروج بلا حفظ','Exit without saving'),'exit')
 }
 function leave(){
  const m=title(L('مغادرة الميدان','Leave field'),L('سيضيع ما حققته بعد آخر نقطة حفظ.','Progress since your last checkpoint will be lost.'),true)
  btn(m,'confirm',L('خروج بلا حفظ','Exit without saving'),()=>G.home(),'exit')
 }
 function failure(f){
  const m=title(L('انتهت المحاولة','Attempt ended'),f.why==='mate'?L('فقدت أحد أفراد الفرقة','Squad member lost')+'  ·  '+f.name:L('أُصيب القائد','The captain was hit'),true)
  const mode=G.state.mode,rec=G.latest(mode)
  if(rec)btn(m,'retry',L('استعادة آخر نقطة','Retry checkpoint'),()=>G.start(mode,rec),'replay','row primary',area(rec.data.lane))
  show(m,'report',L('تقرير المحاولة','Attempt report'),'report')
  btn(m,'home',L('القائمة الرئيسية','Main menu'),()=>G.home(),'exit')
 }
 function field(){
  const st=G.state,f=st.field
  const m=title(L('أدوات الميدان','Field tools'),area(st.lane)+'   /   '+modeName(st.mode))
  const n=duo(m)
  select(n,'climate',L('الطقس','Weather'),F.climates,f.climate,v=>G.field.weather('climate',v))
  select(n,'phase',L('الوقت','Light'),F.phases,f.phase,v=>G.field.weather('phase',v))
  if(st.mode==='field'){
   toggle(n,'peace',L('إيقاف الاشتباكات','Ceasefire'),f.peace,v=>{G.field.peace(v);redraw()})
   btn(n,'resupply',L('تجديد المؤن','Resupply'),()=>{G.resume();G.supply()},'pack')
  }
  show(n,'map',L('المناطق والسيطرة','Sectors & control'),'map')
  show(n,'puzzles',L('الألغاز','Puzzles'),'puzzle')
  if(!f.peace){
   btn(n,'patrol',L('استدعاء دورية','Call patrol'),()=>{G.resume();G.director.deploy(st,true)},'squad')
   btn(n,'incident',st.direct.event?L('حدث جارٍ','Event active'):L('حدث ميداني','New incident'),()=>{G.resume();G.director.incident(st,true)},'target').disabled=!!st.direct.event
  }
  line(m,L('حركة المركبات','Traffic'))
  const traffic=grid(m)
  const rides=[['bike','دراجة نارية','Motorcycle'],['ambulance','إسعاف','Ambulance'],['relief','إمدادات','Relief truck'],
   ['coach','حافلة','Coach'],['flyover','طائرة','Flyover']]
  if(!f.peace)rides.push(['armour','مدرّعة معادية','Enemy armour'])
  if(G.native){
   if(!city&&stage>=2)rides.push(['boat','قارب','Boat'])
  }else if(st.lane===4)rides.push(['train','قطار','Train'])
  if(!G.native&&st.lane===5)rides.push(['boat','قارب','Boat'])
  if(!G.native&&st.lane===6)rides.push(['second','قطار الجسر','Bridge train'])
  for(const [id,ar,en] of rides){
   btn(traffic,id,L(ar,en),()=>{
    if(!G.field.transport(id))return alert(L('جرّب على طريق مفتوح','Try on an open road'))
    G.resume()
    if(id==='bike')notify(L('اقترب من الدراجة واضغط «اركب»','Move closer to the motorcycle and choose Ride'),3)
   },'','row').disabled=id==='bike'&&G.horizon.riding
  }
  if(G.native)small(m,L('اختر طريقاً مفتوحاً لاستدعاء المركبات. القارب متاح قرب الرصيف.','Call vehicles on an open road. Boats are available near the quay.'))
  else small(m,L('تُقاد الدراجة. تمرّ بقية المركبات قرب مركز القطاع. تجد القطار عند السكة والقارب في حوض السفن.','Ride the motorcycle. Other traffic passes near the sector centre. Find trains at the rail yard and a boat at the shipyard.'))
  const quick=duo(m)
  btn(quick,'photo',L('التصوير','Photo mode'),()=>G.capture.start(),'camera')
  btn(quick,'replay',L('الإعادة','Replay'),()=>G.capture.start(true),'replay')
 }
 function orders(){
  const st=G.state
  const m=title(L('أوامر الغراب','Raven orders')),n=duo(m)
  if(G.native&&!G.training.on){
   const joined=st.field.squad
   btn(n,'team',joined?L('تابع بمفردك','Continue solo'):L('استدعِ الفرقة','Call in squad'),()=>{
    if(G.squad(!joined))redraw()
   },'squad','row primary')
   if(!joined)small(n,L('اختيار أمر يستدعي الفرقة وينفّذه.','An order calls in the squad and directs them.'))
  }
  for(const [i,text] of R.orders.entries()){
   const b=btn(n,'order-'+i,U(text),()=>command(i),'','row'+(st.order===i?' selected':''),i+1)
   b.setAttribute('aria-pressed',String(st.order===i))
  }
  line(m,L('الفرقة  /  الصحة والمعنويات','Squad  /  health & morale'))
  for(const [id,,ar,en,job,role] of R.squad){
   const a=st.roster[id]
   if(!a.joined)continue
   label(m,L(ar,en)+'  ·  '+L(job,role),a.down?L('بحاجة لإسعاف','Needs help'):Math.ceil(a.hp)+'%   /   '+Math.round(100*a.morale)+'%',a.down?R.palette[3]:'')
  }
 }
 function bag(){
  const st=G.state,b=st.body
  const m=title(L('حقيبة الميدان','Field kit'),L('الذخيرة','Ammunition')+'  '+totalAmmo()+' / '+carryLimit+'   ·   '+L('الصحة','Health')+'  '+Math.ceil(hp)+'%')
  const n=duo(m)
  for(const [key,ar,en] of [['med','ضماد','Dressing'],['water','ماء','Water'],['ration','طعام','Ration'],['cloth','قطعة قماش','Cloth']]){
   btn(n,'use-'+key,L(ar,en),()=>{if(G.field.useGear(key))redraw()},'','row',st.gear[key]).disabled=!st.gear[key]
  }
  line(m,L('حالة الجندي والمعدات','Condition'))
  const condition=duo(m)
  for(const [key,ar,en] of [['stamina','التحمل','Stamina'],['injury','الإصابة','Injury'],['wet','البلل','Wetness'],['cold','البرد','Cold'],['thirst','العطش','Thirst'],['hunger','الجوع','Hunger'],['weight','الحِمل','Load'],['fear','التوتر','Stress'],['heat','حرارة السلاح','Weapon heat'],['dirt','الأوساخ','Grime']]){
   const v=Math.round((b[key]||0)*100)
   label(condition,L(ar,en),v+'%',(key==='stamina'?v<25:v>75)?R.palette[3]:'')
  }
  show(m,'map',L('مراكز الإمدادات','Supply posts'),'map')
 }
 function desk(){
  const st=G.state,f=st.field
  const m=title(L('مركز الإمداد','Supply post'),area(st.lane),true)
  const t=Math.ceil(f.aidAt-st.played)
  btn(m,'supply',t>0?L('عودة المؤن بعد ','Next delivery in ')+t+' s':L('تسلّم الإمدادات','Collect supplies'),()=>{
   G.supply();f.aidAt=st.played+60;G.save('objective');redraw()
  },'pack','row primary').disabled=t>0
  line(m,L('تخصيص الشحنة','Allocate a shipment'))
  const items=[['clinic','العيادة','Clinic','ضمادات ورفع المعنويات','Dressings & morale'],['garage','الورشة','Workshop','صيانة ودعم النقل','Maintenance & traffic']]
  if(!f.decisions[st.lane])small(m,L('تختار وجهة واحدة لكل قطاع وتحفظ مع خريطتك.','One choice per sector, saved with the map.'))
  for(const [key,ar,en,desc,about] of items){
   if(f.decisions[st.lane]&&f.decisions[st.lane]!==key)continue
   btn(m,key,L(ar,en),()=>{if(F.decide(st,st.lane,key)){G.save('objective');redraw()}},f.decisions[st.lane]?'done':'','row',L(desc,about)).disabled=!!f.decisions[st.lane]
  }
  show(m,'puzzles',L('سجلات الإمداد','Supply records'),'puzzle')
 }
 function map(){
  const st=G.state
  const m=title(L('خريطة الحرب','War map'))
  const chart=el(m,'div','chart'),route=el(chart,'div','route')
  for(const [i,v] of st.fronts.entries()){
   const b=btn(route,'pin-'+i,number(i+1),()=>G.show('sector',i),'','pin'+(st.lane===i?' here':''))
   b.style.setProperty('--state',R.palette[v])
   b.title=area(i);b.setAttribute('aria-label',area(i)+'  ·  '+U(R.statuses[v]))
  }
  const key=el(chart,'div','legend')
  for(const [i,value] of R.statuses.entries()){
   const tag=el(key,'span','',U(value))
   tag.style.color=R.palette[i]
  }
  const n=duo(m)
  for(const [i,v] of st.fronts.entries()){
   const b=btn(n,'sector-'+i,number(i+1)+'   '+area(i),()=>G.show('sector',i),i===st.lane?'compass':'','row maprow',v?U(R.statuses[v]):'—')
   b.style.setProperty('--state',R.palette[v])
  }
  line(m,L('آخر بلاغات الجبهات البعيدة','Last reports from other fronts'))
  for(const [i,campaign] of HavenWar.campaigns.entries()){
   const v=st.scanned[i]||0
   label(m,U(campaign),U(R.statuses[v]),R.palette[v])
  }
 }
 function sector(i){
  const st=G.state,v=st.fronts[i],here=st.lane===i
  const m=title(area(i),U(R.statuses[v]),true)
  if(G.horizon.riding)small(m,L('انزل من الدراجة للانتقال.','Dismount before travel.'))
  else if(!here&&(!G.native||G.endless))btn(m,'travel',L('الانتقال إلى القطاع','Travel to sector'),()=>G.travel(i),'map','row primary')
  else if(here){
   btn(m,'track',L('تتبّع مركز الإمداد','Track supply post'),()=>{
    st.field.focus=st.field.focus==='desk'?'zone':'desk'
    G.ui.toggleCompass();G.resume()
   },'compass')
  }
  if(!v)return small(m,L('لم يُستكشف هذا القطاع بعد.','This sector has not been explored.'))
  label(m,L('الخدمات','Services'),st.services[i]+' / 3')
  label(m,L('الزيارات','Visits'),st.field.visits[i])
  label(m,L('القتال','Combat'),stamp(st.elapsed[i]))
  if(st.field.decisions[i])label(m,L('الإمداد','Shipment'),st.field.decisions[i]==='clinic'?L('العيادة','Clinic'):L('الورشة','Workshop'))
  line(m,L('المواقع المكتشفة','Discovered sites'))
  for(const q of (G.native?EchoRange.sites:A.places))if(q.lane===i&&st.seen[q.id]&&q.name){
   label(m,L(q.name,q.english),Math.round(Math.hypot(q.x-c.position.x,q.z-c.position.z))+L(' م',' m'))
  }
 }
 function puzzles(){
  const st=G.state
  const m=title(L('سجلات الميدان','Field records'),L('يتوقف القتال هنا. الاستعانة بتلميح تقلّل المكافأة وتتيح تجاوز اللغز.','Combat is paused. Asking for help reduces the reward and allows a skip.'))
  for(const q of F.challenge){
   const a=st.puzzles[q.id]
   btn(m,'puzzle-'+q.id,U(q.title),()=>G.show('puzzle',q.id),a.result?'done':'puzzle','row',a.result==='solved'?L('محلول','Solved'):a.result?L('تجاوز','Skipped'):U(rank[q.rank]))
  }
 }
 function puzzle(id){
  const st=G.state,q=F.challenge.find(v=>v.id===id),a=st.puzzles[id]
  const m=title(U(q.title),U(q.text),true)
  const card=el(m,'div','paper')
  el(card,'strong','',U(q.clue)).dir='auto'
  function enter(k){
   const result=F.respond(st,id,k)
   if(!result)return
   if(result==='retry')alert(L('جرّب مجدداً. لم تفقد أي تقدّم.','Try again. Progress kept.'))
   if(a.result)G.save('objective')
   redraw()
  }
  if(a.result){
   label(m,a.result==='solved'?L('تم الحل','Solved'):L('تم التجاوز','Skipped'),a.reward+' / 3')
   btn(m,'next',L('العودة للسجلات','Back to records'),G.back,'done','row primary')
   return
  }
  if(R.hint(st,q)){
   el(card,'div','hint',L('تلميح','Hint'))
   el(card,'div','code',q.answer.join('  →  ')).dir='ltr'
  }
  if(q.answer.length>1){
   el(m,'div','code',Array.from({length:q.answer.length},(_,i)=>a.input[i]||'—').join('   ·   ')).dir='ltr'
  }
  const n=el(m,'div','symbols')
  q.choices.forEach((v,i)=>btn(n,'choice-'+i,v,()=>enter(v),'','symbol').disabled=a.input.includes(v))
  const more=duo(m)
  btn(more,'clear',L('مسح','Clear'),()=>enter('clear'),'replay').disabled=!a.input.length
  if(a.help)btn(more,'skip',L('تجاوز بمكافأة أقل','Skip for less'),()=>enter('skip'),'exit')
  else btn(more,'help',L('طلب مساعدة','Ask for help'),()=>enter('help'),'journal')
  label(m,L('المحاولات','Attempts'),a.attempts)
 }
 function journal(){
  const st=G.state,m=title(L('دفتر الميدان','Journal'),G.field.locate().label)
  const links=duo(m)
  show(links,'puzzles',L('الألغاز والأدلة','Puzzles & clues'),'puzzle')
  show(links,'archive',L('الأرشيف','Archive'),'archive')
  line(m,L('سجل الجبهة','Front log'))
  for(const entry of st.journal){
   const row=el(m,'div','entry')
   el(row,'time','',stamp(entry.at))
   el(row,'span','',L(entry.ar,entry.en))
   el(row,'small','',entry.status===1?L('مؤكّد','Verified'):L('غير مؤكّد','Unconfirmed'))
  }
 }
 function report(){
  const st=G.state,f=st.field,summary=F.report(st)
  const m=title(L('تقرير الميدان','Field report'),modeName(st.mode)+'  /  '+area(st.lane))
  const n=duo(m)
  const tier=[['مستجد','Recruit'],['جندي','Private'],['عريف','Corporal'],['رقيب','Sergeant']]
  label(n,L('الوقت الكلّي','In field'),stamp(st.played))
  label(n,L('القتال الفعلي','Active combat'),stamp(R.active(st)))
  label(n,L('دقة الرمي','Accuracy'),summary.accuracy+'%')
  label(n,L('أفراد الفرقة','Team present'),summary.live+' / 3')
  label(n,L('مدنيون بأمان','People safe'),f.rescued)
  label(n,L('الأحداث المنجزة','Events completed'),st.direct.completed)
  label(n,L('المناطق المستعادة','Recaptured sectors'),st.liberated.length+' / 8')
  label(n,L('الألغاز المحلولة','Puzzles solved'),summary.solved+' / 6')
  label(n,L('درجة الخدمة','Service rating'),U(tier[summary.rank]))
  label(n,L('الأوسمة','Medals'),summary.medals.map(U).join(' · ')||'—')
  line(m,L('الصعوبة','Difficulty'))
  axes(grid(m),st.axes)
 }
 function archive(){
  const st=G.state,m=title(L('الأرشيف','Archive'),L('ملفات هذا الميدان فقط','Records of this field run'))
  const n=duo(m)
  show(n,'report',L('التقرير والأوسمة','Report & medals'),'report')
  show(n,'puzzles',L('الوثائق','Documents'),'journal')
  line(m,L('الأفراد  /  القطاعات التي زاروها','Personnel  /  sectors visited'))
  for(const [id] of R.squad){
   if(!st.roster[id].joined)continue
   label(m,U(R.characters[id]),st.people[id].visits.map(area).join(' · '))
  }
  line(m,L('نشرات الراديو','Radio dispatches'))
  if(!st.news.length)small(m,L('بانتظار أول بلاغ.','Awaiting the first report.'))
  for(const v of st.news)label(m,L(v.ar,v.en),stamp(v.at))
  line(m,L('سجل الناجين','Civilian register'))
  const people=Object.values(st.field.civilians)
  if(!people.length)small(m,L('لا توجد بلاغات بعد.','No reports yet.'))
  for(const v of people)label(m,area(v.lane)+'  ·  '+stamp(v.at),v.status==='safe'?L('بأمان','Safe'):L('مجهول','Unknown'))
  line(m,L('الأحداث الأخيرة','Recent events'))
  const actions={flag:['تغيّرت السيطرة','Control changed'],weather:['تبدّل الطقس','Weather changed'],rescue:['نجدة','Aid'],contact:['انتهاء مواجهة','Contact ended'],wounded:['إصابة','Wounded'],fire:['إطلاق','Fire'],hit:['إصابة هدف','Hit'],sentry:['إصابة هدف','Hit'],photo:['صورة','Snapshot']}
  for(const x of st.recording){
   const q=(G.native?EchoRange.byId:A.byId)[x.site]
   if(!q||!actions[x.type])continue
   label(m,U(actions[x.type])+'  ·  '+L(q.name,q.english),stamp(x.at))
  }
 }
 function lesson(i){
  const keys=['forward','fire','reload','orders','interact']
  const cues=[['حرّك عصا المشي','Use the stick'],['اسحب للنظر واضغط إطلاق','Drag to aim and tap Fire'],['اضغط تلقيم','Tap Reload'],['اضغط رمز الفرقة','Tap the squad icon'],['اقترب واضغط فحص','Move close and inspect']]
  return touch?U(cues[i]):G.binding(keys[i])+'  ·  '+U(S.names[keys[i]])
 }
 function practice(){
  const m=title(L('الدرس الأخير','Final lesson'),L('اختر الرمز المطابق للشارة. القتال متوقف أثناء الفحص.','Choose the symbol on the badge. Combat stops during inspection.'),true)
  el(m,'div','paper','✦')
  const n=el(m,'div','symbols')
  for(const [i,s] of ['☾','✦','◇'].entries())btn(n,'badge-'+i,s,()=>i===1?G.show('graduated'):alert(L('دقّق في الشارة','Look closely at the badge')),'','symbol')
 }
 function graduated(){
  const m=title(L('اكتمل التدريب','Training complete'),L('أتممت الدروس الخمسة. لم يتغيّر حفظ الميدان.','All five lessons complete. Your field saves were untouched.'),true)
  btn(m,'finish',L('عودة إلى القائمة','Main menu'),()=>G.home(),'done','row primary')
 }
 return {home,options,restart,saves,confirmImport,settings,access,audio,controls,pause,leave,failure,field,orders,bag,desk,map,sector,
  puzzles,puzzle,journal,report,archive,practice,graduated,lesson,slider}
}
