// Narrative material kept out of the renderer, so dialogue, branching
// decisions and field documents can be edited without touching WebGL.
const HavenBrief = (()=>{
 const optional=[
  ['log','pier','سجل البحّارة','Sailors’ log','قارن أسماء النوبة بقائمة الميناء','Compare the watch with the harbour list',
   'تحت أسماء نوبة الليل كتب القبطان بقلم رصاص اسمين غائبين عن سجل المرفأ.','In pencil beneath the night watch, the captain added two names missing from the port register.',
   'أرسل الاسمين إلى القارب','Radio the two names to the boat','فرقة الإنقاذ تعرف الآن مكان عاملَي السطح.','The rescue crew now knows where to look for the deckhands.','talk1'],
  ['bag','arms','حقيبة مفقودة','A missing bag','ابحث عن حقيبة ريد بين صناديق المؤن','Find Reed’s case among the stores',
   'الحقيبة مربوطة بخيط أزرق، بداخلها ضمادات ورسالة من والدة ريد.','A blue ribbon circles the bag. Inside are dressings and a letter from Reed’s mother.',
   'أعد الحقيبة إلى ريد','Return the bag to Reed','ضمادات إضافية للفرقة. سيذكر ريد أنك عدت من أجله.','More field dressings. Reed will remember that you went back.','talk2'],
  ['letter','flats','رسالة عائلة','A family letter','اقرأ الظرف تحت نافذة دار المعلم','Read the envelope under the schoolmaster’s window',
   '«ليا، إذا لم أصل، اتركي ضوءاً عند البئر. أنا مع عمّال السكة» التوقيع باهت.','“Lea, if I am late, leave a light by the well. I’m with the railway men.” The signature has faded.',
   'أرسل الخبر إلى الملجأ','Pass the message to the shelter','عرفت ليا أن أباها خرج مع عمال السكة.','Lea knows her father got out with the rail workers.','talk8'],
  ['lamp','beacon','مصباح الرصيف','Quay lantern','أشعل مصباح الإرشاد عند المنارة','Light the guide lamp near the lighthouse',
   'المصباح سليم، لكن العاصفة أطفأته. ترك البحارة على الزجاج علامة العبّارة.','The storm blew out an intact lamp. The ferrymen scratched the landing mark on its glass.',
   'أعِد الضوء إلى الرصيف','Relight the quay','تميّز طاقم العبارة طريق العودة بين الدخان.','The ferry crew can find their way back through the smoke.','talk7'],
  ['manifest','customs','أرشيف الشحن','Shipping archive','افحص نسخة سجل الشحن خارج الجمارك','Examine the duplicate manifest at customs',
   'ورد في كشف الأمس أن نحو أربعين بطانية أرسلت إلى المستشفى. يصرّ الحارس على أنها لم تصل.','Yesterday’s ledger lists forty blankets for the hospital. A guard insists they never arrived.',
   'أرفق النسخة بسجلات الإغاثة','File a copy with the relief staff','استردّ الميناء بعض الأغطية في مخزن بلا لافتة.','Relief workers located the missing blankets in an unmarked shed.','talk6'],
  ['witness','port','شاهد الميناء','Witness at the port','استمع إلى أوتو قرب الساحة','Speak to Otto by the square',
   'أوتو، بحّار أسير هرب من الحجز. «رأيت نجمة سوداء على أوراق القائد. ربما كانت ندفة ثلج. وقعت الأوراق قبل الهجوم».','Otto escaped captivity. “I saw a black star on the orders. Maybe a snowflake. They were signed before the attack.”',
   'سجّل الشهادة باسم مستعار','Record his account under an alias','تردّد أوتو ثم وافق على الحديث إلى إيلينا. الشهادة غير مؤكدة.','Otto agreed to speak to Elena. His account remains unconfirmed.','talk6'],
  ['doctor','ward','دفتر الطبيب','The doctor’s ledger','ابحث عن أسماء المرضى عند مدخل المستشفى','Check the list outside the field hospital',
   'سطر أخير بخط مختلف. «ضاقت الأسرّة فنقلنا الجرحى إلى المدرسة».','A last line in another hand reads “No beds left. We took the wounded to the school.”',
   'حوّل المؤن إلى المدرسة','Redirect supplies to the school','افتتح ريد هناك عيادة مؤقتة.','Reed arranged a temporary aid station at the school.','m11'],
  ['watch','clock','ساعة المحطة','Station watch','قارن ساعة ناظر المحطة بساعة البرج','Compare the stationmaster’s watch with the tower clock',
   'توقفت العقارب عند وصول الموجة الأولى. استمرّت ساعة الجيب تعمل في معطف الناظر.','The tower clock stopped at the first blast. The watch in the stationmaster’s coat kept ticking.',
   'سجّل وقت الإجلاء الصحيح','Record the actual departure','وصل موعد القطار الصحيح إلى العائلات في الملجأ.','The families in the shelter have the correct departure time.','talk3'],
  ['crew','slip','صورة الطاقم','A crew portrait','اجمع الصورة قرب قارب النجاة','Retrieve the picture beside the lifeboat',
   'كتبوا أسماءهم على ظهر صورة بدأ ملح البحر يمحو أطرافها. وفي الزاوية عامل سكة يلوّح لطفلة.','The sailors wrote their names on a salt-stained photograph. A railway worker waves to a girl at the edge.',
   'سلّم الصورة إلى ليا','Forward it to Lea','تعرّفت ليا على أبيها بين الناجين.','Lea recognised her father among the survivors.','m20'],
  ['box','cabin','صندوق التذكارات','Keepsake box','افتح صندوقاً صغيراً قرب العربة الأخيرة','Open a small box near the last carriage',
   'وردة مجففة، زرّ نحاسي، وتذكرة عودة إلى سهول رافن. اسم ميلر على التذكرة.','A pressed flower, a brass button and a ticket home to Raven Plains. Miller’s name is on the ticket.',
   'ضع التذكرة في جيب ميلر','Return the ticket to Miller','وعد ميلر بأن يحضر معك ساعة وصول القطار القادم.','Miller promised to meet you when the next train arrives.','m4']
 ].map(([id,site,ar,en,a,b,c,d,e,f,g,h,cue])=>({id,site,name:[ar,en],aim:[a,b],body:[c,d],do:[e,f],out:[g,h],cue}))
 const scenes=[
  ['بقيت الأسرّة خالية. صارت الطريق إلى الميناء جبهة جديدة.','The bunks are empty. The road to the harbour is now the front.','b09','b10'],
  ['صمتت المنارة. اتجهت آخر عبّارة إلى البحر قبل سقوط الميناء.','The light went out. The last ferry slipped away before the docks fell.','d07','r01'],
  ['أُغلقت أبواب الملجأ على آخر عائلة. لم يعد أحد يرد من السور.','The last family is inside the shelter. The men at the wall have gone silent.','r10','f01'],
  ['طابور ثانٍ يدخل المدينة. بقي خط السكة مفتوحاً.','A second column enters the city. The railway is still open.','f09','f10'],
  ['غادر القطار. سقط الوسط وورد نداء من مخازن المرفأ.','The train has left. The city centre fell. A call came in from the warehouses.','t07','t08'],
  ['خرج قارب النجاة بين الحطام. قطار إجلاء آخر يقترب.','The lifeboat cleared the wreckage. A second evacuation train is approaching.','w07','w08'],
  ['خرج آخر عامل من الممر. داخل حقيبة الضابط أمرٌ بختم غريب.','The last man left the gallery. An order in the officer’s case bears a strange seal.','j08','j10'],
  ['المدينة سقطت. الطريق إلى سهول رافن ما زال مفتوحاً.','The city has fallen. The road to Raven Plains is still open.','x10','z1']
 ]
 const roles={
  west:['حارس الثكنة','Sentinel'],pier:['عامل الرافعة','Crane operator'],ferry:['موظف المرسى','Dock clerk'],
  flats:['العائلة','Family'],water:['عائلة المعلّم','Schoolmaster’s family'],dispensary:['الممرّض','Nurse'],
  rubble:['الرسول','Courier'],tickets:['ناظر المحطة','Stationmaster'],station:['الركاب','Passengers'],
  cold:['البحّارة','Sailors'],sailor:['الربّان','Skipper'],slip:['طاقم السفينة','Sailors'],
  engine:['سائق القطار','Engine driver'],gallery:['عامل السكة','Rail worker'],east:['طاقم القطار','Train crew'],last:['المُجلون','Evacuees']
 }
 const archives={
  customs:['غادرت العبّارة الخامسة من دون مقاعد شاغرة. لا أختام على نسخ الغد.','Ferry five left without a seat to spare. Tomorrow’s pages are unsigned.'],
  bakery:['الاسم المفقود في القائمة لعامل سكة، شوهد مع البحارة قبل الفجر.','A missing name belongs to a railway man seen with the sailors before dawn.'],
  hall:['ختمت البلدية أمر إخلاء قبل الهجوم بدقائق. من نقل إليها الخبر؟','The municipal order was signed minutes before the attack. Who tipped them off?'],
  files:['ثلاث قصاصات مرقمة من دفتر الإجلاء. الأقدم في أول السجل.','Three page slips. The oldest is the first entry.'],
  cabin:['حقيبة مختومة عليها شعار ألدورا وبداخلها آثار حبر أسود.','An Aldoran officer’s case, sealed and stained with black ink.'],
  case:['كتابة على البطانة. الغراب قبل الثلج، والمرساة بعد الثلج.','A note in the lining. Raven before snow, anchor after snow.']
 }
 const post=[
  ['بورت هافن اليوم','Port Haven Gazette','العطلة بدأت. أول قطار مسائي إلى سهول رافن يغادر في موعده.','Leave begins today. The first evening train to Raven Plains will depart on time.'],
  ['نشرة المرفأ','Dock bulletin','أُغلقت الأرصفة. توجّهوا إلى المدرسة براً.','The piers are closed. Take the road to the school.'],
  ['رسائل الحي','Quarter dispatch','مخبز الساحة يقدّم حساءً للعائلات الوافدة.','The bakery is serving soup to the displaced.'],
  ['إذاعة فالكين','Radio Valken','يدّعي كراوس أن المدينة سقطت. القطار ما زال في المحطة.','Krauss claims the city has fallen. The train is still at the station.'],
  ['إعلان المحطة','Station notice','اتركوا الحقائب. اصعدوا من الرصيف الأول.','Leave luggage behind. Board from platform one.'],
  ['من دفتر بحّار','From a sailor’s log','في الضباب رأينا ناراً صغيرة تدلّنا على الحوض.','Through the fog a small fire guided us to the basin.'],
  ['أخبار السكة','Rail dispatch','توقفت آخر قاطرة. لا تتركوا أحداً عند الجسر.','The last engine has stopped. Leave no one at the bridge.'],
  ['أمر انسحاب','Withdrawal order','على فرقة الغراب الالتحاق بالناجين على طريق رافن.','Raven is to join the survivors on the road to the plains.']
 ]
 // Rotating incident families. A failure alters relief and morale only.
 const incidents=[
  ['repair','شاحنة متعطلة','Stranded truck','ساعد السائق قبل وصول الدورية','Help the driver before the patrol arrives','task1'],
  ['light','انقطاع الكهرباء','Blackout','أعِد الإنارة إلى نقطة الإغاثة','Restore the relief post lights','task2'],
  ['spot','رصد الحركة','Observation','راقب الشارع وردّ على إيلينا','Watch the approach and report to Elena','task3'],
  ['treat','جرحى عند الحاجز','Casualties','ساعد المصاب في الاحتماء','Get the wounded man to cover','task4'],
  ['flank','هجوم خلفي','Rear attack','احمِ طريق الانسحاب من الدورية','Protect the retreat route from the patrol','task5'],
  ['relief','وصول الإسناد','Relief arrives','أبقِ الممر مفتوحاً حتى يصل الدعم','Hold the route open for relief','task6'],
  ['family','عائلة تائهة','Lost family','أرشد العائلة إلى المأوى','Guide the family to shelter','task7'],
  ['counter','تقدّم من الحوض','Quayside advance','صدّ التقدّم عند الماء','Repel the advance by the water','task8'],
  ['wire','صمت اللاسلكي','Radio silence','انقل تقرير القطاع إلى دانيال','Relay a field report to Daniel','news8']
 ].map(([id,ar,en,a,b,cue])=>({id,title:[ar,en],aim:[a,b],cue}))
 return {optional,scenes,roles,archives,post,incidents}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=HavenBrief

