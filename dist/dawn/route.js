// Coordinates in metres. Negative Z is north. Separate chains keep the forest
// open even if a player leaves one investigation to follow another.
const DawnRoute=(()=>{
 const chains={},all=[],byId={}
 function route(key,name,rows){
  chains[key]={name,points:rows.map(([id,x,z,kind,title,story,site='cache',unit=0])=>{
   const q={id,x,z,kind,title,story,site,unit,key}
   all.push(q);byId[id]=q;return q
  })}
 }
 route('start','قبل الفجر',[
  ['mouth',0,905,'walk','اخرج وحدك من الكهف','ميلر يبقى عند الراديو. اتبع علامات الطلاء الأصفر إلى ملتقى الدروب.','trail'],
  ['track',0,816,'read','افحص أثر العجلات','ثلاثة آثار تتباعد. افتح الخريطة واختر أي درب. تقدر تبدّل الدرب بأي وقت.','truck']
 ])
 route('west','مغارة العدو',[
  ['axle',-152,759,'read','فتّش شاحنة البريد','ظرف مختوم بالشمع الأسود. عنوانه مقلع الحجارة الغربي.','truck',2],
  ['quarry',-358,803,'clear','أمّن المقلع','على لوح الحجر نداء استغاثة محفور باتجاه المنحدر.','rock',3],
  ['chain',-534,691,'cut','حرّر سلسلة الرافعة','الضجيج جذب الحراسة. خذ مفاتيح المخزن من مكتب الحارس.','mill',3],
  ['ledger',-613,532,'read','خذ سجل الحمولة من المكتب','أُرسلت ثلاث شاحنات إلى بوابة النفق. إشارة الدخول ٤١٧.','house',2],
  ['lamp',-451,468,'signal','طابق تردد الحارس','دانيال يسمع القافلة عبر خط المقلع. احمِ المرسل حتى يثبّت الإشارة.','radio',2],
  ['westLine',-451,468,'hold','احمِ مرسل المقلع','صوت السائق يأتي من خلف جدار الصخر.','same',3],
  ['mine',-587,324,'clear','طهّر مدخل مغارة العدو','فتّش تحت المصباح داخل المغارة.','rock',4],
  ['manifest',-587,310,'read','افحص دليل القافلة بالمغارة','رقم الشاحنة ٧، وتحمل مدنيين. أمر التحويل يحمل توقيعاً مزوّراً.','cave'],
  ['operator',-363,254,'rescue','اعثر على عامل اللاسلكي','أوصله إلى كوخ عمّال الفحم. إذا تأخر، ارجع إليه.','tent',2],
  ['coal',-254,401,'escort','رافق العامل إلى كوخ الفحم','العامل يؤكد أن مدفعية الجسر تنتظر إشارة من الصاري الغربي.','house',3],
  ['aerial',-442,147,'cut','اقطع خط المدفعية','تعطّل خط المدفعية. يمكنك الآن فتح ممر المقلع من جهته الشمالية.','radio',4]
 ])
 route('mid','القرية المهجورة',[
  ['well',-41,657,'read','افحص بئر القرية','قماش معقود عند البئر عليه علامة بيت الطبيب.','well',2],
  ['house',128,566,'read','فتّش بيت الطبيب','بين أوراق الموقد قائمة المصابين، وعلى ظهرها ٢٦٣.','house',3],
  ['bread',-102,470,'clear','أمّن ساحة المخبز','الباب الخلفي مفتوح. آثار النقالة تتجه نحو المدرسة.','market',4],
  ['school',-155,309,'read','افحص دفتر المدرسة','ترك الطبيب حقيبته في العربة عند حافة البستان.','house',2],
  ['case',74,253,'supply','استرجع حقيبة الطبيب','بداخلها أمصال وضمادات. خذها لمحطة الإسعاف.','truck',3],
  ['clinic',168,439,'heal','فتّش محطة الإسعاف وعالج الجريح','يقول المسعف إن سائق القافلة محاصر في برج المياه.','clinic',2],
  ['tower',-11,370,'signal','اضبط محطة برج المياه','المحطة على الخط. امنع الحرس من استعادة الإرسال.','radio',3],
  ['villageLine',-11,370,'hold','دافع عن برج المياه','السائق ينتظر عند الحظيرة.','same',3],
  ['driver',-181,548,'rescue','أنقذ السائق','ارجع بالسائق عبر البستان إلى نقطة التجمع الطبية.','tent',3],
  ['triage',132,188,'escort','أوصل السائق إلى المسعفين','علّم السائق ممر الصيانة على خريطتك وترك حقيبة إسعاف عند الجسر.','clinic',4],
  ['villageBell',-93,173,'cut','عطّل جرس القرية','انقطع طلب الاحتياط من القرية. ستصل قوة أصغر للجسر.','mill',3]
 ])
 route('east','طريق المنشرة',[
  ['timber',177,770,'read','افحص عربة الجذوع','العربة متروكة ودفتر الحارس يقول إن مفاتيح المنشرة عند السد.','mill',2],
  ['dam',396,804,'clear','سيطر على حوض السد','المفاتيح معك. أعد تشغيل مولّد المنشرة.','rock',3],
  ['motor',557,678,'repair','أصلح مولّد المنشرة','اشتغلت الرافعة. دورية الحراسة تتحرك نحو الساحة.','mill',3],
  ['yard',409,568,'hold','احمِ مستودع الجذوع','ظهرت على الجذوع ثلاثة أرقام محفورة ٥٨٢.','mill',3],
  ['switch',626,458,'signal','افتح قناة مراقبة الجسر','العدو ينقل الوقود من محطة الحطّابين.','radio',3],
  ['saw',442,342,'cut','عطّل مضخة الوقود','خزّان الوقود مفصول. ابحث عن كشّاف الفرقة قرب الوادي.','mill',4],
  ['scout',303,498,'rescue','فكّ أسر الكشّاف','الكشّاف يعرف ممراً إلى سفح التلة.','tent',2],
  ['ridge',576,211,'escort','رافق الكشّاف إلى التلة','أشار إلى دفتر الرصد في مركز الغابات.','house',3],
  ['lens',355,158,'read','خذ منظار الراصد','اتبع الساتر ثم اصعد الدرج من جهة الجنوب.','house',3],
  ['base',95,104,'clear','أمّن سفح المرصد','اصعد المنحدر المخطّط بالأصفر نحو سطح المرصد.','rock',3],
  ['view',29,70,'look','اصعد وراقب الجسر بالمنظار','رُصدت عربات التعزيز. علّمنا طريق الصيانة ومواقع الرماة.','tower']
 ])
 route('bridge','معركة الجسر',[
  ['road',0,129,'clear','أمّن الشارع المسدود','الحاجز يغلق الشارع. جهاز الإنذار على يسار الشاحنة.','truck',4],
  ['alarm',-14,88,'cut','اقطع صفّارة الحاجز','تحرك الاحتياط. احتمِ خلف الأكياس واحمِ نقطة العبور.','radio',2],
  ['counter',0,66,'hold','صدّ تعزيزات الجسر','العبور مفتوح. اختر سطح الجسر أو انزل من المنحدر الأصفر يميناً إلى الصيانة.','cover',3],
  ['cross',0,-50,'cross','اعبر من السطح أو ممر الصيانة','دخلت الضفة الشمالية. أوقف الرماة عند الجمارك.','trail'],
  ['customs',-31,-118,'clear','حرّر مبنى الجمارك','البلدة أمامك. إشارة الإخلاء تأتي من دار البريد.','house',4]
 ])
 route('town','البلدة وراء النهر',[
  ['post',-182,-204,'read','فتّش مكتب البريد المتضرّر','بطاقة من إيلينا تشير إلى مخبأ الأسر قرب الكنيسة.','ruin',3],
  ['choir',-341,-337,'clear','أمّن ساحة الأجراس','العائلات تختبئ في قبو المدرسة. اقطع التيار عن الكشافات.','market',4],
  ['grid',-129,-408,'cut','اقطع تغذية الكشافات','انطفأت الأنوار. التقط المفتاح من غرفة المراقبة.','radio',3],
  ['cellar',-366,-558,'rescue','حرّر المرشد من القبو','رافقه إلى المستشفى الميداني ليدل المسعفين على بقية العائلات.','ruin',4],
  ['aid',-83,-668,'escort','رافق المرشد إلى المستشفى','العائلات تتحرك على دفعات. السوق آخر معبر مفتوح.','clinic',4],
  ['market',53,-463,'clear','أمّن سوق الأقمشة','بائع المحطة يخبئ قائمة الركاب في دكّان على الطرف الشرقي.','market',4],
  ['ticket',274,-369,'read','خذ تذاكر القافلة','رقم التحويل ٧٣١. القطار الأخير ينتظر إشارة من المحطة.','ruin',3],
  ['wire',376,-191,'repair','أصلح مقسم الهاتف','الخط مفتوح. أرسل رقم التحويل من غرفة التذاكر.','radio',3],
  ['station',128,-215,'signal','أرسل إشارة محطة النقل','استلم السائق الرسالة. أمّن الرصيف لحين وصوله.','station',4],
  ['platform',128,-215,'hold','احمِ رصيف المحطة','القافلة جاهزة. بقي حاجزان في طريق الإخلاء.','same',4],
  ['gateA',346,-518,'clear','افتح مدخل شارع الإخلاء','الحاجز الشرقي آمن. تقدّم إلى بوابة المستودعات.','truck',4],
  ['gateB',172,-665,'repair','ارفع حاجز المستودعات','ممر الإخلاء مفتوح. احمِ السيارات إلى أن تمرّ آخر شاحنة.','mill',4],
  ['evac',0,-764,'hold','غطِّ خروج القافلة','عبرت القافلة. ابحث في حقيبة الساعي عند نقطة التفتيش.','truck',4],
  ['letter',-39,-834,'read','اقرأ آخر أمر نقل','الختم حقيقي لكن التوقيع يعود لضابط مات قبل الشتاء. وجهة الشاحنة الثامنة سرّية. إيلينا تنتظر عند المنارة…','tent']
 ])
 // The column travels while Morgan is in the field. If the player clears
 // the road early, Control diverts them to civilian calls along the route.
 // Interludes never advance on a menu, a cutscene, or an unattended device.
 const minimum=90*60
 const calls=[
  ['قبو الخيّاط',-281,-702,'rescue','حرّر الخيّاط','الخيّاط شاهد الشاحنة الثامنة. خذه إلى العيادة.','ruin'],
  ['غرب السوق',-74,-560,'escort','رافق الخيّاط إلى العيادة','وصل الخيّاط وسلّمنا قطعة قماش من شاحنة مموّهة.','clinic'],
  ['ساحة الوقود',253,-499,'clear','أمّن مخزون وقود القافلة','صار بإمكان السائقين تعبئة العربات.','truck'],
  ['خطّ الطوارئ',-260,-143,'repair','أعد وصل خط الطوارئ','عاد صوت عائلات الضفة الأخرى.','radio'],
  ['خزانة البريد',-394,-459,'read','استخرج كشف المفقودين','ثلاثة من السائقين ما زالوا داخل البلدة.','house'],
  ['سوق الحبوب',-200,-825,'hold','احمِ توزيع المؤن في السوق','أخذت العائلات حصتها قبل الرحيل.','market'],
  ['حاجز الكورنيش',232,-128,'cut','افصل إنذار الكورنيش','انقطع الاتصال بين موقعي الحراسة.','radio'],
  ['المطبعة',382,-694,'rescue','حرّر عامل المطبعة','معه لوح الطباعة المستخدم في تزوير أوامر القافلة.','ruin'],
  ['ملجأ الحي',-198,-522,'escort','أوصل العامل إلى الملجأ','انضم العامل إلى قائمة الشهود.','tent'],
  ['المستودع القديم',-301,-240,'supply','استعد الأدوية من المستودع','الأدوية تكفي ركاب سيارتي الإسعاف.','truck'],
  ['شمال المحطة',95,-796,'clear','طهّر طريق سيارات الإسعاف','غادرت سيارة الإسعاف الأخيرة.','mill'],
  ['البوابة الشرقية',384,-308,'hold','امنع التفاف دورية الشرق','اكتملت تغطية الجناح الشرقي للقافلة.','cover']
 ].map(([name,x,z,kind,title,story,site],i)=>{
  const q={name,x,z,kind,title,story,site,id:'aid'+i,key:'support',unit:3}
  byId[q.id]=q
  return q
 })
 chains.support={name:'نداءات الإخلاء',points:calls}
 const branches=['west','mid','east']
 const next=(d,k)=>chains[k].points.find(q=>!d.done[q.id])
 function active(d){
  const start=next(d,'start')
  if(start)return [start]
  const forest=branches.map(k=>next(d,k)).filter(Boolean)
  if(forest.length)return forest
  const q=next(d,'bridge')||next(d,'town')
  if(q?.id==='evac'&&(d.activeTime<minimum||d.follower||d.battle&&d.battle.id!=='evac'))return [calls[d.support%calls.length]]
  return q?[q]:[]
 }
 const cuts=[
  {id:'shaft',key:'west',x:-423,z:148,exit:[-146,713],name:'نفق المقلع'},
  {id:'drain',key:'mid',x:-108,z:172,exit:[57,641],name:'سرداب القرية'},
  {id:'lift',key:'east',x:51,z:82,exit:[213,733],name:'قطار الأخشاب'}
 ]
 const codes={lamp:'417',tower:'263',switch:'582',station:'731'}
 function opposition(d){
  const alerts=Object.keys(d.alarms).length
  return {waves:2+Math.min(3,Math.floor(alerts/3))+Number(!d.opened.shaft),
   count:2+Number(alerts>=4)+Number(!d.opened.drain),
   delay:(!alerts?17:alerts<5?11:5)+(d.opened.lift?5:0)}
 }
 function fresh(){
  return {v:1,done:{},alarms:{},defeated:{},opened:{},used:{},activeTime:0,combat:0,walked:0,
   support:0,selected:'west',route:'',x:0,z:920,yaw:0,hp:100,loadout:null,battle:null,follower:null,meds:2}
 }
 function valid(d){
  if(!d||d.v!==1||![d.x,d.z,d.activeTime,d.combat,d.walked,d.hp,d.yaw,d.meds].every(Number.isFinite)||
   Math.abs(d.x)>700||d.z>930||d.z< -880||d.hp<=0||d.hp>100||d.combat<0||d.combat>d.activeTime||
   !['done','alarms','defeated','opened','used'].every(k=>d[k]&&typeof d[k]==='object'))return false
  if(!Number.isSafeInteger(d.support)||d.support<0||d.walked<0||d.meds<0||d.meds>6)return false
  if(d.seq!==undefined&&(!Number.isSafeInteger(d.seq)||d.seq<0))return false
  if(d.feet!==undefined&&(!Number.isFinite(d.feet)||d.feet< -7||d.feet>32))return false
  if(d.objects!==undefined&&(!d.objects||typeof d.objects!=='object'||Array.isArray(d.objects)||
    !Object.entries(d.objects).every(([k,v])=>/^(door|glass|crate):/.test(k)&&
     ([-1,0,1].includes(v)||k.startsWith('crate:')&&Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)))))return false
  if(d.friend&&(!Array.isArray(d.friend)||d.friend.length!==2||!d.friend.every(Number.isFinite)))return false
  if(d.battle){
   const b=d.battle
   if(!Number.isFinite(b.delay)||![b.wave,b.waves,b.count].every(Number.isInteger)||
     b.wave<0||b.wave>b.waves||b.waves<1||b.waves>6||b.count<1||b.count>4||typeof b.deployed!=='boolean')return false
  }
  if(d.battle&&byId[d.battle.id]?.kind!=='hold')return false
  if(d.follower&&byId[d.follower]?.kind!=='rescue')return false
  if(d.loadout&&(!d.loadout.kit||!['pistol','ak','grenades'].every(k=>Number.isInteger(d.loadout.kit[k])&&d.loadout.kit[k]>=0)||
   ![d.loadout.rounds,d.loadout.stored].every(n=>Number.isInteger(n)&&n>=0&&n<=60)))return false
  return Object.keys(d.done).every(id=>Object.hasOwn(byId,id)&&byId[id].key!=='support'&&d.done[id]===true)
 }
 return {chains,byId,all,calls,minimum,active,next,fresh,valid,opposition,codes,branches,cuts}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DawnRoute
