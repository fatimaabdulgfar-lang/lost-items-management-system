# Lost Items Management System | نظام إدارة المفقودات

نظام ويب لجامعة نجران للإبلاغ عن المفقودات وتسجيل المعثورات والبحث والمطابقة.
A campus system for Najran University to report lost items, register found items, search, and match.

**التقنيات:** HTML / CSS / JavaScript + Vite (الواجهة) + Convex (الـ backend وقاعدة البيانات) + GitHub Pages (الاستضافة)

---

## خطوات الرفع وإنشاء الرابط

### 1) أنشئ مستودع جديد
1. ادخل https://github.com/new
2. اكتب اسم المستودع، مثلاً `lost-items-system`.
3. اختر **Public**.
4. لا تفعّل Add README ولا .gitignore (موجودين في المشروع).
5. اضغط **Create repository**.

### 2) ارفع الملفات
**من الموقع:**
1. فك ضغط الملف `lost-items-github.zip`.
2. في صفحة المستودع الجديد اضغط **uploading an existing file**.
3. افتح المجلد المفكوك، حدد **كل** محتوياته (Ctrl + A) واسحبها للصفحة.
   - تأكد أن المجلد المخفي `.github` انرفع. إذا ما ظهر عندك، فعّل إظهار الملفات المخفية في جهازك.
4. انتظر ينتهي الرفع، ثم اضغط **Commit changes**.

**من الأوامر (اختياري):**
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

### 3) فعّل GitHub Pages (مرة وحدة فقط)
1. من المستودع: **Settings** ثم **Pages**.
2. تحت **Build and deployment** اختر Source: **GitHub Actions**.

### 4) انتظر النشر واحصل على الرابط
1. افتح تبويب **Actions**، بتشوف عملية اسمها **Deploy site**.
2. انتظر دقيقة أو دقيقتين لين تصير علامة ✅ خضراء.
3. الرابط يطلع في: **Settings ثم Pages**، أو داخل عملية النشر (deploy).
4. شكل الرابط: `https://<username>.github.io/<repo>/`
5. صفحة الدخول: `https://<username>.github.io/<repo>/login.html`

> لو الـ Action ما اشتغل تلقائياً بعد الخطوة 3: من تبويب **Actions** اختر **Deploy site** ثم **Run workflow**.

### 5) انشر الـ backend (Convex)
الموقع ما يشتغل (تسجيل الدخول والبيانات) بدون الـ backend:
```bash
npm install
npx convex deploy
```
وتأكد أن رابط Convex في الملف `lost-items-management-system/js/config.js` هو رابط الـ deployment حقك:
```js
var CONVEX_URL = "https://<your-deployment>.convex.cloud";
```

### تحديث الموقع بعدين
عدّل الملفات ثم ارفعها (أو `git push`) على فرع `main`، ويتحدث الموقع تلقائياً.

---

## التشغيل محلياً
```bash
npm install
npx convex dev     # الطرفية الأولى
npm run dev        # الطرفية الثانية
```
على ويندوز: شغّل `start.bat`. الموقع يفتح على `http://localhost:5173/login.html`

## إنشاء مدير (Admin)
بعد تسجيل الحساب:
```bash
npx convex run users:setRoleByEmail '{"email": "admin@example.com", "role": "admin"}'
```

## هيكل المشروع
```
.github/workflows/deploy.yml   # النشر التلقائي على GitHub Pages
convex/                        # الـ backend (schema, users, items, notifications, admin)
lost-items-management-system/  # كود الواجهة (html, css, js, img)
vite.config.js  package.json  start.bat
```

## ملاحظات أمنية
- لا ترفع `.env.local` (مستثنى في `.gitignore`).
- كلمات المرور مشفرة (PBKDF2 + salt)، وكل طلب للـ backend يتحقق من الجلسة والصلاحية.
