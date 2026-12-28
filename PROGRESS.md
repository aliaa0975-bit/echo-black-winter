# ECHO · Human NPC work log

## V87 · تسجيلات التفاف الركض يمين ويسار

تابع المبرمج الثاني بعد `bab320b`. تحقّق مصدر C11 وC14 من ACCAD وبصمتيهما. أعاد `tools/npc/bake-accad-run-turns.py` تجهيز التسجيلين لبنك اللعبة عند نطاقَي 13–49 و15–53. ثبتت مطابقة إعادة البناء وبقاء C7 قابلاً لإعادة التهيئة من البنك الجديد. يعمل التعديل على حارس `well-0` وتُختار الجهة من المسار المحسوم بعد التصادم. بقيت 263 من ملفات الأصل مطابقة في بناء V87، وفحصت الأداة صفحة الدخول و72 سكربت. التراخيص في THIRD_PARTY_LICENSES.md وإسناد الشغل ظاهر في حزمة اللعبة.

أظهر مرشح أول أن مشاركة قناة حركة انتهاء الركض زادت مجال حركة الرأس أثناء الكبح. في المرشح النهائي للعرض أُخرج التسجيل إلى طبقة مستقلة تخف تدريجياً حسب السرعة والتباطؤ والتصويب وردة الفعل. بقي الكبح في قناته الأصلية، وقفل القدم وحركة الجسم الفيزيائية لم يتغيرا.

نجحت مقارنة مسارين منحنيين داخل V87 عند 60 خطوة محاكاة بالثانية في Chromium لمحاكاة هاتف 390×844. ظهر التسجيل الموافق للجهة في 44 عينة يساراً و44 يميناً، وتطابق مسار الجسم مع المرجع. بقي أقصى انجراف لنقطة ارتكاز مدوّرة 1.75 ملم يساراً و1.56 ملم يميناً. مجال ارتفاع الرأس أثناء الكبح يساراً 106.95 إلى 113.34 ملم ويميناً 130.20 إلى 130.20 ملم. نجحت الفحوص المركزة للحركة والانتقالات وحفظ المتطلبات. هذه قياسات مسار مضبوط. لا اختبار هاتف فعلي أو اختبار قبول للمناورة الكاملة حتى الآن.

