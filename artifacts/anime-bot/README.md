<div dir="rtl">

# بوت الأنمي

بوت تيليجرام عربي يستخدم نفس بيانات الموقع (AniList): بحث بالعربي والإنجليزي، قوائم، جدول حلقات، مفضلة، تنبيه عند نزول حلقة جديدة، وروابط الحلقات على المنصات الرسمية.

## التشغيل

1. افتح [@BotFather](https://t.me/BotFather)، أرسل `/newbot` وانسخ التوكن.
2. ضع التوكن في متغير `BOT_TOKEN` (في Replit: ‏Secrets، وعلى جهازك: انسخ `.env.example` إلى `.env`). لا ترفع التوكن إلى GitHub.
3. شغّل:

</div>

```sh
pnpm install
pnpm --filter @workspace/anime-bot start
```

<div dir="rtl">

التنبيهات تحتاج البوت يعمل باستمرار، فاستخدم استضافة دائمة (في Replit: ‏Reserved VM وليس Autoscale) ونسخة واحدة فقط من البوت. واجعل `DATA_FILE` في مكان لا يُمسح عند إعادة النشر، لأن المفضلة محفوظة فيه.

## الإعدادات

| المتغير | الوظيفة |
| --- | --- |
| `BOT_TOKEN` | إجباري |
| `SITE_URL` | رابط الموقع. يفتح «ابدأ المشاهدة» صفحة الحلقات داخل تيليجرام |
| `TIMEZONE` | توقيت المواعيد، الافتراضي `Asia/Riyadh` |
| `DATA_FILE` | ملف المفضلة، الافتراضي `./data/users.json` |

- لربط الموقع بالبوت: اضبط `VITE_BOT_USERNAME` عند بناء الموقع (اسم البوت بدون @).
- للبحث من أي محادثة بكتابة `@اسم_البوت ون بيس`: فعّل `/setinline` من BotFather.
- لإضافة اسم عربي لأنمي: عدّل `lib/anilist/src/arabic-titles.ts`.

## الاختبارات

</div>

```sh
pnpm --filter @workspace/anime-bot test
```
