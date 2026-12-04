# كيف تحدّثون الدورات والحلقات والأعمال

لا تحتاجون إلى مبرمج لإضافة عنصر. التعديل هو نسخ قالب ولصقه داخل ملف واحد، ثم حفظ الملف.

الموقع يقرأ ثلاثة ملفات:

| ماذا تريدون أن تضيفوا | الملف |
| --- | --- |
| دورة أو ورشة | `data/courses.json` |
| حلقة من «نبض المستقبل» | `data/episodes.json` |
| نشاط في صفحة أعمالنا | `data/work.json` |

أول عنصر في الملف يظهر أولاً في الصفحة، وفي الصفحة الرئيسية. ضعوا الأحدث في الأعلى.

بعد الحفظ، انتظروا دقيقة ثم حدّثوا الصفحة في المتصفح. إن لم يظهر التغيير، تأكدوا أن الأقواس والفواصل سليمة. فاصلة ناقصة تخفي كل البطاقات.

## أضيفوا دورة

1. افتحوا `data/courses.json`.
2. انسخوا القالب أدناه.
3. الصقوه بعد `[` مباشرة، أي قبل أول دورة موجودة.
4. ضعوا فاصلة بعد `}` الخاصة بالقالب، لأن بعده عنصراً آخر.
5. غيّروا النصوص. اتركوا `"example": false` عندما تكون الدورة حقيقية وبموعد معلن.

```json
{
  "id": "course-short-name",
  "example": false,
  "title": { "ar": "اسم الدورة بالعربية", "en": "Course name in English" },
  "summary": { "ar": "سطران عما تغطيه الدورة.", "en": "Two lines on what the course covers." },
  "audience": { "ar": "لمن هذه الدورة", "en": "Who it is for" },
  "topics": {
    "ar": ["الموضوع الأول", "الموضوع الثاني"],
    "en": ["First topic", "Second topic"]
  },
  "date": { "ar": "12 مايو 2027", "en": "12 May 2027" },
  "place": { "ar": "دبي", "en": "Dubai" },
  "registration_url": "https://docs.google.com/forms/d/e/1FAIpQLSc6wz5qsPcbROKQ4hYcHjliRAFYQXdZxeuDvpbtY_o7bwwkTg/viewform"
}
```

