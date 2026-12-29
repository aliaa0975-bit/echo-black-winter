# ECHO · Human NPC integration plan

## V110 · السمع ومطابقة الحركة

1. مقارنة المصدر والنسخة المجمّعة عند V109 وحفظ الأصل. مراجعة الشيفرات والمقاطع مع فصل ترخيص الوسائط عن الشيفرة.
2. توصيل السمع المتأخر بحركة الوجه والكتف، ومنع توجيه الجسد نحو لاعب غائب عن الرؤية. اختبار حارسي البئر داخل الغابة، مع اختبار مستقل خلف ساتر.
3. تجربة المطابقة المقيدة بتوقيت الارتكاز عند تبديل تسجيلات الركض. مقارنة المسار نفسه في V109 والمرشح. قياس النعل وحركة الجسم والكلفة ومراجعة اللقطات قبل اعتماد التغيير.
4. فحص الرشقة واللمس والاختبارات الآلية. نشر المرشح على موقع المراجعة العام فقط والتحقق من الملفات وسجل التسليم.

## قاعدة V87 ومتطلبات الركض الأحدث

1. اعتبر `backup/forest-v87-runtime` عند `532e42e` مرجع البيئة المنشورة. تحقّق من بصمات ملفات دخول V87 قبل التجميع. يحتفظ الفرع المشترك بشغل الجنود الكامل، ويجمع `tools/npc/stage-v87.py` مرشح المراجعة على ملفات V87 بحصر تغييرات اللعبة في نقاط ربط الحارس. راجع الفروق مع الأصل عند كل مرحلة. لا تنشر `dist` من الفرع المشترك مباشرة بوصفه مرشح V87.
2. افحص `well-0` في الغابة الأصلية. شغّل مرجعاً من أداة التجميع بخيار `--baseline` والمرشح بمدخل `/?forest=1`. قارن التحكم والأصوات والواجهة والبيئة. تُسترجع قطعة تشويش الراديو الأصلية حصراً بالبصمة المسجلة.
3. اربط تسجيل الركض الخلفي ACCAD أولاً كما ورد في التسليم. قِس مع المشي الخلفي والتوقف والميل، وتحقق من عدم التأثير على باقي الحراس. انتقل إلى مقاطع الانطلاق والتوقف والالتفاف والتحويل بعد فحص المصادر والأوزان والمحاور، ثم الحالات الناقصة في [المصفوفة](RUNNING_ANIMATION_MATRIX.md).
4. تابع مراحل البنود الـ34 في النص المحفوظ، بدءاً بالمظهر والحركة على الحارس الأول، ثم الحواس والتفاعل والفيزياء. لا يُعمّم الركض أو المظهر إلا بعد القياس واللعب على الحارس الأول. تحقّق من iPhone وAndroid وWindows وعمل الغابة قبل تسليم أو نشر الإصدار. تُبيّن الحالات والمقاييس وحدود كل مقارنة في PROGRESS.md.

The requirement text in [PROJECT_REQUIREMENTS.md](PROJECT_REQUIREMENTS.md) governs this branch. The review target is the existing `?forest=1` entry from `feature/forest-pc-mobile`. No engine change, map edits, new episodes, purchases, new services or new sign-in.

## Gates

1. **Protect and inspect** (01–06, 19, 22, 25). Identify the working tree, branches, game route and hardware. Verify backup and record the cold launch, rig, perception, interaction, gait and render baseline. Check for local changes before writing.
2. **Select and license assets** (07, 08, 12, 19–21). Trace provenance and permissions. Reject incompatible distribution terms. Inspect proportions, axes, vertex costs, pose reference and motion provenance. Keep imported data reproducible and small.
3. **Single sentry** (02, 07–17). Work on `well-0`, an existing guard at the first forest barrel. Keep other guards on the control path initially. Check portrait geometry, eye contact, body, clothing, lighting and gear. Drive animation from recorded movement and actual collision-resolved travel. Follow with ground contact, body weight, direction changes, layered reactions, limited perception, environmental affordances, physics and recovery.
4. **Accept or repair** (17, 22–25). Measure both weighted soles at 20, 30, 60 and 120 Hz and render the actual sentry. Exercise spotting, sound, occlusion, shooting, threat response, terrain, transitions and death. Compare against the reference. Reject nonfinite transforms, blocked fire through walls, foot drift regressions, missing clips, new cold-start errors or invalid saves. Correct and retest before varying patrols.
5. **Generalize and tune** (07–18, 23–25). Retain a single-patrol-member comparison path. Use shared resources, per-person profiles, active view distance, frame budget and the existing quality controls. Check the whole patrol for synchronization, variation, memory, collisions, re-entry, falls and workload. Preserve story, range and field entry points.
6. **Integration and delivery** (03, 05, 18–27). Run regression checks, compare CPU and whole-frame rendering with the same harness, produce review footage and checklist, record asset and device limits, push the isolated branch and prepare the same private Site for a test build. Keep previous access, original save slots and rollback. No release claim from a build alone. The owner approves merges, final realism and any future change of workstream.

