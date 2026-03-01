# نظام المحاسبة المتكامل

نظام محاسبي متكامل يدعم شجرة الحسابات IFRS وميزان المراجعة والقوائم المالية.

## 🚀 النشر على الإنترنت (Vercel + Turso)

### الخطوة 1: إنشاء حساب Turso (قاعدة بيانات مجانية)

1. اذهب إلى [turso.tech](https://turso.tech)
2. اضغط "Start Free"
3. سجل بحساب GitHub
4. أنشئ قاعدة بيانات جديدة:
   ```bash
   turso db create accounting
   ```
5. احصل على رابط القاعدة:
   ```bash
   turso db show accounting --url
   ```
6. احصل على التوكن:
   ```bash
   turso auth token
   ```

### الخطوة 2: النشر على Vercel

1. اذهب إلى [vercel.com](https://vercel.com)
2. سجل بحساب GitHub
3. اضغط "New Project"
4. ارفع مجلد المشروع
5. أضف متغيرات البيئة:
   - `DATABASE_URL`: رابط قاعدة Turso
   - `DATABASE_AUTH_TOKEN`: توكن Turso

### الخطوة 3: إعداد قاعدة البيانات

بعد النشر، افتح Terminal في Vercel وشغّل:
```bash
npx prisma db push
```

---

## 📦 النشر على Railway (أسهل)

1. اذهب إلى [railway.app](https://railway.app)
2. سجل بحساب GitHub
3. اضغط "New Project"
4. اختر "Deploy from GitHub repo"
5. اختر المشروع
6. أضف متغير البيئة:
   - `DATABASE_URL` = `file:./data.db`
7. اضغط "Deploy"

---

## 🖥️ التشغيل المحلي

```bash
# تثبيت المتطلبات
bun install

# إعداد قاعدة البيانات
bunx prisma generate
bunx prisma db push

# تشغيل التطبيق
bun run dev
```

افتح [http://localhost:3000](http://localhost:3000)

---

## ✨ المميزات

- 🏢 إدارة شركات متعددة
- 📊 شجرة حسابات IFRS
- ⚖️ ميزان المراجعة
- 📈 قائمة الدخل
- 💰 قائمة المركز المالي
- 💵 قائمة التدفقات النقدية
- 📥 تصدير Excel

---

## 🛠️ التقنيات

- Next.js 15
- Prisma + SQLite
- shadcn/ui
- TypeScript
