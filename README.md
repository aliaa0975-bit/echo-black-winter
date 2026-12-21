# صدى ECHO | تجربة V39 على خرائط اللعبة الأصلية

[العب صدى مباشرة](https://echo-iraq.cappedyew32.chatgpt.site/) · [تنزيل فرع التجربة](https://github.com/aliaa0975-bit/echo-black-winter/archive/refs/heads/feature/systems-field.zip)

اختار «ابدأ من الغابة» أو «الحي القديم» أو «المرفأ مباشرة». تبدأ وحدك بالمسدس، وتلتقط الكلاشنكوف القديم بعد سقوطه. استعمل «خيارات اللعب» لتغيير الصعوبة وتجربة التدريب أو الحرب المستمرة. افتح زر التوقف أثناء اللعب للوصول إلى أدوات الميدان والطقس وأوامر الفرقة والحفظ. استدعاء الفرقة اختياري.

- تحفظ اللعبة على الجهاز وفي المتصفح نفسه. يحفظ زر «حفظ يدوي» نسخة إضافية تبقى عند بدء جولة جديدة. لنقلها بين الأجهزة اختار «خيارات اللعب» ثم «ملفات الحفظ» ونزّل النسخة أو استوردها. للحرب المستمرة خانات مستقلة، والتدريب يترك تقدمك كما هو.
- على الكمبيوتر استخدم **P** أو **Esc** للتوقف، **V** للأوامر، **M** للخريطة، **J** للدفتر، **B** للمعدات، **H** للضماد، **T** للاتجاه، **O** للتصوير. يمكن تبديل المفاتيح من الإعدادات.
- صارت التجربة داخل اللعبة الأصلية على فرع `feature/systems-field`. يستخدم `dist/field/range.js` نفس المشهد والمهمات والتحكم. المسار القديم `field.html` يرجع للصفحة الرئيسية. وثيقة التصميم في `design/gdd-ar.txt`، وتسلسل الحلقة المقترح في `design/episode-one-direction-ar.md`. يبقى إنتاج الحلقات لمرحلة لاحقة.
- اختبر محلياً عبر `python3 tools/serve.py` وافتح <http://127.0.0.1:8080/>. شغّل `node tests/range-systems.cjs` لاختبار الربط و`node tools/check.cjs` للفحوص الكاملة. يحتاج اختبار الرسم والصوت الفعلي إلى متصفح يدعم WebGL وWeb Audio. تفاصيل التحقق في [ملاحظات V39](design/v39-checks.md).

## أرشيف نقطة الاستلام EP01-WIP

تصف الملاحظات التالية نسخة المستودع الرئيسية وقت الاستلام. أوامرها تخص ذلك الإصدار.

[Download ZIP](https://github.com/aliaa0975-bit/echo-black-winter/archive/refs/heads/main.zip) · [V37](https://github.com/aliaa0975-bit/echo-black-winter/tree/v37) · [Contributing](CONTRIBUTING.md)

```sh
git clone https://github.com/aliaa0975-bit/echo-black-winter.git
cd echo-black-winter
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```


هذه نقطة حفظ للتطوير. فيها مصدر اللعبة الأصلي والأصوات والمجسمات ووثيقة التصميم ونصوص وأكواد الحلقة الأولى الجارية. المحرك Three.js مع JavaScript عادي. لا تحتاج مفتاح خدمة أو كلمة سر أو حساب المالك لتشغيل الملفات محلياً.

## تشغيل النسخة الحالية

1. افتح مجلد المشروع الذي يحتوي على dist وافتحه في VS Code أو أي محرر.
2. شغّل `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` من الجذر. على ويندوز استخدم `py -3` بدل `python3`.
3. افتح http://127.0.0.1:8080/ ثم اضغط زر اللعب لبدء الصوت. لا تفتح ملف HTML بنقرة مزدوجة.
4. لاختبارات المنطق استخدم Node.js 22 والأمر `node tests/episode.cjs`. تحقق من جدول الصوت بالأمر `node tools/catalog.cjs --check`.

## نقطة الاستلام

- النسخة المنشورة وقت الحفظ V37 ورقمها v37. نقطة التطوير EP01-WIP. تشغيل الصفحة الرئيسية في هذه النقطة يفتح التدريب الأصلي فقط. لا تستبدل صفحة الإصدار المنشور قبل إكمال واجهة الحملة والتحقق منها.
- موجود في dist/episode منطق ساعة الصفر وبناء بورت هافن والمشهد الافتتاحي والتحكم بالفرقة والأهداف والسيطرة ومؤثرات الطقس ومكتبة الحوار الإنكليزية والترجمة. ملفات التصميم في design. ملف HANDOFF.md يخص التدريب V37.
- المتبقي في هذه النقطة توصيل صفحة الحملة وإضافة وحدات havenCapture وhavenDrill وhavenInterface، إنهاء الدبلجة العربية الاختيارية، واختبار مسار اللعب والصوت واللمس. ملف campaign.js هو نقطة ربط هذه الوحدات. الترتيب الكامل المقترح أدناه.
- قواعد الحلقة تفرض ثماني مراحل. كل مرحلة تحتاج 900 ثانية لعب قتالي نشط مع إكمال أهدافها. الحوارات والألغاز لا تمنح وقتاً. لم يُعتمد إكمال بشري مدته ساعتان. الحلقات الثانية إلى الخامسة عشرة موثقة للتطوير لاحقاً.
- حافظ على صوت الرشاش المحفوظ في dist/audio/ak37.wav. يمكن استرجاع التدريب الأصلي من dist/Echo-V37.zip.

## ترتيب سكربتات الحملة

احتفظ بمعرّفات التحكم في الصفحة الحالية، وانسخها إلى training.html قبل تغيير index.html. فعّل الحملة في الصفحة الجديدة بصفة data-haven على عنصر html. حمّل السكربتات العادية بهذا الترتيب. ملف dub اختياري.

```text
three.js  rig.js
episode/atlas.js  episode/sound.js  episode/season.js  episode/captions.js  episode/dub.js
episode/rules.js  episode/briefing.js  episode/director.js
game.js
episode/harbor.js  episode/architecture.js  episode/land.js  episode/stage.js
episode/fx.js  episode/patrol.js  episode/radio.js  episode/squad.js  episode/story.js
episode/settings.js  episode/receiver.js  episode/effects.js  episode/convoy.js
episode/features.js  episode/period.js  episode/capture.js  episode/film.js
episode/training.js  episode/ui.js  episode/campaign.js
```

## Git والنشر

لإنشاء فرع جديد استعمل `git switch -c feature/episode-one`.


هذا مشروع ChatGPT Sites أصلي. رفع تعديلات إلى GitHub لا يحدّث الموقع تلقائياً. يعيد مالك الموقع أو محرّر معتمد دمج التغييرات في المشروع الأصلي ويراجع المعاينة وينشرها هناك. لا تشارك كلمة السر أو أي رمز وصول.