## Ownership

- The existing engine owns control input, camera, navigation, approved movement and weapon outcomes. The character layer receives observations and resolved displacement. Feet are contacts in world space. Clip motion may influence timing, balance, swing and pose and must never apply a second root translation.
- Body control order is observation, intent, constrained travel, animation/contact proposal, balance, pose layers, ground and hand solves, then secondary movement and render detail. Airborne control and death bypass locomotion. Interactions and damage have precedence over optional idle and expression layers.
- Browser renderer, installed engines, licensing, physical hardware and long human playtests are distinct evidence categories. Record gaps in [PROGRESS.md](PROGRESS.md). Each phase must link to code and checks. Keep the whole source specification intact.
## مراحل التحقق بعد 000dd42

1. مطابقة النسخة وحفظ نسخة محلية وفرع مستقل. المحافظة على محفوظات المتطلبات الأصلية ونسخة المالك العربية.
2. قياس أسفل الحذاء قبل وبعد تصحيح موضع الكاحل النهائي على الجندي B في Unity والحارس well-0 في الويب. فحص التثبيت والانزلاق بصورة مستقلة عن الاختراق.
3. ربط التعب والانتباه والذاكرة بالمواجهة والحركة. مراجعة الوجه والعتاد والتقاط الحركة والتصادم في الغابة، مع توثيق دليل لكل تعديل.
4. اختبار الوقوف والالتفاف والحواجز والدرج والركض والقتال من عدة زوايا ومسافات. مراجعة زمن الإطار والذاكرة على Windows ثم الهاتف. إيقاف التعميم عند ظهور تراجع.
5. توفير رابط مراجعة معزول. يبقى النشر العام وتعميم الجنود مشروطين بالاختبارات، وتبقى الحلقات خارج النطاق حتى موافقة المالك.

## متابعة دورية الغابة V96

- [x] التحقق من النسخة الاحتياطية والشغل المحلي، وإنشاء فرع مستقل.
- [x] تشخيص تلامس الجندي B والحركة على الميل، وتجربة المسار الفردي قبل باقي الجنود.
- [x] توصيل المظهر والإدراك والاتزان والاستجابة بالهياكل الثلاثة داخل مشهد Unity وفحص السقوط وإعادة الجولة.
- [x] تفعيل معالجة القدم والإصابة على نماذج الحراسة الستة في نسخة المتصفح الخاصة والتحقق من النشر. لا يُعد ذلك قبولاً من المالك.
- [x] التحقق الكامل من فرع GitHub ومحاكاة أربعة جنود وملفات الأصول المرخصة.
- [ ] تشغيل ملف Windows بعد إصلاح مرجع التظليل وفحص الكاميرا والمطر والجنود.
- [ ] اعتماد اللقطات من قرب وبُعد وفحص تغير التضاريس أثناء القتال وإعادة قياس الأداء على هاتفين حقيقيين.
- [ ] اعتماد المستخدم للجودة قبل أي نشر مستقر أو عمل آخر. تبقى جميع البنود المفتوحة في [التقرير](FOREST_PATROL_V96.md) ومتطلبات المالك نافذة.

## دورية الغابة V97 · فرع feature/forest-contact-v97

مرجع العمل هو المتطلبات العربية كاملة في PROJECT_REQUIREMENTS.md، وتظل البنود غير المختبرة مفتوحة. تحفظ التجارب داخل نسخة من الغابة الحالية. V96 محفوظ في GitHub عند d5ae874 ومرجع الرجوع الأصلي عند 000dd42. يُفحص كل نظام أولاً على جندي B، ثم في الدورية، وتُفصل نتائج Windows عن الرابط الخاص والنسخة الأساسية وعن أي نتائج من الهاتف.

- [x] 1–5 و16 و18 و26. مراجعة المرجع والنسخ الاحتياطية وبيئة العمل وتحديد الأدوار والميزانية ومنع التوسع خارج نظام الجنود.
- [ ] 6 و19 و20. دمج خامات من مكتبة الجهاز والتحقق من مصدرها وجودتها وتنوعها ووزنها. مراجعة الوجه والعين والحاجب والزي والحذاء والتجهيزات من زوايا قريبة.
- [ ] 7–11. زيادة الحركات البشرية من التسجيلات المرخصة. مطابقة انتقالات الركض والالتفاف مع دعم النعل والحوض والتوازن. قياس التلامس في الطور الحر والارتكاز والتوقف.
- [ ] 12–15. ردود فعل تراعي الجهة والوقفة والذاكرة، اختبار العوائق والنظر والاحتجاب والصوت، تفادي التداخل بين الجنود والسقوط على التضاريس واستعادة الجولة.
- [ ] 16 و17 و21–24. اختبار لعب فعلي متعدد الجنود ومستويات تفاصيل متدرجة، مقارنة الذاكرة والإطارات والتحميل ومنع التراجع في مسارات اللعبة الثلاثة. تصوير المشهد وسجل منفصل لكل جهاز.
- [ ] 23–26. توثيق المخرجات والأدلة والقيود والأصول، إصدار اختبار خاص بنفس العنوان بعد اجتياز الفحوص، ثم مراجعة المالك. لا دمج عام أو تطوير حلقات.

