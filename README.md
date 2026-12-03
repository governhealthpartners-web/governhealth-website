# GovernHealth Partners

موقع ثابت بالعربية والإنجليزية لـ GovernHealth Partners، يُنشر على GitHub Pages:

https://governhealthpartners-web.github.io/governhealth-website/

العربية هي اللغة الافتراضية واتجاهها من اليمين. الإنجليزية من اليسار، والاختيار يُحفظ في المتصفح.

## الصفحات

- `index.html` الرئيسية
- `services.html` الخدمات
- `courses.html` الدورات، من `data/courses.json`
- `work.html` الأعمال، من `data/work.json`
- `podcast.html` بودكاست نبض المستقبل، من `data/episodes.json`
- `about.html` من نحن، مع الملف التعريفي في `assets/governhealth-company-profile.pdf`
- `contact.html` نموذج طلب عبر FormSubmit، وبديل بالبريد

## المعاينة

```bash
python3 -m http.server 8080
```

ثم افتحوا http://localhost:8080/

## التوثيق

- `docs/DESIGN.md` فكرة الصفحة الرئيسية وخريطة الموقع
- `docs/CONTENT.md` النص العربي والإنجليزي
- `docs/HOW_TO_UPDATE.md` إضافة دورة أو حلقة أو عمل بلا أدوات بناء
- `docs/DEPLOY.md` خطوات GitHub Pages
- `MISSING_INFO.md` ما يحتاج تأكيداً قبل أن يُعامل كحقيقة

لا توجد خطوة بناء. لا تغيّروا الروابط النسبية إلى روابط تبدأ بـ `/`، لأن الموقع يعيش في مجلد فرعي.
