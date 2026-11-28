<div align="center">

# EventLoop Studio — ویژوالایزر Event Loop جاوااسکریپت

**ویژوالایزر تعاملی Event Loop و لایه‌های درونی جاوااسکریپت، سندباکس زنده AST، اشتراک‌گذاری کد و آرنای چالش‌های مصاحبه**

[![Release](https://img.shields.io/badge/Release-v1.0.2-EE684B?style=flat-square)](https://github.com/IRDkomeyl/eventloop-studio/releases/tag/v1.0.2)
[![License](https://img.shields.io/github/license/IRDkomeyl/eventloop-studio?style=flat-square&color=5C9CFF)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](client/tsconfig.json)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](client/package.json)
[![SQLite](https://img.shields.io/badge/Database-SQLite%20%2B%20Prisma-4169E1?style=flat-square&logo=sqlite&logoColor=white)](server/prisma/schema.prisma)
[![Tests](https://img.shields.io/badge/Tests-68%2F68%20Passing-5C9CFF?style=flat-square)](#تست‌ها-و-بیلد-نهایی)

[English](README.md) · **فارسی (Persian)**

[امکانات](#امکانات-کلیدی) · [۱۹ مبحث جاوااسکریپت](#۱-۱۹-مبحث-تعاملی-جاوااسکریپت-topictopicslug) · [مثال عملی Event Loop](#۴-یک-پازل-واقعی-event-loop-را-تست-کنید) · [معماری موتور AST](#۳-موتور-شبیه‌ساز-زنده-ast-و-سندباکس-sandbox-و-sslug) · [شروع سریع](#نحوه-اجرا-و-نصب)

</div>

---

<div dir="rtl">

**EventLoop Studio** یک پلتفرم فول‌استک و متن‌باز برای **آموزش و شبیه‌سازی بصری سازوکار درونی جاوااسکریپت** است که به شما نشان می‌دهد پشت صحنهٔ کدها دقیقاً چه اتفاقی می‌افتد — از **Call Stack**، **Web APIs**، **صف Microtask (`Promise.then`, `queueMicrotask`)** و **صف Macrotask (`setTimeout`)** گرفته تا **Closures**، **Hoisting**، **Execution Context**، **وراثت پروتوتایپی** و **Garbage Collection**.

این پروژه هم برای کسانی طراحی شده که می‌خواهند با مثال‌های ساده و بدون اصطلاحات پیچیده («به زبان خیلی ساده») پایهٔ جاوااسکریپت را عمیق بفهمند، و هم برای مهندسانی که برای مصاحبه‌های فنی جاوااسکریپت آماده می‌شوند. کل رابط کاربری، مفاهیم، توضیحات قدم‌به‌قدم موتور اجرا و پرسش‌وپاسخ‌ها به صورت کامل در دو زبان **انگلیسی (`LTR`)** و **فارسی (`RTL`)** کار می‌کنند.

---

## چرا EventLoop Studio؟

| قابلیت | ابزارهای ساده Event Loop | **EventLoop Studio** |
| :--- | :--- | :--- |
| **چرخه Event Loop (`Call Stack`, `Web APIs`, `Microtask`, `Macrotask`)** | دارد | **سندباکس قطعی مبتنی بر AST + نشانگر دایره‌ای دوحلقه `EventLoopGear`** |
| **پوشش مباحث جاوااسکریپت** | معمولاً فقط Event Loop | **۱۹ مبحث تعاملی** در ۴ مسیر آموزشی (`Async`، `Scope`، `Memory`، `Language`) |
| **امنیت اجرای کد کاربر** | محدود یا `eval` ناامن | **پایپ‌لاین ۴ مرحله‌ای Acorn + Astring** با محافظ حلقه بی‌نهایت ۵۰۰ تکراری |
| **نمایش `async/await` و `for await...of`** | اغلب پشتیبانی نمی‌شود | **تبدیل به Generator و نمایش تعلیق فریم روی `await` و ادامه در صف Microtask** |
| **تمرین مصاحبه فنی** | فقط تماشا | **آرنای چالش «اول حدس بزن»** (Drag & Drop / خط‌به‌خط + دکمه *«ببین چرا»*) |
| **ذخیره و فورک کدها** | ندارد یا لینک URL | **ذخیره‌سازی سبک با SQLite + Prisma (`/s/:slug`)** همراه با شمارنده بازدید و فورک |
| **پشتیبانی از زبان فارسی** | فقط انگلیسی | **دوزبانه کامل (`EN` / `فا`) با تایپوگرافی `Doran Pro`، `Vazirmatn` و کدهای `LTR`** |

---

## امکانات کلیدی

### ۱. ۱۹ مبحث تعاملی جاوااسکریپت (`/topic/:topicSlug`)

هر مبحث با بخش **«به زبان خیلی ساده» (`plainIntro`)** شروع می‌شود و سپس با نمودارهای همگام‌سازی‌شده با کد، خطاهای رایج و پرسش‌های مصاحبه در ۴ دسته (**۷ مقدماتی**، **۸ متوسط**، **۴ پیشرفته**) پیش می‌رود:

| مسیر آموزشی | # | مبحث | مسیر | سطح | چه چیزی را می‌بینید؟ |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **ناهمزمانی و Event Loop** | `01` | **Event Loop** | `/topic/event-loop` | متوسط | سندباکس زنده AST با `Call Stack`، `Web APIs`، `Microtask Queue`، `Macrotask Queue` و چرخش `EventLoopGear` |
| | `05` | **Promises** | `/topic/promises` | متوسط | ماشین حالت Promise (`pending` → `fulfilled` / `rejected`)، زنجیره `.then()` و بازیابی `.catch()` |
| | `18` | **Async / Await** | `/topic/async-await` | متوسط | سندباکس زنده AST برای توقف تابع روی `await` و بازگشت از طریق صف Microtask |
| | `19` | **Debounce و Throttle** | `/topic/debounce-throttle` | مقدماتی | خط زمانی مجازی برای مقایسهٔ ریست‌شدن تایمر در برابر بازه‌های ثابت زمانی |
| **اسکوپ و زمینه اجرا** | `02` | **Hoisting** | `/topic/hoisting` | مقدماتی | مقایسه همزمان کد شما با «نگاه واقعی موتور JS»، فاز Creation در برابر Execution و ناحیه TDZ |
| | `03` | **Execution Context** | `/topic/execution-context` | متوسط | پشته زمینه‌های اجرا (Global و Function)، بایندشدن `this` و زنجیره `[[Outer]]` |
| | `04` | **Closures (بستارها)** | `/topic/closures` | متوسط | نمایش همزمان `Call Stack` و رکوردهای `Closure(...)` ماندگار در Heap بعد از بسته‌شدن تابع بیرونی |
| | `06` | **کلیدواژه `this`** | `/topic/this-keyword` | متوسط | تحلیل Call-site بین بایندینگ ضمنی، صریح (`.call`/`.apply`/`.bind`)، `new` و Arrow Function |
| | `07` | **Scope Chain** | `/topic/scope-chain` | متوسط | ردیابی جستجوی متغیرها از Block Scope به Function Scope و Global Scope |
| **حافظه و پروتوتایپ** | `11` | **وراثت پروتوتایپی** | `/topic/prototypal-inheritance` | پیشرفته | پیمایش زنجیره `[[Prototype]]` / `__proto__`، `Object.create` و Property Shadowing |
| | `12` | **مقدار در برابر ارجاع** | `/topic/reference-value` | مقدماتی | مقایسه مقادیر Primitives در Stack و اشاره‌گرهای Heap، تغییر ناخواسته و `structuredClone` |
| | `13` | **حافظه Stack و Heap** | `/topic/heap-stack` | پیشرفته | چرخه عمر فریم‌های پشته، تخصیص آبجکت در Heap و خطای Stack Overflow |
| | `14` | **Garbage Collection** | `/topic/garbage-collection` | پیشرفته | الگوریتم Mark-and-Sweep و تشخیص آبجکت‌های دسترس‌ناپذیر برای پاک‌سازی حافظه |
| | `15` | **Generators و Iterators** | `/topic/generators` | پیشرفته | حالت‌های `suspendedStart` / `suspendedYield` / `closed` و تبادل دوزبانه با `.next(val)` |
| **زبان و پلتفرم** | `08` | **تبدیل نوع ضمنی** | `/topic/type-coercion` | مقدماتی | مقایسه گام‌به‌گام `==` و `===` (`ToPrimitive`، `ToNumber`) |
| | `09` | **Destructuring** | `/topic/destructuring` | مقدماتی | استخراج بصری فیلدها از آبجکت و آرایه، مقادیر پیش‌فرض و تغییر نام |
| | `10` | **Spread و Rest** | `/topic/spread-rest` | مقدماتی | گسترش آرایه/آبجکت و جمع‌آوری آرگومان‌ها با `...` و نکته کپی سطحی (Shallow Copy) |
| | `16` | **Event Delegation** | `/topic/event-delegation` | مقدماتی | فازهای Capture، Target و Bubble روی درخت DOM و اثر `stopPropagation()` |
| | `17` | **ماژول‌های ES** | `/topic/modules-imports` | متوسط | سه مرحله بارگذاری ماژول (Construction، Instantiation، Evaluation) و Live Bindings |

---

### ۲. راهنمای ۳ کارتی شروع سریع (`StarterJourneyDeck`)

در بالای صفحه اصلی (`/`)، یک دسته کارت سه‌تایی تعاملی با قابلیت ورق‌زدن و کشیدن قرار دارد تا تازه‌واردان قبل از ورود به ۱۹ مبحث، مسیر «۱. فضای اجرا → ۲. Event Loop → ۳. سندباکس و آرنا» را در چند ثانیه درک کنند.

---

### ۳. موتور شبیه‌ساز زنده AST و سندباکس (`/sandbox` و `/s/:slug`)

کدهای جاوااسکریپت کاربر بدون استفاده از `eval()` خام، از یک پایپ‌لاین ۴ مرحله‌ای ایزوله عبور می‌کنند:

</div>

```text
User Code
   │
   ▼
[1] parser.ts ────────► پارس AST با Acorn + بررسی امنیتی
   │                      • مسدودسازی eval، Function، فرارهای .constructor، with، import() و async function*
   ▼
[2] instrumenter.ts ──► تبدیل AST و تولید کد با astring
   │                      • تزریق __$el_trace(line) پیش از دستورات اجرایی
   │                      • ثبت فریم‌های همزمان (__$el_enterFrame / __$el_exitFrame)
   │                      • تبدیل async/await و for-await-of به ژنراتور (__$el_runAsync)
   │                      • محافظ ۵۰۰ تکراری حلقه بی‌نهایت (__$el_guard)
   ▼
[3] sandbox.ts ───────► محیط اجرای ایزوله strict-mode
   │                      • پوشاندن گلوبال‌های میزبان (window, document, globalThis, process, require, ...)
   │                      • شبیه‌ساز دقیق MockPromise، queueMicrotask و setTimeout / clearTimeout
   ▼
[4] SimulationStep[] ─► خروجی مرحله‌به‌مرحله برای VisualizerBoard، EventLoopGear و ConsolePanel
```

<div dir="rtl">

- **ویرایشگر CodeMirror 6:** هماهنگ با تم تاریک و روشن، به همراه مودال **AST Inspector** و پریست‌های آماده.
- **اشتراک‌گذاری و فورک (`/s/:slug`):** ذخیره اسنیپت‌ها در دیتابیس سبک **SQLite** از طریق Prisma و `nanoid` با آمار بازدید و فورک.

---

### ۴. یک پازل واقعی Event Loop را تست کنید

</div>

```javascript
console.log('1: Script Start');

setTimeout(() => {
  console.log('2: setTimeout (Macrotask)');
}, 0);

Promise.resolve()
  .then(() => {
    console.log('3: Promise.then 1 (Microtask)');
  })
  .then(() => {
    console.log('4: Promise.then 2 (Chained Microtask)');
  });

console.log('5: Script End');
```

<div dir="rtl">

**ترتیب دقیق اجرا:** ابتدا خروجی‌های همزمان (`1` و `5`) در **Call Stack** اجرا می‌شوند؛ با خالی شدن پشته، **Microtask Queue** به طور کامل تخلیه می‌شود (`3` و سپس `4` که در ادامه زنجیره شده)؛ و تنها پس از خالی‌شدن کامل میکروتسک‌ها، نوبت به **Macrotask Queue** (`2`) می‌رسد.

---

### ۵. آرنای چالش‌های مصاحبه (`/challenges`)

- دارای **۱۰ چالش کلاسیک** از پیش سیدشده (از `EASY` تا `MIND_BENDING`).
- **قفل پیش‌بینی اولیه:** تا ترتیب `console.log` را با **Drag & Drop**، دکمه‌های بالا/پایین یا **تایپ خط‌به‌خط** حدس نزنید و سمت سرور تایید نشود، پاسخ و دکمهٔ **«ببین چرا»** (انتقال مستقیم به سندباکس برای مشاهده گام‌به‌گام) باز نمی‌شود.

---

### ۶. هویت بصری، تایپوگرافی و امکانات دوزبانه

- **تم تاریک Nocturnal Charcoal (`#0E1015`) و تم روشن Alabaster Paper (`#F3F5F9`):** با رنگ‌های **Signal Coral**، **Royal Cobalt** و **Brushed Brass**، انیمیشن تغییر تم بالا به پایین (View Transitions) و اسکرول نرم **Lenis**.
- **تایپوگرافی سه‌لایه:** فونت نمایشی **Doran Pro** (`Doran` و `Doran FaNum` خودکار برای تیترهای راست‌به‌چپ)، فونت متنی **Vazirmatn** / **Inter** و فونت کد **JetBrains Mono** همیشه قفل‌شده روی `dir="ltr"`.
- **جستجوی سریع (`⌘K` / `Ctrl+K`):** جستجوی فوری بین همه ۱۹ مبحث از هر جای سایت.

---

## نحوه اجرا و نصب

### روش اول: نصب و اجرای تک‌کلیک در ویندوز (`setup-and-run.bat`)

روی ویندوز ۱۰/۱۱ کافی است فایل [`setup-and-run.bat`](setup-and-run.bat) را اجرا کنید (دبل‌کلیک). با استفاده از **SQLite توکار**، دیگر **هیچ نیازی به دانلود چندصد مگابایتی دیتابیس جداگانه نیست** و اسکریپت به صورت خودکار:
- در صورت نبودن، فایل `server/.env` را با مسیر `file:./dev.db` می‌سازد
- پکیج‌های `server` و `client` را در صورت نیاز نصب و آپدیت می‌کند، Prisma و دیتابیس SQLite و ۱۰ چالش آرنا را آماده و سید می‌کند
- سرور بک‌اند (`4000`) و فرانت‌اند (`5173`) را بالا می‌آورد و مرورگر را روی `http://localhost:5173` باز می‌کند (یا در صورت فعال بودن Docker، امکان انتخاب Docker را هم می‌دهد)

### روش دوم: Docker Compose

</div>

```bash
cp .env.example .env
docker compose up --build
```

<div dir="rtl">

> **نکته پروداکشن:** قبل از دیپلوی روی سرور واقعی، مقدار `CORS_ORIGIN` را در `.env` روی دامنهٔ اصلی تنظیم کنید. فایل SQLite در ولوم `sqlite_data` نگهداری می‌شود.

- **فرانت‌اند:** `http://localhost:5173`
- **بک‌اند API:** `http://localhost:4000/api/health`

### روش سوم: اجرای دستی لوکال (توسعه)

فقط نیازمند **Node.js 20+** است (بدون نیاز به نصب PostgreSQL). فایل `server/.env` را از روی [`.env.example`](.env.example) بسازید و دستورهای زیر را اجرا کنید:

</div>

```bash
# Backend
cd server
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev

# Frontend (در ترمینال جداگانه)
cd client
npm install
npm run dev -- --host
```

---

## تست‌ها و بیلد نهایی

```bash
# Server: 19/19 Vitest + Supertest tests & TypeScript build
cd server && npm test && npm run build

# Client: 49/49 Vitest tests (33 AST engine + 16 UI integration) & Vite build
cd client && npm test && npm run build
```

---

<div dir="rtl">

## لایسنس

این پروژه تحت لایسنس **Apache License 2.0** منتشر شده است — فایل‌های [LICENSE](LICENSE) و [NOTICE](NOTICE) را ببینید.

</div>