- `id` كلمة إنجليزية قصيرة بلا مسافات، مثل `ecg-may-2027`. لا تكرروا معرفاً موجوداً.
- إذا لم يُحدد التاريخ أو المكان بعد، اكتبوا في الخانتين: `[يحتاج تأكيد / NEEDS INFO]` واجعلوا `"example": true`. الشارة «مثال» تبقى، وزر «سجّل» يبقى ظاهراً.
- `registration_url` اختياري. إن تركتموه فارغاً `""`، أو حذفتم السطر، يفتح الزر نموذج التسجيل العام: [Programs Registration Form](https://docs.google.com/forms/d/e/1FAIpQLSc6wz5qsPcbROKQ4hYcHjliRAFYQXdZxeuDvpbtY_o7bwwkTg/viewform).
- إذا كانت لدورة رابطها الخاص، ضعوا ذلك الرابط كاملاً ابتداءً من `https://`. الزر يفتح الرابط في نافذة جديدة.
- طلب العرض والاستشارة يبقى في نموذج التواصل، وليس في نموذج التسجيل.

البطاقات التجريبية الحالية مبنية على أسماء من الملف التعريفي. لا تحذفوها إلا إذا قررتم ذلك. يمكنكم تركها أو استبدالها.

## أضيفوا حلقة

التعديل عنصر واحد داخل `data/episodes.json`. الصقوا هذا القالب في أعلى القائمة، بعد `[`:

```json
{
  "id": "episode-03",
  "example": false,
  "title": { "ar": "عنوان الحلقة", "en": "Episode title" },
  "guest": { "ar": "اسم الضيف", "en": "Guest name" },
  "description": { "ar": "وصف الحلقة في سطرين أو ثلاثة.", "en": "The episode description, in two or three lines." },
  "image": "assets/placeholders/episode.svg",
  "imageAlt": { "ar": "وصف الصورة بالعربية", "en": "Description of the image in English" },
  "watchUrl": "https://www.youtube.com/watch?v=PUT_THE_REAL_ID",
  "watchLabel": { "ar": "[يحتاج تأكيد / NEEDS INFO]", "en": "[يحتاج تأكيد / NEEDS INFO]" }
}
```

- ضعوا رابط المشاهدة في `watchUrl`. يجب أن يبدأ بـ `https://`.
- اجعلوا `"example": false` حتى يظهر زر «شاهد الحلقة». إذا بقيت `example` على `true`، يبقى الزر مخفياً ويظهر مكانه «يحتاج تأكيد».
- للصورة: ضعوا ملف الصورة داخل `assets/` واكتبوا مساره في `image`، مثل `assets/episode-03.jpg`. اكتبوا وصفاً قصيراً للصورة في `imageAlt`، لأن قارئات الشاشة تقرأه.

## أضيفوا عملاً في المعرض

افتحوا `data/work.json` والصقوا قالباً في الأعلى:

```json
{
  "id": "workshop-name",
  "example": false,
  "title": { "ar": "اسم النشاط", "en": "Activity name" },
  "role": { "ar": "ماذا فعلت GovernHealth في هذا النشاط.", "en": "What GovernHealth did in this activity." },
  "note": { "ar": "", "en": "" },
  "image": "assets/placeholders/work-training.svg",
  "imageAlt": { "ar": "وصف الصورة", "en": "Image description" }
}
```

- `role` هو سطر دور GovernHealth. لا تتركوه فارغاً.
- عندما تصل الصورة الحقيقية، ضعوا الملف في `assets/` وغيّروا `image`.
- اتركوا `"example": true` ما دامت الصورة توضيحية، حتى تبقى شارة «مثال» ظاهرة. عندما تضعون صورة النشاط الحقيقي، غيّروها إلى `false`.

## احذفوا عنصراً

احذفوا البلوك من `{` إلى `}`، وانتبهوا للفاصلة: لا تتركوا فاصلة زائدة بعد آخر عنصر قبل `]`.

## غيّروا لغة الصفحة

الزائر يضغط «ع» أو «EN» في أعلى الصفحة. الاختيار يُحفظ في جهازه. هذا لا يحتاج تعديلاً في الملفات.

---

# How to update courses, episodes, and work

You do not need a developer. Copy a template into one file and save it.

| To add | File |
| --- | --- |
| A course or workshop | `data/courses.json` |
| A Future Pulse episode | `data/episodes.json` |
| An activity on Our Work | `data/work.json` |

The first item in the file is shown first, including on the home page. Put the newest item at the top.

After saving, wait a minute and refresh. A missing comma hides every card.

## Add a course

1. Open `data/courses.json`.
2. Copy the template from the Arabic section above.
3. Paste it immediately after `[`, before the current first course.
4. Keep a comma after the template’s closing `}`.
5. Replace the text. Set `"example": false` only when the course is real and the date is announced.

- `id` is a short English slug with no spaces, and it must be unique.
- If the date or place is unknown, write `[يحتاج تأكيد / NEEDS INFO]` in both fields and keep `"example": true`. The example badge stays, and the Register button stays visible.
- `registration_url` is optional. Leave it as `""`, or omit it, and Register opens the shared form: [Programs Registration Form](https://docs.google.com/forms/d/e/1FAIpQLSc6wz5qsPcbROKQ4hYcHjliRAFYQXdZxeuDvpbtY_o7bwwkTg/viewform).
- If one course has its own link, paste the full `https://` address. The button opens that link in a new tab.
- Proposal and consultancy requests stay on the contact form, not on the registration form.

## Add an episode

Paste one new object at the top of `data/episodes.json`, using the template above.

- Put the watch link in `watchUrl`. It must start with `https://`.
- Set `"example": false` or the Watch button stays hidden.
- Put the image file in `assets/` and set `image` to that path. Fill `imageAlt` in both languages.

## Add a work item

Paste one object at the top of `data/work.json`.

- `role` is GovernHealth’s role. Do not leave it empty.
- Keep `"example": true` while the image is still a placeholder. Set it to `false` when the real photo is in place.

## Remove an item

Delete the object from `{` to `}`. Do not leave a trailing comma before `]`.
