# المساهمة في صدى | Contributing

يفتح هذا المستودع باب التطوير العام. يحتفظ صاحب المشروع بقرار قبول التغييرات ونشرها على الموقع.

1. اضغط **Fork** بأعلى صفحة المشروع من حسابك على GitHub.
2. نزّل نسختك، واحفظ رابط المصدر باسم upstream، وأنشئ فرعاً قصيراً لكل تعديل.
3. شغّل اللعبة من مجلد dist عبر HTTP. اختبر الماوس ولوحة المفاتيح واللمس عند تغيير التحكم. عند تغيير توقيت الصوت أعد إنشاء فهرس التسجيلات ثم شغّل الاختبارات.
4. ارفع الفرع إلى نسختك، وافتح **Compare & pull request** باتجاه الفرع main من مستودع اللعبة. اشرح للمراجِع الفرق وطريقة اختباره. انتظر قرار المالك.

```sh
git clone https://github.com/YOUR-USERNAME/echo-black-winter.git
cd echo-black-winter
git remote add upstream https://github.com/aliaa0975-bit/echo-black-winter.git
git switch -c feature/my-change
# Edit code. After changing audio definitions, run node tools/catalog.cjs
node tools/check.cjs
git add dist tests
git commit -m "Describe the change"
git push -u origin feature/my-change
```

لا تضف ملفات اعتماد أو بيانات حسابات أو تسجيلات مستخدمين. احتفظ بملفات النسب والتراخيص. الإتاحة على GitHub لا تمنح رخصة عامة لإعادة توزيع أصول الطرف الثالث.

## English

Fork this repository, work on a feature branch, test with `node tools/check.cjs`, then open a pull request targeting the upstream `main` branch. Describe what you changed, how to test it and any remaining limitations. Only the maintainer decides which patches reach the main branch and the live game. The existing Sites deployment has a separate release process.

Keep credentials, private project metadata and player saves out of commits. Preserve all third-party credits and obtain permission for any replacement assets. Source visibility does not grant a blanket license to the art, audio or underlying code.