## تنفيذ النص الملصق في لعبة المتصفح

تظل صياغة المالك كاملة في PROJECT_REQUIREMENTS.md. ترتيب التنفيذ تحكمه خطوات القسم 24، وتظل بنود القبول في القسمين 22 و23 مفتوحة إلى أن تسندها نتائج فعلية.

| أقسام النص | ملفات المرحلة أو دليلها المطلوب |
|---|---|
| 1–5 | جرد أنظمة Three.js الفعلية، Unity ‏6000.7.1f1 وUnreal ‏5.8.2 المحليان، نسخة الرجوع وفرع التطوير، قياس الغابة الحالية. |
| 6–7 و11 و18–21 | تحقق استخدام الأجسام والخامات وبيانات CMU في وقت التشغيل وملفات الإسناد. قيّم التحسينات على الجندي الفعلي ومن مسافات مختلفة. أي أصل إضافي يحتاج اختبار توافق وترخيص وإسناد قبل الدمج. |
| 8–10 | تثبيت إيقاع الخطوة على المسافة المحسومة، واختبار انتقالات المشية والقفل ومنع الاختراق وتغير الارتفاع والاتجاه. افصل بين انتقال العظمة وحركة رؤوس النعل المحركة. |
| 12–16 | دمج ردود الفعل والإدراك والبيئة والفيزياء مع الحركة. الحالة الحالية لا تعني اكتمال الفيزياء أو تفاعل اليد مع كل عائق. تحقق على well-0 داخل الغابة قبل التعميم. |
| 17 و22–23 | مقارنة CPU وGPU والذاكرة والتحميل واللعب قرباً وبعداً وعند عدة جنود. تحقق فعلي من Windows وiOS وAndroid قبل اعتمادها. |
| 24–26 | اتبع ترتيب التنفيذ والنشر والنسخ الاحتياطية، ودوّن الأدلة والبنود المتبقية. يظل طلب الممرات محفوظاً ويؤجّل مع توسيع الخريطة إلى ما بعد قبول نظام الجنود. |

## تسلّم المبرمج الثاني · مرحلة المتصفح بعد a06d1ab

ملف المتطلبات هو المرجع لكل بند فرعي. لا تسقط الشروط عند الانتقال إلى المرحلة التالية. لا تُغلق مرحلة بالنجاح في التجميع وحده.

1. حفظ الحالة، مراجعة التراخيص وتطابق المادة المنشورة، وإعادة قياس e5b897f وa17716b على المسار نفسه. اختبار مستقل لانزلاق نقاط النعل لا يقتصر على موضع الكاحل، ومقارنة أمامية وجانبية على منحدر حقيقي. يشمل الأقسام 1–5 و18–21.
2. مظهر الحارس well-0 وطبقات القماش والوجه وتنوع الهوية وحركة العين والجفون. توصيل بيانات الالتقاط المشخّصة وربطها بالخطوات، وضعية الجذع، الاتزان، التوقف، الحركة الجانبية، الالتفاف والمنحدر. يغطي العمل الأقسام 6–11.
3. استكمال الاستجابة والتعافي والحواس والذاكرة والتمييز بين المشاهدة والسمع وقرار الحركة والتفاعل مع الأشخاص والتضاريس والحواجز. اختبار ثبات الجسم والمعدات واليدين والسقوط، وإثبات ترتيب السيطرة على العظام. يشمل الأقسام 12–16.
4. اختبار الحارس أمام الكاميرا داخل اللعبة ثم تجربة التعميم المعزولة وتنوع الأفراد مع مستويات جودة وتكلفة قابلة للقياس. تشمل الأقسام 17 و22–23. تبقى الاختبارات على العتاد الحقيقي مستقلة، ويظل النشر المستقر رهن القبول.
5. مقارنة الأداء والوظائف السابقة، وفرز نتائج الأجهزة والأصول والملاحظات المتبقية، وحفظ نقطة العمل والنسخة القابلة للتجربة وتقرير التسليم. تُراجع الخطوات الـ34 في القسم 24 وشروط 25–26 وأمر التناوب في كل مرحلة.