[معاينة تسجيلات الالتفاف](https://c623516109c08191b88af90fa3a8b335--3000--preview.chatgpt.site/echo-v87-accad-turns-102/?forest=1). تجربة منفصلة على خادم المعاينة. بقي رابط النشر العام على حاله. حالة التفاف الركض رقم 9 تبقى قيد التنفيذ إلى فحص تغير اتجاه حاد والتوقف والالتفاف أثناء التصويب فوق أنواع أرض مختلفة. الخطوة التالية قياس زمن نقل السند واتجاه الجندي قرب البرميل أثناء اللعب الحر ومراجعة ملاحظة المالك.

## استلام المبرمج الثاني · اختبار التفاف الجذع في V87

أُخذ `834592c` من الفرع المشترك. بُني مرشح V87 من `532e42e` وأُثبتت بصمات صفحة الدخول و72 سكربت وملف تشويش الراديو. بقيت 263 من ملفات الأصل مطابقة بعد إضافة طيار الجندي. تمت المقارنة مع نسخة تختلف في `human/locomotion.js` وحده وتستخدم شفرة `1e6c239`.

أظهر تسجيل المالك حركة وتوقفاً حادّين للحارس يسار البرميل قرابة الثانية السادسة. معرّف الحارس في التسجيل غير مؤكد. في تشغيل إضافي على Chromium بمحاكاة الهاتف العمودي استخدمت عصا اللمس الأصلية وتحرك اللاعب 17.27 م باتجاه البرميل. سُجّل نشاط كل من `well-0` و`well-1` دون فرض قراراتهما. بلغ أقصى انتقال لهما 2.56 و2.89 م/ث. يبقى تعديل الجذع على `well-0` وحده.

على مسار منحني مضبوط داخل تضاريس V87 عند 60 هرتز تقلص متوسط فرق اتجاه الصدر عن المسار من 38.64° إلى 20.02° عبر 72 عينة. ظل مسار الجسد مطابقاً، وأدنى خلوص النعل في الركض 1.19 ملم وأعلى انجراف عند التدحرج 1.75 ملم في القياسين. أوقف الاصطدام أول مسار تجريبي شرقي، فأعيدت المقارنة ببداية أربعة أمتار غرباً وشرط استمرار الركض عبر المنعطف. سجّلنا القياس في `design/validation/v87-run-turn.json`. نجح اختبار صيغة السكربت وانتقالات الحركة وحفظ الكليشة. تعديل الجذع **منفذ ومختبر داخل V87 للحارس الأول** في هذا المسار. حالة الركض رقم 9 تبقى **قيد التنفيذ** لأن تسجيلات الالتفاف المخصصة لم تُستورد، ولم يُختبر التصويب أثناء الانعطاف والمنصات الحقيقية. التقييم النوعي بانتظار ملاحظة المالك.

[معاينة خاصة لتعديل الجذع](https://c623516109c08191b88af90fa3a8b335--3000--preview.chatgpt.site/echo-v87-review-834592c/?forest=1). تُخدّم من مسار جديد على خادم المعاينة الحالي. تحققت مطابقة صفحة الدخول وملف الجذع على الخادم المحلي. رابط V87 العام لم يُستبدل. الخطوة التالية تحديد الحارس من إعادة إنتاج أقرب لمقطع المالك، ثم قص تسجيل ACCAD مخصص لالتفاف الركض ومقارنة مرحلة نقل الوزن مع مسار التحكم الحالي.

## تسليم بعد مراجعة ركضة الحارس يم البرميل

**المبرمج الحالي متوقف بأمر المالك «سلم». الدور للمبرمج الثاني بعد سحب أحدث التزام من `develop/echo-realism` وقراءة هذا الإدخال.** نقطة بداية العمل `1e6c239`، ومرجع V87 المحمي `532e42e`. هذا الالتزام يحفظ آخر تعديل وتجهيز التسليم.

- **التشخيص:** تسجيل المالك العمودي يبيّن جنديين حول البرميل. بين 5.66 و6.15 ثانية يتبدل اتجاه الجندي الظاهر جهة اليسار، ويظل اتجاه جذعه أقل استجابة من حركة رجليه. تعذر تحديد معرّف الجندي من الفيديو. اختبار دخول الغابة في Chromium بمحاكاة هاتف 390×844 شغّل الحارسين. في المسار الآلي الذي جرّبناه بقي `well-0` قرب النار، وتحرك `well-1` على دوريته الأصلية. هذا المسار استكشافي ولم يعِد الاشتباك المسجل. في طيار `well-0` كانت زاوية الصدر تلغي ‎83% من دوران الحوض المرتبط باتجاه الحركة عند التنقل.
- **المحفوظ:** مرشح في `dist/human/locomotion.js` يخفف هذا الإلغاء تدريجياً عند الركض لتلتف الكتفين مع الحوض. إخراج التعديل يتناقص عند التصويب والانحناء، مع تعويض جزئي في الرقبة. التغيير محصور بالحارس التجريبي `well-0` ويستخدم التسجيلات الحالية. أنظمة الإزاحة وثبات الأقدام وقرارات الدوريات والأسلحة والبيئة لم تُعدّل. لا أصول مطلوبة لهذه الخطوة.
- **الاختبارات والحالة:** نجح فحص صيغة JavaScript واختبار انتقالات الحركة واختبار سلامة نص التكليف وفحص Git للفروق. البندان 9 و10، التفاف الركض والوزن، ما زالا **قيد التنفيذ**. تعديل دوران الجذع محفوظ **منفذ ولم يختبر فعلياً داخل اللعب**. بيانات الاختبارات السابقة في السجل أدناه تخص المرشح السابق ولا يعتمد عليها لقبول هذا التغيير.
- **أول خطوة للمستلم:** شغّل قبل وبعد باستخدام `tools/npc/stage-v87.py` كما في دليل الأدوات. أعد اقتراب المالك من البرميل من منظور الهاتف مع تسجيل معرّف الجندي وموضعه، خصوصاً عند تبديل اتجاهه. قارن زاوية الكتفين بالنسبة لمسار الركض، وميل الجذع ودوران الرأس، وثبات القدمين أثناء الانعطاف والوقوف والتصويب. استخدم مسار `well-0` المضبوط إذا لم يظهر انعطافه في اللعب الحر. إذا ظهر أن الجندي في تسجيل المالك هو `well-1`، وثّق ذلك قبل تعميم أي تعديل. عند اجتياز الاختبار أرسل رابط مراجعة جديد للمالك. تبقى بقية حالات الركض والاختبار على الجهاز مفتوحة.
- [آخر رابط تجربة متحقق منه للإصدار السابق `1e6c239`](https://f4ff098650788191b7e9b39f62793765--3000--preview.chatgpt.site/echo-v87-review-1e6c239/?forest=1). لم تُنشر معاينة جديدة عند التسليم.

## سجل الحالات الـ18 بعد تركيب الجندي فوق V87

تستخرج أوامر `tools/npc/README.md` مرشحاً من ملفات V87 المحفوظة. الأرقام المنشورة في سجلات الفرع السابق لا تنتقل تلقائياً إلى هذا المرشح. يضم [جدول الركض](RUNNING_ANIMATION_MATRIX.md) المصدر والملف والترخيص وطريقة الاستيراد لكل مرشح. بنك المشغل `dist/human/motion.bin`، وبيانات قص تسجيلات CMU في `tools/npc/bake-motion.py`.

| الحالة | الدليل الحالي والحد المفتوح |
| --- | --- |
| 1 الهرولة | قيد التنفيذ. CMU `02_03` و`16_35` مستخدمان في `jog/lope`. لم تنفذ جولة قبول مستقلة على V87. |
| 2 الركض العادي | قيد التنفيذ. CMU `09_01` في `run`. قياسات صعود موجودة قبل التجميع الجديد. المقارنة المباشرة على V87 باقية. |
| 3 الركض السريع | قيد التنفيذ. CMU `139_10` في `rush`. اختبار مستقل للسرعة والهبوط باقٍ. |
| 4 الركض مع العتاد | قيد التنفيذ. جذع وذراعان من مقاطع CMU مع القيد الحالي للسلاح. يلزم اختبار تعدد العتاد وتفادي اختراق الجذع. |
| 5 ركض منحنٍ | لم يبدأ. لم يعتمد تسجيل ركض منحنٍ مستمر. |
| 6 الركض الخلفي | منفذ ومختبر فعلياً لمسار حارس واحد. ACCAD `Male2_C7_RunBackwards.bvh` في `backRun`. شوهد الاستخدام عند أربعة معدلات. لا يزال اللعب الحر والمنصات الحقيقية مفتوحة. |
| 7 الركض الجانبي | لم يبدأ. `edge/shuffle` أساس جانبي بسرعات منخفضة. لا يعوض تسجيل ركض جانبي مستقلاً. |
| 8 الركض القطري | لم يبدأ. اتجاه التنقل موجود. يلزم تسجيل أو دمج مسجل مع فحص الأرجل والكتفين. |
| 9 التفاف الركض | لم يبدأ استيراد حركات ACCAD ‏C11 وC14 وC17. قصها ومعايرة الارتكاز باقيان. |
| 10 الصعود والنزول | قيد التنفيذ. CMU `run` مع IK. حركة مستقلة واختبار صعود ونزول ذهاباً وإياباً مطلوبان. |
| 11 الأرض غير المستوية | قيد التنفيذ. CMU مع محلل ملامسة القدم. يلزم قياس الصخور والمفاصل على مرشح V87. |
| 12 الركض المرهق | لم يبدأ ملف الحركة المخصص. يوجد تأثير تعب في الانتقاء والسرعة. يلزم مرجع حركة مسجلة وتحقق بصري. |
| 13 الركض مع العرج | لم يبدأ تسجيل الركض. `139_19` في `favour` للسرعة المنخفضة فقط. |
| 14 الوقوف إلى الركض | قيد التنفيذ. CMU `127_03` في `launch`. ACCAD ‏C1 مرشح للتحويل. |
| 15 التبديل بين المشي والركض | قيد التنفيذ. مزج المقاطع محمي باختبار الانقطاع. ACCAD ‏C4 وC5 مرشحان لحركتي الانتقال. |
| 16 التوقف من الركض | قيد التنفيذ. CMU `16_57` في `brake` ظهر في اختبارات V87. ACCAD ‏C2 مرشح لحركة توقف متخصصة. |
| 17 التعثر والتعافي | قيد التنفيذ. CMU `104_13` و`22_12` و`139_16` في `stumble/catch/recover`. اختبار التعثر أثناء الركض على V87 باقٍ. |
| 18 الركض إلى الانحناء أو الركوع | لم يبدأ استيراد ACCAD ‏C26 للانحناء. يلزم توثيق تسجيل مستقل للركوع. |

### ضبط وزن الحوض أثناء الركض الخلفي

حُدّد وزن مساهمة ارتفاع الحوض المسجّل تدريجياً أثناء مزج `backRun`، مع إبقاء حل امتداد الساق فوق الأرض. التغيير في `dist/human/feet.js` و`locomotion.js` ووسوم `index.html`. أُعيد تشغيل الغابة من تجميعة V87 عند 20 و30 و60 و120 هرتز. تطابق الإحداثي الأفقي في كل عينة مع المرشح السابق، ولم تتغير ذروة انزلاق النعل أثناء الركض في أي معدل. عند 60 هرتز انخفض المجال الرأسي للحوض في الركض من 36.356 إلى 29.737 ملم، وبقي أعلى من 23.839 ملم في المرجع قبل ACCAD. أثناء التسارع انخفض من 83.181 إلى 81.655 ملم وما زال أعلى من 60.762 ملم في المرجع. لا نشر. [القياسات](design/validation/v87-accad-backward.json)

أعاد قارئ BVH بناء مفاصل عشرة تسجيلات ACCAD مرشحة للانتقالات وفحص اتجاهها وارتكازها. `C6` للانطلاق للخلف و`C8` للتوقف للخلف يضمّان 164 و97 إطاراً عند 30 هرتز. `C11` و`C14` أثبتا دوراناً مقاساً 81° و101°، و`C26` خفض الحوض إلى 0.35 م عند الانحناء على مقياس الساق الموحد. هذه نتائج فحص المصدر دون استيراد أو تشغيل للمرشحات. الأولوية التالية قص C6 وC8 حسب نقطة الانطلاق والوقوف وربطهما بأوقات الحركة الأصلية، ثم قياس التسارع مرة أخرى.

على مرشح `3c60366` نجحت مجموعة 71 اختباراً وفهرس الأصوات بعد ضبط الحوض. شُغّل زر دخول الغابة وحُرّكت عصا اللمس في Chromium بمحاكاة آيفون أفقي 844×390. تحرك اللاعب 1.679 م عبر 20 خطوة محاكاة مضبوطة، دون خطأ صفحة أو WebGL. لا نتيجة من جهاز آيفون فعلي. اختبار الحركة على الهاتف والنشر يتبعان مرحلة القبول.

## ركض خلفي على V87 · تشغيل وقياس دقيق للجندي الأول

**الدور مستمر.** أعدنا القياس فوق `974d3d5` بعد ربط خامتي الوجه الأصليتين من V87 في `dawn/performers.js`. كانت الصورتان موجودتين في النسخة المستقرة، وطبقة الجندي الجديدة تحتاج مرجع الخامتين. تعالج أداة التجميع هذا الرابط ضمن خمس نقاط ملفات فقط، وتحافظ على بصمات 263 ملفاً أصلياً آخر. أداة الفحص تكشف فشل الإقلاع مبكراً. طريقة الإعادة وسجل المصدر في `tools/npc/README.md`.

- شُغّل الدخول للغابة الأصلية من الزر الفعلي في Chromium. على المسار الخلفي المضبوط اختار `well-0` تسجيل `backRun` واستقر بالوقوف عند 20 و30 و60 و120 هرتز. قِيس 592 رأساً موزوناً لكل قدم. عند 60 هرتز ظهرت 141 عينة ركض خلفي من 361 عينة، وبلغ أقصى تنقل لنقطة التدحرج 0.345 ملم، وخلوص النعل أثناء الارتكاز 1.189 ملم عند أدنى عينة من الركض. تحقق فحص دخول وعرض عند 844×390 بمحاكاة iPhone أفقية. أظهر الحارس الآخر النموذج الأصلي. لا خطأ صفحة أو WebGL. الاختبار المحاكى لا يقيس أداء الأجهزة الفعلية.
- أعدنا نفس المسار ببنك الحركة قبل ACCAD. كانت الإحداثيات الأفقية مطابقة في جميع العينات. بالمقارنة عند 60 هرتز بقيت ذروة طيران القدمين 50 مللي ثانية. تراجع أقصى انزلاق نعل مسطح من 1.350 إلى 1.333 ملم. زاد مدى حركة الحوض في التسارع من 60.762 إلى 83.181 ملم، وفي الركض من 23.839 إلى 36.356 ملم. هذه ملاحظة متابعة لازمة قبل تعميم الحركة. [نتائج القياس](design/validation/v87-accad-backward.json)
- التغيير المحفوظ يخص أداة التجميع وفحص الغابة والحفاظ على نص الكليشة، وتوثيق حالة الركض فقط. أول عمل بعدها ضبط امتداد الساق وتحميل الحوض خلال الانتقال للمشي والركض الخلفي مع ثبات الإزاحة وتوقيت كتف البندقية. ثم اختبار تسجيلات ACCAD المنفصلة للانطلاق والتوقف والالتفاف. ما زال القبول على أجهزة المالك ونشر رابط المرشح مفتوحين.

## استلام V87 · تشغيل تسجيل الركض الخلفي الأول

**المبرمج المستلم يعمل الآن بتأكيد المالك.** نقطة البداية `a6abe83` على `develop/echo-realism`. تحققنا من الفرع وحفظنا حزمة Git مستقلة للفرع ومرجع V87 قبل العمل. رابط V87 يعيد 200 ورابط V95 يعيد 401 بدون حساب. نحتفظ بقياسات السابق في السجل. أُضيف نص التكليف الأخير إلى PROJECT_REQUIREMENTS.md، والخطة والمصفوفة وسجل الحقوق.

- تبني أداة `tools/npc/stage-v87.py` من مرجع V87 `532e42e` وتتحقق من بصمة HTML و72 سكربت. تربط الحارس فقط بأربعة ملفات أصلية، وتطابق بصمات سائرها. تبيّن أثناء فحص التشغيل أن أرشيف Git القديم يفتقد `radio-squelch80.wav` ويمنع ذلك دخول الغابة لأن محرك V87 يشترط اكتمال الصوت. استُرجعت قطعة تشويش الراديو الأصلية من نسخة المالك، واعتمدت الأداة بصمتها. [ملف الراديو الأصلي](https://echo-iraq.cappedyew32.chatgpt.site/audio/radio-squelch80.wav?v=80)
- أُضيف تسجيل ACCAD C7 إلى بنك الحركة وأُبقيت بيانات CMU السابقة. تستخدم تجميعة V87 التسجيل على `well-0` فقط. التغيير في `dist/human` ووسوم التحميل و`tools/npc` و`tests/human-motion-transitions.cjs`. توثق المصفوفة المصدر والترخيص ونطاق الإطارات والفحوص المتبقية.
- نجح تشغيل 71 اختباراً وفهرس الأصوات للفرع قبل التغيير وبعده. نجح فحص اختيار الركض الخلفي للمرشح وحده، والعودة للمشي، وصحة الوضعيات في 20 و30 و60 و120 هرتز. أعاد المصدّر إنتاج بنك الحركة مطابقاً. هذه نتائج المصدر والمحاكاة. الاختبار على مرشح V87 داخل الغابة، وفحص الهواتف، واعتماد المالك مراحل مستقلة. لا نشر في هذه النقطة.

| البند | حالة هذه الجولة ودليلها |
| --- | --- |
| 1 | قيد التنفيذ. معالجة ركض الحارس الأول ضمن محاور الكليشة. |
| 2–4 | قيد التنفيذ. مصدر V87 فُحص وحُفظ. تتطلب الحماية قبول تشغيل اللعبة ومساراتها. اختبار V95 محجوب بـ401. |
| 5 | قيد التنفيذ. Three.js هو محرك V87. فحص أدوات لابتوب المالك يعتمد السجل السابق، والجلسة الحالية Linux. |
| 6 | قيد التنفيذ. أصول الجندي الموجودة تُستخدم في تجميعة V87، وتبقى المعاينة المقارنة. |
| 7–11 | قيد التنفيذ. جدول الحالات الـ18 هو RUNNING_ANIMATION_MATRIX.md. مرشح C7 مدمج واختبار المصدر ناجح. |
| 12–16 | قيد التنفيذ. يوجد نظام سابق للحواس والتفاعل والجذع، ودمجها من دون تراجع على V87 يحتاج متابعة. |
| 17 | قيد التنفيذ. لم تُقَس أجهزة المستخدم لهذه التجميعة. |
| 18 | منفذ. لم تُشترَ أصول أو خدمات. |
| 19–20 | قيد التنفيذ. تم فحص ACCAD وتوثيق أصل C7 المدمج. مرشحو الحالات الأخرى في المصفوفة. |
| 21 | قيد التنفيذ. فُحص مصدر التسجيل وبقاء نطاق التعديل على الجنود. لم يعتمد الناتج النهائي. |
| 22–23 | قيد التنفيذ. فحوص المصدر ناجحة، والقبول يتطلب قياساً في اللعب. |
| 24 | قيد التنفيذ وفق خطوات الكليشة المسجلة. |
| 25 | لم يبدأ نشر المرشح. |
| 26 | قيد التنفيذ على نفس نسخة اللعبة والفرع المشترك. |

الخطوة التالية اختبار دخول V87 بعد استرجاع الصوت، ثم قياس أن `well-0` يختار `backRun` أثناء طلب الحركة الخلفية فعلاً. شغّل `ridge.py --backward` على تجميعة V87، وقارن وضعية الحوض والنعل قبل اختيار مقطع الانتقال التالي.

## تسليم المبرمج الأول · تدقيق V87 ومكتبة الركض

توقف المبرمج الثاني بأمر المالك «سلم». رأس الفرع قبل هذا التسليم `951d759`. الملف الرئيسي وملفات JavaScript الـ72 المصرّح بها فيه تطابقت بايتياً مع رابط V87 المنشور ومع الشجرة المحفوظة في `backup/forest-v87-runtime` عند `532e42e`. البصمات في `design/validation/v87-published-scripts.json`. هذه مطابقة لملفات الدخول والسكريبتات. رابط اختبار V95 أعاد HTTP 401 في الطلب غير المسجل. الرأس الحالي للفرع المشترك ينحدر من `d027960` وليس من الالتزام `532e42e`. الفرع المحفوظ `feature/forest-human-v87` ينحدر من V87 فعلاً. حُفظت حزمة Git كاملة للمرجعين في `/workspace/scratch/run18/before-run18.bundle` ونجح فحصها.

نُزّل أرشيف ACCAD المجاني من [Male2_bvh.zip](https://accad.osu.edu/sites/accad.osu.edu/files/Male2_bvh.zip) وملف الحركة المرجعي إلى `/workspace/scratch/run18`. تحققت سلامة الأرشيف وظهور ملفات الركض الخلفي والالتفاف والانطلاق والتوقف وتبديل المشي والانحناء. رابط التنزيل يكفي لإعادة جلبه إذا كان جهاز المبرمج مختلفاً. دوّنّا التغطية الأولية في RUNNING_ANIMATION_MATRIX.md. لم يتغير تشغيل اللعبة أو موقع النشر. تبقى إضافة نص التكليف الأخير كاملاً إلى PROJECT_REQUIREMENTS.md واستكمال الخطة والتراخيص والدمج والاختبارات.

عند الاستلام، اقرأ التكليف الأخير ومصفوفة الركض. قارن تعديلات الشخصيات في الفرع المشترك مع خط V87 المؤكد قبل أي نقل انتقائي، مع إبقاء واجهات اللعب والخرائط من V87. تحقق من محاور ملفات ACCAD وتحويلها ومزامنة القدم، وابدأ بمرشح الركض الخلفي على الحارس الأول. لا تعتبر أسماء الملفات دليلاً على تغطية الركض داخل اللعبة.

## توقف بأمر المالك · حفظ مرحلة المتصفح

حُفظت شفرة تصحيح ارتفاع القدم في `935da6c` على `develop/echo-realism`. أُضيفت نتائج المتصفح عند 20 و120 هرتز إلى `design/validation/forest-swing-clearance.json` لتغطية 20 و30 و60 و120 هرتز على منحدر الغابة للحارس `well-0`. نجحت جولات المسار الأربع والفحوص المركزة. أوقفنا المجموعة الشاملة عند طلب المالك، بعد نجاح 42 اختباراً من أصل 71 وفهرس الأصوات حسب السجل وقت الوقف. تُعاد المجموعة في الجلسة التالية قبل اعتماد النسخة. لم يصدر نشر لهذه المرحلة.

الخطوة التالية عند الاستئناف هي إكمال الفحوص ثم معالجة انخفاض الحوض وقت التسارع. يبيّن تسجيل 60 هرتز أن القدم الخلفية تبتعد عن مركز الجسم حتى قرابة 0.58 م قبيل رفعها، فيقيّد ارتكازها ارتفاع الحوض عند تبدل الخطوة. قارن توقيت نقل السند بالمسار الحالي مع إبقاء قفل النعل. يبقى رابط الاختبار العام على الإصدار السابق.

## استلام الدور وإصلاح الرفع الزائد لحذاء الحارس well-0

أكد المالك التسليم في المحادثة، وأُجري تحديث fast-forward إلى رأس GitHub `3e88cda` وحُفظ مرجع اختبار منفصل عند هذا الالتزام. التعديلات تخص الحارس التجريبي في نسخة المتصفح. يحتسب `dist/human/feet.js` مساهمة دوران الحذاء قبل إضافة الارتفاع من تسجيل الحركة، ويُحضّر الحوض لامتداد الساق المتوقع عند الهبوط. يحافظ على قفل النعل وتدحرجه من التسليم. استُخدم بنك CMU الموجود. لا أصول جديدة. عُدّل مقدار ضغط الحوض أثناء الركض في `dist/human/locomotion.js`، وجُددت وسوم التحميل.

في مقارنة 60 هرتز لنفس المسار على تضاريس الغابة، انخفض أقصى خلوص الحذاء الحر أثناء الركض من 525 إلى 317 ملم والمشي من 207 إلى 119 ملم. انخفض مجال حركة الحوض أثناء الكبح من 80.63 إلى 60.97 ملم، وبقي التسارع عند 136.75 ملم. بقي الحد الأدنى لخلوص النعل أثناء الارتكاز 1.19 ملم وانجراف نقطة التدحرج الأقصى أثناء الركض 2.03 ملم. سجّل Chromium أيضاً اختبار 30 هرتز ولقطات أمامية وجانبية عند 60 هرتز. تُحفظ المقاييس في [سجل القياس](design/validation/forest-swing-clearance.json). الفحوص المركزة للحركة والتثبيت وردة الفعل والحواس وحفظ النص نجحت، ومنها 20 و30 و60 و120 هرتز على أسطح مضبوطة. لم تُقَس أجهزة Android وiPhone الفعلية.

رابط المراجعة العام المتاح يحمل feet.js بالإصدار 97. موقعه غائب من قائمة المواقع القابلة للتحرير في هذه الجلسة. هذا المرشح قيد المراجعة على GitHub. أول خطوة بعدها ضبط انتقال المشي للركض واختبار الالتفاف والتصادم والتعثر على الحارس قبل تعميم الحركة. تظل بنود الكليشة كلها في PROJECT_REQUIREMENTS.md ومعايير القبول مفتوحة. الدور الحالي للمبرمج الثاني إلى أمر المالك بالتسليم.

## تسليم المبرمج الثاني · تثبيت النعل عند تدحرج القدم

**المبرمج الثاني متوقف بأمر المالك. الدور للمبرمج الأول عند التحقق من وصول التزام التسليم.** الفرع المشترك `echo-black-winter/develop/echo-realism`. حُفظ هذا العمل فوق `3b7f332` بعد التحقق من أن ملفات تشغيله تطابق `a06d1ab`. اختبار المنحدر المسجل في الإدخال التالي محفوظ مع نتائجه.

- في `dist/human/feet.js` صار تدحرج قدم الحارس التجريبي `well-0` يستخدم نقطة من حافة حذائه الفعلية ومصفوفتي الميل قبل التدحرج وبعده. يعوض الإزاحة الأفقية خلال سند القدم. يبقى اختيار الخطوة والعارض والسلاح ومعالجة بقية الجنود على مسارهم السابق. جُدّد وسم تحميل الملف في `dist/index.html`. لا أصول أو تراخيص جديدة.
- تقارن أداة `tools/npc/forest-gait.py` بين إضافات `e5b897f` و`a06d1ab` والمرشح. شُغلت في غابة Three.js الأصلية على مسار مخطط بطول يقارب 6.7 م وميل متوسط 12%، مع 270 عينة عند 60 هرتز ولقطات المشي والركض والتوقف أمامية وجانبية. قاست أداة هذه الجولة نقاط عينة النعل الفعلية المرتبطة بعظمة الحذاء. الأداة الواردة في الإدخال التالي تقيس الشبكة الموزونة الكثيفة على مسار آخر. سُجلت 319 مقارنة متتابعة أثناء الارتكاز. انخفض المئين 95 لمتوسط حركة نقاط تماس النعل بين عينتين من 5.23 إلى 0.99 ملم، والذروة من 15.25 إلى 2.46 ملم. بقي أدنى خلوص 1.20 ملم ومجال الحوض النسبي 132.83 ملم. هذا اختبار لمسار مضبوط وتحريك مبرمج فوق تضاريس اللعبة، والنتيجة لا تؤكد إصلاح ارتفاع الساق والحوض في كل حالات الركض.
- نجحت مجموعة `node tools/check.cjs` في 71 اختباراً وفهرس الأصوات على ملفات تشغيل المرشح، وفحص النص ذي 34 خطوة على الرأس الموحّد. قُيست اللقطات بعارض Chromium في Linux. لم تُختبر أجهزة iPhone أو Android فعلياً. رابط المراجعة يستمر على إصدار المبرمج الأول، والموقع غير ظاهر ضمن صلاحيات التحرير لهذه الجلسة. لم يُنشر هذا الحفظ.
- **أول خطوة للمبرمج الأول** اجلب هذا الرأس واحفظ الشغل المحلي. أعد قياس مرشح النعل مع `tools/npc/ridge.py` و`ridge_compare.py` لمقارنته بالمرجع الكثيف في `design/validation/browser-ridge-reference.json`. افحص خلوص الحذاء في التسارع والكبح وميل الحوض، وكرّر عند 20 و30 و60 و120 هرتز قبل التعميم. تبقى مراجعة المظهر والعتاد وردود الفعل والإدراك والتفاعل والأداء والتجربة على الهواتف من الكليشة مفتوحة. حدّث رابط المراجعة عند توفر صلاحية الموقع واجتياز المقارنة.

## قياس أصل العيب · well-0 على منحدر الغابة · المبرمج الثاني مستمر

قبل تغيير التشغيل، شغّلت `node tools/check.cjs` على المصدر المستلم. نجح 71 اختباراً وفهرس الأصوات. وسّعت `tests/human-spec.cjs` لحماية النص الكامل والخطوات الـ34 وأعدت فحصه. شُغلت الغابة مرتين بملفات e5b897f وa17716b من القرص في Chromium 156 وANGLE/Mesa llvmpipe على Linux، 768×448، مستوى 1، نفس البذرة والحارس والمسار. لكل نسخة 18 لقطة أمامية وجانبية و361 عينة، 552 نقطة من الحذاء المحرَّك لكل قدم، 60 خطوة محاكاة في الثانية. الطلب الحركي والكاميرا تحت تحكم الاختبار. بقيت الأرض والتصادم والتصيير من اللعبة. لم تظهر أخطاء صفحة أو WebGL. منهج القياس في `tools/npc/README.md`، والبرامج `field.py` و`ridge.py` و`track.js` و`ridge_compare.py`. الأرقام في [سجل المرجع](design/validation/browser-ridge-reference.json). سجّلت اعتماد الاختبار في THIRD_PARTY_LICENSES.md.

ثبت أن تصحيح مزج المقاطع السابق لا يغيّر هذه الركضة المستقرة. عند 3.12 م/ث في النسختين بلغ ارتفاع الحذاء الحر 525.2 ملم ودام الارتفاع المتزامن فوق 8 ملم حتى 66.67 مللي ثانية. عند التسارع تغيّر ارتفاع الحوض النسبي 138.38 ملم خلال نافذة 360 مللي ثانية. أقصى تنقّل لنقطة تدحرج واحدة 14.37 ملم بين عينتين، و1.76 ملم في قياس الثبات المسطح. عند التوقف شوهد رفع حاد للكعب. تجمع الشفرة ارتفاع الكاحل مع رفع إضافي فوق دوران الحذاء، وتطبق حد امتداد الساق فجأة عند تبدّل السند. شُوهدت أكتاف مرتفعة في وضع الراحة. هذه مقاييس المقارنة، وليست قبولاً.

تحققت إعادة بناء 37 مقطعاً من 34 تسجيلاً بشرياً CMU محلياً مع مطابقة البنك السابق، ومطابقة زيّي doctortex بعد إعادة تجهيز بياناتهما. الخطوة التالية إعداد المظهر والملابس على الحارس ثم ضبط الحركة مع الحفاظ على مزج a17716b. تبقى المراحل اللاحقة وتجربة الأجهزة والنشر مفتوحة.

## استلام المتصفح · الدور الآن للمبرمج الثاني

أكد المبرمج السابق التوقف في `a06d1ab` هنا و`7c05d44` في مستودع Unity. العمل على `echo-black-winter/develop/echo-realism` وحده. تحققت من مطابقة رأس GitHub ونسخة الرجوع `backup/browser-handoff-a06d1ab` ومن سلامة Git bundle. حُفظت التعديلات المحلية السابقة في مسار مستقل وبقيت في شجرة عملها الأصلية. لم يتغير الفرع المستقر أو Unity. مدخل [المراجعة السابقة](https://echo-forest-soldier-browser-review.pro-chatgpt-1330.chatgpt.site/?forest=1) استجاب 200 وطابق index.html بعد توحيد فواصل الأسطر. آخر ملفات التشغيل هي `a17716b`.

قرأت التكليف والخطة والسجل والتراخيص. ثُبّت نص هذه الجولة في PROJECT_REQUIREMENTS.md وخطواتها في IMPLEMENTATION_PLAN.md. المرفق الأصلي كامل وبصمته مطابقة. الاختبار التالي قياس well-0 من الأمام والجانب على منحدر الغابة في e5b897f وa17716b قبل تعديل التشغيل. لا أصول جديدة، ولا ادعاء بإجراء اختبار على لابتوب المالك أو الهاتفين من بيئة Linux هذه. الدور مستمر إلى أمر المالك «سلّم».

## تسليم المبرمج الثاني بأمر المالك «سلّم»

**توقف المبرمج الحالي عن التطوير. الدور للمبرمج الثاني بعد التحقق من وصول هذا الحفظ.** المشروع المستهدف هو نسخة المتصفح Three.js على خط GitHub V96، مستودع `aliaa0975-bit/echo-black-winter` وفرع `develop/echo-realism`. رأس العمل قبل التسليم `7af2069b66af654e27361c960df64cfec84ddb85`؛ آخر تعديل تشغيل `a17716b`. بقيت النسخة المستقرة ومعاينة V96 الخاصة على حالهما.

- **ما تم:** حُفظ النص كاملاً في PROJECT_REQUIREMENTS.md، والمرفق مطابق بالبايت في design/reference/enemy-npc-owner-spec.txt. يتضمن خط المتصفح تصحيح توقيت الركض السابق `3828c7a`، ثم إصلاح انقطاع مزج المشية والاستجابات على `well-0` وحده. ملفات المرحلة الأخيرة: dist/human/motion.js وdist/human/people.js وdist/index.html وtests/human-motion-transitions.cjs. لا أصول جديدة.
- **ما اختُبر:** 71 اختباراً وفهرس الأصوات، واختبار انقطاع مزج تسجيلات CMU عند 20 و30 و60 و120 هرتز. تحقق تشغيل الغابة في Chromium على Windows والحركة بلوحة المفاتيح، ثم تشغيل نفس الرابط المنشور وتحريك عصا اللمس في محاكاة شاشة آيفون. فحصت مستويات تفاصيل وجه الحارس عند 3 و9 و24 م. اختبارات الانقطاع تقيس قنوات الوضعية، ولا تثبت اختفاء انزلاق النعل أو اكتمال الواقعية على الهاتف.
- **ملاحظة قبول المالك:** «بعد ما حس اكو تطبيق اي شي من الكليشه اريد واقعيه اقوه بعد كل شي بالكليشه اريده يتطبق». لم تُعتمد جودة الجنود. تبقى المعاينة المقارنة للمظهر والخامات والوجه والمشي والركض وتثبيت النعل والكتلة والتوازن، ثم ردود الأفعال والإدراك والتفاعل والفيزياء، وأداء الأجهزة والتعميم بعد اعتماد الحارس الأول. Safari على آيفون حقيقي وAndroid غير مختبرين. راجع البنود كاملة بالترتيب في PROJECT_REQUIREMENTS.md وIMPLEMENTATION_PLAN.md.
- **أول خطوة للمبرمج الثاني:** اجلب رأس الفرع المشترك، واقرأ النص والخطة والسجل، ثم التقط مقارنة مرئية من الأمام والجانب للحارس `well-0` أثناء المشي والركض والتوقف على منحدر الغابة الفعلية. استخدم نفس الكاميرا والمسار والتوقيت مع مرجع `e5b897f` والتعديل `a17716b`. سجّل القدم المثبتة وحركة رؤوس النعل وارتفاع الحوض، وحدّد الخلل المرئي المتبقي قبل تغيير الحركة. احتفظ بجندي واحد في الاختبار حتى تظهر نتيجة يقبلها المالك.
- [رابط المراجعة الحالي دون تسجيل دخول](https://echo-forest-soldier-browser-review.pro-chatgpt-1330.chatgpt.site/?forest=1). لا نشر جديد في التسليم.

## V96 على GitHub · مرحلة الجندي الأول بعد النص الملصق

نسخة V96 في GitHub هي `d5ae874`. ملفات `dist` عندها مطابقة لـ`bc0d4f6`، والمرجع قبل هذه المرحلة هو `e5b897f` الذي يضيف تصحيح الركض السابق. معاينة القتال الخاصة V96 ذات الرقم `e200700` تعمل بشفرة جنود مختلفة وتطلب تسجيل الدخول؛ تبقى مراجعة مستقلة. المرفق عيّن المبرمج الثالث وطلب حفظ الشغل لبقية الفريق. العمل متسلسل على فرع المتصفح المشترك ومربوط بسجل Unity.

- في `motion.js` كان تبديل المشية مرة ثانية يعيد تشغيل المقطع غير المكتمل من وضعية لم تظهر بعد. وعلى مسار الاستجابات كان الحدث الأعلى أولوية يعيد وزن الحركة السابقة للصفر فجأة. الآن يحتفظ الجندي `well-0` بمزيج الوضعية الأخير عند الانقطاع ويبدأ الحدث الجديد بموعده، مع تلاشي الاستجابة السابقة. `people.js` يحصر التغيير بالحارس التجريبي، و`index.html` يحمّل الشفرة المحدثة. لا أصول جديدة، ولم يتغير مسار تصادم الجسم أو تحكم اللاعب.
- `tests/human-motion-transitions.cjs` يستخدم بنك CMU الفعلي. عبر 24 طوراً لكل من 20 و30 و60 و120 هرتز أعاد اختبار العزل إنتاج فجوة بلغت 355.23 ملم في أكبر قناة إزاحة قبل الإصلاح. أصبحت الفجوة صفر عند تثبيت طور العينة، ثم تستمر الحركة نحو التسجيل الجديد. هذا فرق قناة محلية، وقياسه لا يمثل انزلاق النعل على أرض الغابة. اختبار مقاطعة الاستجابة أثبت بقاء الوضعية المضافة مستمرة وبدء التعثر بالأولوية المطلوبة. نجحت مجموعة 71 اختباراً وفهرس الصوت.
- شُغلت الغابة الأصلية بعارض Chromium على Windows. ظهر well-0 بهيكل 21 عظمة، وwell-1 حيّ دون تفعيل التجربة عليه. عملت الحركة بلوحة المفاتيح واللمس بأبعاد آيفون في التشغيل المحلي. هذا فحص تشغيل ومزج، وتبقى جودة الشكل والحركة تحت القياس، وكذلك فحص GPU وCPU على أجهزة حقيقية والجلد المتحرك والتلامس والفيزياء وتعميم الجنود بعد القبول.

- [رابط المراجعة المحدث](https://echo-forest-soldier-browser-review.pro-chatgpt-1330.chatgpt.site/?forest=1) متاح بلا تسجيل دخول. مرشح الموقع رقم 2 من `dbf160c2c3bb99762afb60fe7c199f0946597c2b` يطابق شفرة `a17716b`. اختُبر تحميل ملفي الحركة والشخصيات ومطابقتهما byte-by-byte بعد النشر. تحقق رسم الجندي من الأمام على 3 م، ومن الجانب على 9 م، ومن الخلف على 24 م، بمستويات وجه 0 و1 و2 في Chromium على Windows. نتائج الرسم البرمجي هنا لا تعطي أرقام أداء للجهاز الحقيقي.
- يبلّغ المالك «سلّم» لوقف التطوير وتسجيل ما تم وما بقي وأول خطوة للمبرمج الثاني ورفع آخر نقطة. هذه نقطة عمل ومراجعة، والدور مستمر.

## استلام نص المالك الكامل على فرع المتصفح

أُعيد جلب نسخة المراجعة عند `e5b897f` وفرع Unity المشترك عند `fac0d8b`. أُنشئت حزمة Git محلية كاملة ونجح التحقق منها، ورُفع مرجع الرجوع `backup/browser-before-npc-spec-e5b897f`. فرع تنفيذ المتصفح هو `develop/echo-realism` في `echo-black-winter`. سجل Unity في مستودعه يظل مرجعاً للتناوب. يعمل مبرمج واحد بالتتابع وفق توجيه المرفق.

حُفظ المرفق حرفياً في PROJECT_REQUIREMENTS.md، وحُفظت بايتاته الأصلية في design/reference. المشروع الفعلي يحمّل Three.js وبيانات CMU وملفات الجنود ضمن dist. Unity 6000.7.1f1 وUnreal 5.8.2 مثبتان محلياً، ومحرك المتصفح هو أساس العمل. العمل التالي اختبار تداخل انتقالات الحركة والتلامس على well-0 ثم مقارنة النسخة السابقة والمرشح داخل الغابة. فُحصت مصادر CMU وRokoko وDoctortex وRedVeil، والأصول المعتمدة السابقة موثقة في THIRD_PARTY_LICENSES.md. لا أصول جديدة في مرحلة الاستلام.

## نسخة المتصفح · مراجعة ركض جنود الغابة

بتوجيه المالك صار هدف هذه المرحلة هو جنود لعبة المتصفح الأصلية في `echo-black-winter`. قاعدة المراجعة `bc0d4f6` من `feature/forest-contact-v97`. ملفات التشغيل فيها مطابقة لملفات `dist` عند `d5ae874`. فرع العمل `feature/browser-soldier-review`. التشغيل من `/?forest=1`.

- تضبط `dist/human/feet.js` زمن استبقاء القدم في الهواء وخطوة الهبوط والتردد عند الركض. يراعي `dist/human/locomotion.js` ثني الساق وحركة الحوض الرأسية فوق المسار والمنحدر. يوجد تعديل إلى وسمي تحميل هذين الملفين في `dist/index.html`. خريطة الغابة وأصولها ومؤثراتها والأسلحة والتحكم وباقي أطوار اللعب باقية من قاعدة المتصفح. لا أصول أو حركات أو تراخيص جديدة.
- قياس مقارن باستعمال نماذج أربعة حراس وملفات الحركة الفعلية، بعد تسارع مدته ثانيتان، مع عارض وصوت مستبدلين. شمل 48 تركيبة من 20/30/60/120 هرتز، وأربع سرعات مطلوبة وثلاث درجات طولية مع ميل جانبي 4.3%. عند 3.12 م/ث و60 هرتز في المسار شبه المستوي انخفضت نسبة الإطارات التي كانت فيها القدمان في التأرجح من 41.81% إلى 25.19%، وأطول فترة من 166.67 إلى 83.33 مللي ثانية. خلال نافذة 360 مللي ثانية انخفض المجال الرأسي الأقصى للحوض من 76.55 إلى 47.73 ملم. أكبر تغير حوض بين إطارين على المسار نفسه ارتفع من 18.46 إلى 22.28 ملم؛ على صعود 12.5% انخفض من 30.73 إلى 27.65 ملم. المعدلات محاكاة وليست FPS للأجهزة.
- `tests/human-patrol.cjs` يتحقق من استمرار سند المشي وقصر تأرجح الركض ومن وصول الكاحل إلى هدفه، إضافة إلى فحوص الاستجابات والإصابة والعودة للسكون الموجودة. بقي فحص الجلد أثناء الحركة في المشهد، ومشاهدة السلاح والتعثر والمنحدرات الحادة والآيفون ضمن المراجعة.

- نجحت مجموعة `node tools/check.cjs` كاملة بعد التعديل: 70 اختباراً وفهرس الأصوات. شُغلت الحزمة من رابط المراجعة دون جلسة دخول في Chromium بعارض برمجي على الحاسبة، وبأبعاد iPhone 13 أفقية مع مؤشرات لمس. بدأت الغابة وفيها حارسان بالهيكل الجديد، وتحرك اللاعب بمفتاح W ثم بعصا اللمس في المحاكاة. لا أخطاء صفحة أو طلبات فاشلة. قياس Safari واللعب الطويل على آيفون فعلي ما زالا مفتوحين.
- [رابط مراجعة جنود الغابة](https://echo-forest-soldier-browser-review.pro-chatgpt-1330.chatgpt.site/?forest=1) يطابق ملفات `dist` في الالتزام `3828c7a`. نسخة Sites الأولى من `4c77f914d0dcf04052295b6253088ef8d48bf5cd`. روابط الإصدارات السابقة على حالها. المرحلة التالية هي معاينة مشية الحارس من قرب على الجهاز ثم فحص الانعطاف والاصطدام والتعثر؛ يستمر المبرمج الأول إلى أن يطلب المالك التسليم.

## Checkpoint 1 — protected reference

- Upstream `feature/forest-pc-mobile` was `d0279609f5a88b83319503676a347ff8b615d8ac`. It contains the earlier ECHO gait commit `e75f6b2`, original map integration `0d58cf3`, episode work `43d6e00`, and forest rendering and touch changes. The other programmer's work is the starting point. `main` at `1f651c7` is earlier. The live build was separately checked, with a clean working tree and the same deployed dist tree as `e75f6b2`.
- Original working tree clean. Inspected history, tags, remotes and files. Full Git bundle verified with `git bundle verify`. Verified remote `backup/before-human-npc-d027960` at the exact same SHA. Local reference is a detached worktree. No branch reset, force push or edits to the upstream branch. Use a fresh checkout of the backup to reproduce. Restore an earlier private deployment through the Site version history if needed.
- Existing runtime is a buildless Three.js/WebGL game with Web Audio. Launch on the existing `?forest=1` route. HTML loads the render engine, rig, global simulation, then Dawn modules. Linux x86-64, Node 24, Blender 4.3.2, Python 3.12, FFmpeg and OpenGL ES via ANGLE with Mesa llvmpipe available here. No Unity or Unreal project files in Git. Neither editor is available in this executor. No access to the owner's laptop. Unity and UE-specific import mechanisms are **NOT_APPLICABLE** to the unchanged engine. No charges or subscriptions.
- `node tools/check.cjs` on the reference passed **66** test scripts and cue verification. The managed browser tool failed to initialize. Offline rendering runs the actual game's scripts, scene, textures, shaders and game logic with a DOM fixture and native GLES, stubbing the audio launch gesture. This is not a device, browser, GPU or human acceptance test.

## Baseline diagnosis

- `dist/rig.js` has weighted mesh arrays. `dist/game.js` defines the actor joints and analytic leg, firing and recoil solves. `dist/episode/period.js` builds clothing and faces, while `dist/dawn/performers.js` scales actors and adds material and expression channels. The head had a simple sculpt and locally projected pigmentation. Eye motion moved a patch of the portrait. The sampled relief did not change the final lighting normal. Close views expose rigid eyelids and uniform gear.
- The live `paceInfantry` and `walk` code synthesizes steps and upper-body cycles. The credits mention historical walk/run curves. The forest path examined here lacked a motion file sampler driving these joints. Gait is already tied to distance with two-bone IK, but world-space foot anchors were treated as unscaled local distances. Later clamping moved planted boots. Contact height used one centre and one forward sample, with no cross-slope normal, then a shared lift. The actor's floor was reset after solving. These issues are visible particularly during side and direction changes.
- Baseline used the two actual `well` patrol members across 14 movement paths at 20/30/60/120 Hz (112 runs). The contact probe skins 65 weighted vertices per boot. Worst per-run 95th percentile midstance ankle shift per update was 29.95 mm laterally and 70.79 mm in a reversal. Maximum cross-slope 95th percentile normal error was 16.62°. Worst signed clearance in the uneven track was −44.9 mm. This is a scripted measurement with path collision isolated, separate from live AI play.
- `dist/dawn/tactics.js` and `patrol.js` already have an occlusion-aware view cone, sound inbox, utility selection, covers and local pathfinding. `game.js` already has reload, hits, angular following, fractional aim, falling, ragdoll-style constraints and streaming cleanup. The near-miss callback could use the current camera to construct a hidden shooter's bearing. Profiles, contact and pose were not unified. Programmatic deaths need to respect the forest's local elevation.
- Baseline simulation on this Linux host (500 updates after warm-up) had a 1.46 ms median, 5.98 ms p95. A controller-only sweep for 1/2/6/12 posed actors had medians 0.094/0.197/0.614/1.282 ms. Software GLES took 68.42 ms median near and 96.61 ms far for the recorded 640×360 Medium test camera, 8 synchronized samples each. Neither figure predicts a phone's frame rate.

## Gates and remaining work

| Sections | Status | Evidence or missing step |
| --- | --- | --- |
| 01–06 | IN_PROGRESS | Inspection and branch protection recorded above. Owner laptop inaccessible. No engine migration. |
| 07–17 | IN_PROGRESS | Single-guard integration and evaluation pending. |
| 18 | IN_PROGRESS | Linux baseline sampled. Physical Android, iOS and Windows checks pending. |
| 19–21 | IN_PROGRESS | See [source ledger](THIRD_PARTY_LICENSES.md). No purchases. |
| 22–26 | IN_PROGRESS | Compare, fix, test, document and prepare a review build. |
| 27 | IN_PROGRESS | No change of workstream. Owner's playtest remains required. |

Resume with the original forest patrol on the isolated branch. Cross-check [the complete master](PROJECT_REQUIREMENTS.md) and [gates](IMPLEMENTATION_PLAN.md) at each checkpoint.

## Checkpoint 2 — reproducible capture and character import

Verified source digests on 34 takes from 44 screened CMU performances. Built 37 cuts, 180,340 bytes. Two separate conversions match byte for byte. The motion sampler and connections to live decision states remain pending here. This records import, not gameplay acceptance.

Converted MakeHuman HM08 and all 28 selected MPFB deformations against the licensed 3D head. Repeated bakes of the 15,961, 2,900 and 760 triangle levels with 112-ray ambient visibility matched byte for byte on the conversion host. No original commercial asset dump. Keep source caches outside the project. See [recipes](tools/npc/README.md).

## Checkpoint 3 — first actual guard, appearance

- An authenticated download of the supplied 104,210,396-byte Military Character Kit 1.1 matched its Drive SHA-256. Blender 4.3.2 with auto-execution disabled evaluated 171 non-empty meshes, two empty mesh records and no skeletons. `dist/human/gear.bin` contains 19 fitted groups selected from 112 source objects in 693,464 bytes. No raw source scene is in Git.
- Runtime gate at this checkpoint is `well-0` only in `?forest=1`. Gated load in `dawn/grove.js`, install in `dawn/main.js`, spawn attach in `dawn/patrol.js`, skin map reuse in `dawn/performers.js`. `game.js` takes the adapted sole hull when measuring this guard. All other actors still use the prior implementation. The guard shares the original aim, skeleton, voice and gun and has camera-distance LOD. Re-fitted orbital creases resulted in 15,961 / 2,899 / 759 face triangles. Variants and multiple loadouts were exercised as controlled look tests on this same soldier.
- Actual forest renders using native ANGLE/GLES, original meshes and scene at 846×528, 838×585 and other extents showed clipped straps, exposed legacy shoulder polygons, a scarf seam, overexposed sclera and a weak camouflage pattern. Corrected orbital surfaces, strap fit, silhouette and material sampling. Eyes, blinking, talking, helmet, back, full body, gear and footwear inspected from close and intermediate distances. No recorded GL errors in those runs. Existing suite `node tools/check.cjs` reported 67 tests plus cue verification passing. These checks do not establish final acceptance. Next gate is measured locomotion and reactions. Motion data is available but the new sampler has not been activated in this checkpoint.

## Checkpoint 4 — supplied body assets, contact prototype and shoulder

Single guard `well-0`, under evaluation. Owner supplied the alternate exports of two fully rigged bodies. GLB and glTF metadata agree with the recorded authors and CC BY 4.0 notices, see [ledger](THIRD_PARTY_LICENSES.md). SHA-256 comparisons for the downloaded files matched. Two conversions of the runtime geometry and both material atlases matched byte for byte. The resulting 117,266-byte body bank uses 2,078 vertices for the field uniform and 2,239 for the heavy uniform. The two shared atlases total 990,794 bytes. No original take used as motion capture.

Replaced the garment in the first guard, preserving his gloves and holster attachments. Controlled forest tests with each alternate model on this guard showed armour clashes, glints on the knee straps, and a cheek intersecting the rifle. Changed the shoulder reference, sight alignment, blade clearance, sleeve bind space, vest warp and material response. Sampled five headings in a steady aim pose. Right eye height relative to the rifle origin increased from 4–53 mm to 112–113 mm, above the 96 mm front post. Renders with native ANGLE at 880×540 and 998×604, both sides and front, reported GL error 0. The 67 original project tests and cue catalogue passed at this point.

New capture, movement, weighting and boot contact layers are active on this single guard only. Initial 30 Hz start and run probes exposed a severe pelvis dip. Re-timed the first two contacts to account for the acceleration phase and allowed swing-foot reach correction, reducing peak vertical head change in the 3.2 m/s run from 249 mm to 32 mm per frame. A slope probe still registered a 20 mm swing-foot intrusion in this revision. Continue checking inclines, stop and turn, stair edges and other postures before any rollout to other guards. This checkpoint is a work in progress and does not change the deployed release.

## Checkpoint 5 — 26 December 2026 · one guard, IN_PROGRESS

Base and GitHub rollback branch: 000dd4263c6ce29f89ae4fa0281b87c93aedd4a9, backup/advanced-human-000dd42. Independent development branch feature/forest-soldier-b. Local source checkout was clean at c764ee8 before fetching. Existing checkout left intact. The Arabic owner message is appended to PROJECT_REQUIREMENTS.md. Both versions govern. Budget spent USD 0. No new or raw third-party assets uploaded. No release, map, weapons, controls or episode work.

### Windows Unity 6000.7.1f1, ForestPlayable, B only

The local Unity project is a forest port. Its measured results do not transfer to the web release. UE 5.8.2 installed, no migration or Unreal content used. Before edits, copied 10,466 source and supporting files to workspace Backup excluding generated libraries, logs, builds and transient folders. Scene SHA256 unchanged C51C59C1DFADFC2A91814BAE7E530171E148C87DFA32029284EBA6630FD78637. Unity editor logged native Humanoid binding, nine mapped bones and two Rokoko gaits. Existing Unity asset ledger remains in the local project.

The ankle goal could be reached while the deformed boot crossed terrain. Refit the two-bone chain from post-solve sole samples grouped in 18 mm cells, with up to 40 mm lift. Retain original sparse pivot for horizontal lock and allow more correction in run. No changes to capsule, actor root travel or animation speed. Source delta in unity-checkpoint/soldier-b.patch applies to original local ForestPilotRootMotion.cs (git blob 711700c). EchoSlopeCheck.cs belongs in Assets/ECHO-Forest-Pilot/Editor. ECHO menu test isolates B temporarily in Play mode, combat off, fixed simulated 30 Hz for 24 seconds. Initial run in editor, final run in isolated copy using Unity DX11 batch Play mode with batch exit added to test harness. Two earlier invalid copy runs excluded due to import and missing reference errors. Successful final log lock.log. Do not infer real FPS from fixed time.

198 planted samples per run with 816 rendered boot vertices per foot. 36 starts, 117 walks, 25 stops, 20 runs. Same frames/feet, one changed terrain angle at frame 459. Worst penetration 28.931 mm before, 0.688 mm after, largest positive gap 1.001 mm after. Mean common contact point horizontal travel per 133 ms walk 7.6 to 5.2 mm, run 22.1 to 18.3 mm. Two of twelve running intervals still exceed 30 mm. See contacts.csv and stance.txt (baseline then modified). Increased ankle travel warrants side-view review. Further check swing, start, tight turns, steps, rocks, height transitions and frame cost before rollout.

### Browser game, ?forest=1, well-0 only

Existing Three.js guard uses processed CMU motion, body variants and boot hulls documented in THIRD_PARTY_LICENSES.md. No fresh Drive import. Reach clamping moved the swing target after slope sampling. Re-sample the oriented hull at its reachable position and preserve landing and stance. Regression tests/slope.cjs uses actual gear.bin, two boot profiles, five grades, three headings and two width scales. Synthetic long-step stress case went from -142.63 mm to +13.2 mm minimum planned swing clearance across 8,220 point checks. This is a target-space test, separate from the prior 20 mm gameplay observation. Actual post-IK browser mesh still needs visual review.

Existing hearing and sight checks feed delayed attention, with fatigue affecting recognition and hearing delay. Head, eyes, chest and facial stress follow the estimated sound, decay and yield to visual acquisition. tests/human-attention.cjs exercises timing, release and timeout. Existing sight occlusion, weapon logic and other guards retained. Local review server serves only Source/dist on loopback port 8765. Browser UI access declined, no visual acceptance. Run node tools/check.cjs from Source. After restart serve dist locally over HTTP and open /?forest=1.

### Remaining acceptance work

Review the actual guard at near/mid/far range from front, side and rear in live play. Test cover, occlusion, hearing, fatigue, reaction variety, damage, multi-actor collision, stopping on steps and running turns. Verify hand alignment and outfit clipping. Validate visual continuity of the five systems before expansion. Full facial and clothing variation, additional captured clips, physics/ragdoll integration and environmental interaction remain open. Profile CPU/GPU time, memory, loading and frame percentiles against baseline. Windows player build, Android and iOS devices unverified. On each device check load, saves, movement, aim, simultaneous touch, fire, reload, resume and thermal stability. Confirm the deployed Site source matches this branch before any public deployment. Preserve the original URL and wait for owner playtest before episodes.

Final automated web suite passed 69 tests and cue catalogue verification. See unity-checkpoint/web-tests.txt.

## متابعة دورية الغابة V96

تتضمن النسخة الخاصة تحسينات الدوريات والتلامس والركض وردود الفعل والوجه للحراس الستة. نجحت 87 حالة وفحص فهرس المؤثرات. [التجربة الخاصة](https://echo-combat-test-v88.cappedyew32.chatgpt.site/?forest=1) · [تقرير التنفيذ والاختبارات](FOREST_PATROL_V96.md)

أُنجز التحقق المنفرد من الجندي B ثم فحص الجنود الثلاثة في Unity. نجح السمع والحجب وفقدان الذاكرة والسقوط وإعادة ضبط الجولة. أعيد بناء Windows لمعالجة استبعاد التظليل. لا تعتمد البناء الأول. Passed 70 tests and cue catalog verification تحتفظ النسخة المستقرة بمرجع 000dd42 ونسخة التراجع backup/advanced-human-000dd42. الفرع الجديد feature/forest-patrol-v96 متفرع من 96b6c0f. لا دمج في الفرع الأساسي. دورات الركض الآتية من جهاز مشي تخص نسخة اختبار الويب. في Unity استُخدمت تسجيلات Rokoko الموجودة في المشروع.

الخطوة التالية هي معاينة اللعب والتحقق من الهاتفين وتسجيل زمن الإطار والاستئناف، وفحص التلامس الحركي عند الالتفاف والاصطدام. الحلقات خارج نطاق التنفيذ. تبقى المتطلبات الأصلية محفوظة كاملة في PROJECT_REQUIREMENTS.md.

## الغابة V97 · 27 ديسمبر 2026

تحققت المطابقة النصية لكامل رسالة المتطلبات (36,919 محرفاً بعد توحيد فواصل الأسطر) في المستودع والمشروع ونسخة العمل. حُفظت 234 بصمة لملفات V96. نجح البناء V96-URP وتشغيل Windows فعلياً من ForestPlayable عبر Direct3D11. فشل الرسم الافتراضي بالنافذة المخفية، لذلك أُرسلت طلبات URP صريحة من الكاميرا الأصلية إلى سطح 1280×720. سُجل 1,694 حدث رسم وثلاث لقطات قابلة للفحص، وثلاث شخصيات تتحرك مع تشغيل وإيقاف المطر وتهيئة 27 مؤثراً. وسيط زمن الإطار 17.26 مللي ثانية والمئين 95 بلغ 22.21 ومتوسط وقت CPU المتاح 21.28، والذاكرة المخصصة 360 ميغابايت. لم يقدّم العداد زمناً صالحاً للـGPU. هذه تجربة آلية خارج الشاشة. تبقى نتائج الهاتف وتجربة المالك منفصلة. دليل الاختبار في unity-checkpoint/v96-offscreen.txt.

### الجندي B وتجارب اتصال النعل

استُوردت خرائط Poly Haven وMakeHuman من المكتبة المحلية بعد التحقق من ثماني بصمات. محاذاة النسيج تحترم أبعاد 1024×1026 الأصلية. ولّد EchoWardrobeBake خمس مواد وتجهيزات للعين وEchoExpressionBake عشر حركات مفقودة للوجه A وB فوق شبكة MPFB الأصلية. تخطى النقل 51 رأساً شبكياً من 4579 عند B و70 من 4596 عند A لا تتطابق إحداثيات UV فيها، فبقيت محايدة. تجربة wearB1 في Play في الغابة على B وحده أثبتت خرائط خمس قطع و16 شكلاً للوجه وربط 7 أشكال للحاجب. فُصلت الخامة المتقدمة عند 29 م وعادت عند 3 م. تطابق وزن استجابة الحاجب مع الوجه عند الإصابة 18.22. لم يُعتمد مظهر نهائي بعد.

فحص soleBefore للجندي B داخل ForestPlayable في 54 ثانية محاكاة عند 30 هرتز، قاس 816 قمة لكل نعل في كل إطار. كشف قفزة 1012.50 ملم في إزاحة الحوض عند التوقف و67.312 ملم اختراقاً في قدم متحركة. يجمع EchoPoseBridge العظام في إحداثيات محلية قبل تطبيق IK ولا يخلط مسارات الجذر المطلقة للمقاطع. كانت حالة Ease to run وEase to walk تفعّل السكون المرئي في بعض الإطارات بسبب اختلاف حالة الأحرف. استُبدل ذلك بالمقاطع المسجلة والتزامن مع مسار الجذر. فشلت المحاولة الأولى في أول إطار من القائمة، وتطلبت خطوات الدوران تحريراً فعلياً قبل إعادة تثبيت القدم. في solePure3 أصبح أدنى خلوص سالب 0.66 ملم وأكبر انتقال للحوض أثناء الوقوف بعد الحركة 58.95 ملم. ما زال فحص انحراف محور تدحرج المشط جارياً. المقارنات تصف عينات المسار، وقد اختلف توقيت الوصول وعدد الخطوات. راجع Tests/Soles.py وTrial/Checks لكل تشغيل. لم تُنشر التجربة الحالية.

### تحقق الخطوات والانتقالات

في ForestPlayable، سجّل solePure4 على B عند 30 هرتز لمدة 54 ثانية 3236 عينة قدم. وصل أدنى خلوص إلى +0.56 ملم. متوسط الانجراف الأفقي بين إطارين متتاليين لنقاط متطابقة من النعل المثبت تحسّن من 1.90 إلى 1.13 ملم، والمئين 95 من 6.65 إلى 3.88 ملم، والذروة من 55.59 إلى 9.08 ملم. عدد فواصل التلامس المقارنة بعد التغيير 2140. بلغ أدنى خلوص في sole20 عند 20 هرتز +0.42 ملم من 2158 عينة، وفي sole60 عند 60 هرتز +0.49 ملم من 6470. سجّل الأخير حالة انجراف عظمى أثناء التحول 30.45 ملم تتطلب تدقيقاً. السرعات معدلات عيّنة مفروضة للاختبار وليست قياس FPS. نتائج B وحده لا تكفي لاعتماد A وC. أُنشئت 28 حركة من ملفات CMU داخل المكتبة المحلية. بدأ اختبار نقلها إلى الهيكل البشري في المشهد الأصلي.

الجلسة takesB1 في مشهد الغابة الفعلي شغلت 28 مقطعاً واحداً تلو الآخر على الجندي B مع إعادة ضبط الموقع لأغراض المقارنة فقط. اكتملت 28 لقطة و2139 عيّنة توقيت بلا أخطاء Unity. صور الزحف والتعثر والانحناء كشفت أن مسكة اليدين لا تتكيف عند استناد الجسم، وأن مقدمة النعل تتجاوز سطح التربة حتى 43.81 ملم في التعثر. لا يُعد تشغيل المقطع المنفرد اجتيازاً للسلوك التلقائي. النسخة الحالية في فرع تجريبي فقط.
