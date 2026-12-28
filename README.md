# offers-eg

منصة عروض وخصومات محلية في مصر. المرحلة الأولى: نجمع العروض المنشورة أصلًا، والمرحلة التانية: البراندات تتعاقد وتنزل عروض حصرية.

## إيه اللي شغال دلوقتي

- الصفحة الرئيسية: أحدث العروض، اللي قرب يخلص، وفئات للتصفح.
- صفحة العرض: التفاصيل، الشروط، تواريخ البداية والنهاية، ولينك المصدر مع سطر الكريدت.
- البحث: فلترة بالفئة، بحث نصي، وترتيب (الأحدث، قربت تخلص، أعلى خصم).
- المفضلة: حفظ عرض لعميل مسجل.
- شاشات الفريق: إدخال عرض مجمّع، استيراد دفعة، وطابور مراجعة فيه نشر ورفض مع سجل تدقيق.
- تسجيل ودخول بالايميل والباسورد.

## تشغيل المشروع على جهازك

1. نزّل Node.js نسخة 20 أو أحدث.
2. في مجلد المشروع:

```bash
npm install
cp .env.example .env.local
npm run dev
```

3. افتح http://localhost:3000

من غير مفاتيح Supabase، الموقع بيشتغل ببيانات تجريبية للمعاينة، وفوق الصفحة شريط بيقول كده. الشاشات اللي بتكتب في قاعدة البيانات (الإدخال، الاستيراد، المراجعة، المفضلة، الدخول) بترفض العمل لحد ما المفاتيح تتظبط.

## ربط قاعدة البيانات

1. اعمل مشروع مجاني على supabase.com، واختار منطقة Frankfurt.
2. من Settings ← API Keys خد Project URL و Publishable key (بيبدأ بـ sb_publishable_)، وحطهم في `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

المفتاح القديم (anon JWT) لسه شغال لو المشروع فيه، والكود بيقراه لو مفيش publishable key. المفتاح القديم بيتشال من سوبابيز في أوائل ٢٠٢٧، فالجديد هو الافتراضي.

3. طبّق `supabase/migrations/0001_init.sql` (إما من SQL Editor، أو عبر Management API لو حابب تخلصها بأمر واحد). الملف بينشئ الجداول والصلاحيات وبيانات محافظة الشرقية والزقازيق والفئات.
4. بعد ما تعمل حسابك، خلّي دورك `admin` مرة واحدة من SQL Editor:

```sql
update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
```

## النشر على Cloudflare

الكود على GitHub، والنشر على Cloudflare Workers بخطة مجانية بتسمح بالاستخدام التجاري (١٠٠ ألف طلب في اليوم).

Cloudflare بقت بتدعم Next.js عن طريق OpenNext، مش عن طريق Pages. المشروع مجهّز لده: `open-next.config.ts` و`wrangler.jsonc` موجودين، والأوامر:

```
npm run cf:build     # يبني Next ثم يحوّله لحزمة Worker
npm run cf:preview   # تشغيل محلي على نفس بيئة Workers
npm run cf:deploy    # النشر، والموقع بيطلع على offers-eg.<account>.workers.dev
```

الخطوات من لوحة Cloudflare: Workers & Pages ← Create ← Workers ← Connect to Git، اختار الريبو، وحط:

- Build command: `npm run cf:build`
- Deploy command: `npm run cf:deploy`
- المتغيرات: `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

إصدار Node المطلوب 20 أو أحدث، و`compatibility_date` مضبوط على 2025-03-01 مع `nodejs_compat`.

## ملاحظات

- الصور: العروض بتحتاج مسار صورة في bucket اسمه `offer-images` في Supabase Storage.
- التنسيق: الأسعار بالجنيه بأرقام عربية (١٨٩ ج.م)، والتواريخ عربية (٢٧ ديسمبر ٢٠٢٦)، والـ ISO بيتخزن في القاعدة بس.
- الجداول والصلاحيات موصوفة في التقرير: ٢٢ جدول، RLS على كل جدول، وسجل تدقيق لكل تغيير إداري.
