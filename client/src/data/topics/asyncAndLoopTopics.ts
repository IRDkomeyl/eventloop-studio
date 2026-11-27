import type { JsTopicDefinition } from './types';

export const ASYNC_AND_LOOP_TOPICS: JsTopicDefinition[] = [
  {
    id: 'event-loop',
    number: '01',
    slug: 'event-loop',
    title: { en: 'Event Loop', fa: 'چرخه رویداد (Event Loop)' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Imagine a solo café barista (Call Stack) serving one order at a time. Instead of staring idly at a toaster, they hand the timer to a helper (Web APIs) and serve the next customer. Whenever the barista is free, VIP tickets (Microtasks) always clear before regular timer tickets (Macrotasks).',
      fa: 'تصور کن توی یه کافه شلوغ فقط یک باریستا داریم (`Call Stack`)! باریستا برای تست کردن نون بیکار جلوی توستر وای‌نمیسه؛ تایمر رو میده دست دستیار (`Web APIs`) و سفارش بعدی رو راه میندازه. هر وقت دست باریستا خالی بشه، اول سفارش‌های VIP (`Microtask`) رو میده و بعد میره سراغ تایمرهای عادی (`Macrotask`).',
    },
    summary: {
      en: 'Watch the Call Stack, Web APIs, Microtask Queue, and Callback Queue process setTimeout, Promises, and async/await step by step.',
      fa: 'قدم‌به‌قدم ببین چطور میز کار (`Call Stack`)، دستیار مرورگر (`Web APIs`)، صف فوری (`Microtask`) و صف عادی (`Macrotask`) با هم کار می‌کنن.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop',
    supportsSandbox: true,
    presets: [
      {
        id: 'el-sync-micro-macro',
        label: { en: 'Sync vs Promise vs setTimeout', fa: 'کد عادی در برابر Promise و setTimeout' },
        badge: 'classic',
        description: {
          en: 'The canonical Event Loop order: synchronous stack first, Microtasks second, Macrotasks last.',
          fa: 'ترتیب طلایی Event Loop: اول کدهای همگام، بعد صف فوری میکروتسک‌ها و آخر از همه تایمرها.',
        },
        code: `console.log('1: Script Start');

setTimeout(() => {
  console.log('2: setTimeout (Macrotask)');
}, 0);

Promise.resolve()
  .then(() => {
    console.log('3: Promise.then 1');
  })
  .then(() => {
    console.log('4: Promise.then 2');
  });

console.log('5: Script End');`,
      },
      {
        id: 'el-nested-timers',
        label: { en: 'Timer Delays & Nested Microtasks', fa: 'تایمرهای تودرتو و تخلیه میکروتسک' },
        badge: 'timers',
        description: {
          en: 'See how Microtasks spawned inside a timer always drain before the next Macrotask runs.',
          fa: 'ببینید میکروتسک‌های ساخته‌شده درون یک تایمر همیشه پیش از تایمر بعدی اجرا می‌شوند.',
        },
        code: `console.log('Boot');

setTimeout(() => {
  console.log('Timer A (0ms)');
  Promise.resolve().then(() => {
    console.log('Microtask inside Timer A');
  });
}, 0);

setTimeout(() => {
  console.log('Timer B (20ms)');
}, 20);

Promise.resolve().then(() => console.log('Initial Microtask'));

console.log('Ready');`,
      },
      {
        id: 'el-async-interleave',
        label: { en: 'Async/Await + Promise Race', fa: 'تداخل async/await و Promise' },
        badge: 'async',
        description: {
          en: 'Trace how await pauses an async function and resumes inside the Microtask Queue.',
          fa: 'مسیر تعلیق تابع async در await و ادامه اجرای آن در صف میکروتسک‌ها را دنبال کنید.',
        },
        code: `async function task() {
  console.log('task start');
  await Promise.resolve();
  console.log('task resumed');
}

console.log('script start');
setTimeout(() => console.log('setTimeout'), 0);
task();
Promise.resolve().then(() => console.log('promise.then'));
console.log('script end');`,
      },
    ],
    theory: {
      whatIs: {
        en: 'JavaScript executes code on a single main thread using a LIFO Call Stack. Asynchronous capabilities like timers, network requests, and DOM events are delegated to host Web APIs, while the Event Loop coordinates moving finished callbacks from the Microtask and Macrotask queues back onto the Call Stack whenever the stack becomes empty.',
        fa: 'جاوااسکریپت در لحظه فقط یه کار رو روی میز کارش (`Call Stack`) انجام میده. کارهای زمان‌بر مثل تایمرها یا دانلود از شبکه رو می‌سپره به دستیار مرورگر (`Web APIs`). کارِ Event Loop اینه که هر وقت میز کار خالی شد، اول همه کارهای صف فوری (`Microtask`) و بعد یه دونه از صف عادی (`Macrotask`) رو بذاره برای اجرا.',
      },
      howItWorks: [
        {
          en: 'All synchronous top-level statements and nested function calls execute immediately on the Call Stack.',
          fa: 'همه دستورهای عادی (همگام) و تابع‌های تودرتو همون لحظه روی `Call Stack` اجرا میشن و میرن پایین.',
        },
        {
          en: 'Calls like setTimeout(cb, ms) register timers inside Web APIs; once the delay expires, cb enters the Macrotask Queue.',
          fa: 'وقتی `setTimeout(cb, ms)` رو صدا می‌زنی، تایمرش توی `Web APIs` شمارش میشه و وقتی تموم شد، کالبکش میره توی صف عادی `Macrotask Queue`.',
        },
        {
          en: 'Promise reactions (.then, .catch, .finally), await resumptions, and queueMicrotask enter the priority Microtask Queue.',
          fa: 'ادامه‌های Promise (مثل `.then` و `.catch`)، ادامه `await` و `queueMicrotask` میرن توی صف VIP یعنی `Microtask Queue`.',
        },
        {
          en: 'When Call Stack empties, the Event Loop drains EVERY microtask (even newly queued ones) before popping ONE macrotask.',
          fa: 'هر وقت `Call Stack` خالی بشه، Event Loop اول کل صف `Microtask` رو (حتی جدیدهایی که وسطش اضافه میشن) خالی می‌کنه، بعد فقط یه دونه `Macrotask` برمی‌داره.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Expecting setTimeout(fn, 0) to run immediately', fa: 'فکر کردن به اینکه setTimeout(fn, 0) همون لحظه اجرا میشه' },
          problem: {
            en: 'A 0ms delay does not execute inline—it still queues in Macrotask Queue behind all sync code and all microtasks.',
            fa: 'تایمر `0ms` یعنی حداقل صفر میلی‌ثانیه صبر کن، نه اینکه وسط کد بپره! باز هم باید منتظر تموم شدن کل کد همگام و تمام میکروتسک‌ها بمونه.',
          },
          fix: {
            en: 'Use queueMicrotask() or Promise.resolve().then() when work must run right after the current stack frame before timers/paint.',
            fa: 'اگه می‌خوای یه کاری دقیقاً بعد از کد فعلی و قبل از تایمرها و رندر صفحه انجام شه، از `queueMicrotask()` یا `Promise.then()` استفاده کن.',
          },
        },
        {
          title: { en: 'Microtask starvation freezing the UI', fa: 'قفل کردن صفحه با حلقه بی‌پایان Microtask' },
          problem: {
            en: 'Recursively scheduling Promise.then() or queueMicrotask() prevents the Event Loop from ever reaching macrotasks or frame rendering.',
            fa: 'اگه یه `Promise.then()` مدام خودش رو دوباره توی صف میکروتسک بذاره، مرورگر هیچ‌وقت نمی‌رسه صفحه رو رندر کنه یا تایمرها رو اجرا کنه!',
          },
          fix: {
            en: 'Yield large chunked workloads with setTimeout(..., 0) or requestAnimationFrame so the browser can breathe between chunks.',
            fa: 'کارهای سنگین رو تیکه‌تیکه کن و بینشون با `setTimeout` یا `requestAnimationFrame` به مرورگر فرصت نفس کشیدن بده.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'Why does Promise.resolve().then(...) always log before setTimeout(..., 0)?',
            fa: 'چرا `Promise.resolve().then(...)` همیشه زودتر از `setTimeout(..., 0)` چاپ میشه؟',
          },
          answer: {
            en: 'Promise callbacks live in the Microtask Queue, which has strict priority over the Macrotask Queue at every Event Loop turn.',
            fa: 'چون کالبک‌های Promise میرن توی صف VIP (`Microtask`) که توی هر تیک Event Loop اولویت مطلق داره و قبل از صف عادی (`Macrotask`) خالی میشه.',
          },
        },
        {
          question: {
            en: 'What happens if a Macrotask schedules a new Promise.then()?',
            fa: 'اگه وسط اجرای یه Macrotask یه `Promise.then()` جدید بسازیم چی میشه؟',
          },
          answer: {
            en: 'Right after that single Macrotask finishes, the Event Loop performs a microtask checkpoint and runs the new Promise callback before picking the next Macrotask.',
            fa: 'بلافاصله بعد از اینکه همون یه دونه Macrotask تموم شد، Event Loop دوباره چک می‌کنه ببینه توی `Microtask Queue` چیزی اومده یا نه، و اول همون رو اجرا می‌کنه!',
          },
        },
      ],
      relatedSlugs: ['promises', 'async-await', 'execution-context', 'heap-stack'],
    },
  },
  {
    id: 'promises',
    number: '05',
    slug: 'promises',
    title: { en: 'Promises', fa: 'وعده‌ها (Promises)' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'A Promise works like a restaurant buzzer: when you order food, you get a pager saying "still cooking (pending)". Later it buzzes with either your meal (fulfilled) or an error (rejected), and whatever reaction you attached runs cleanly afterward.',
      fa: 'یک `Promise` دقیقاً مثل پیجر رستورانه! وقتی سفارش میدی همون ثانیه غذا آماده نیست، ولی یه پیجر می‌گیری یعنی «داره آماده میشه (`pending`)». آخرش یا غذات میاد (`fulfilled`) یا می‌گن تموم شده (`rejected`) و برنامه‌ت می‌فهمه بعدش چیکار کنه.',
    },
    summary: {
      en: 'Step through pending, fulfilled, and rejected Promise states, synchronous executors, chaining, and Microtask Queue scheduling.',
      fa: 'ببین چطور یه Promise از وضعیت `pending` به `fulfilled` یا `rejected` میره، تابع داخلیش کی اجرا میشه و زنجیره `.then()` چطور صف‌بندی میشه.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise',
    supportsSandbox: false,
    presets: [
      {
        id: 'promise-basic',
        label: { en: 'Resolve & Synchronous Executor', fa: 'اجرای فوری Executor و Resolve' },
        badge: 'basic',
        description: {
          en: 'See why the executor runs immediately while .then() waits in the Microtask Queue.',
          fa: 'ببین چرا کد داخل `new Promise(...)` همون لحظه اجرا میشه اما `.then()` میره توی صف انتظار.',
        },
        code: `const p = new Promise((resolve) => {
  console.log("executor");
  resolve("done");
});

p.then((val) => console.log(val));

console.log("after");`,
        steps: [
          {
            activeLine: 1,
            consoleLogs: [],
            explanation: {
              en: '`new Promise(executor)` allocates Promise `p` in `pending` state and invokes `executor` synchronously.',
              fa: 'اینجا `new Promise(executor)` اول وعده `p` رو در حالت `pending` می‌سازه و همون لحظه `executor` رو همگام اجرا می‌کنه.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [{ id: 'p', name: 'p', state: 'pending', value: '—', active: true }],
                microtasks: [],
              },
            },
          },
          {
            activeLine: 2,
            consoleLogs: ['executor'],
            explanation: {
              en: 'Inside the executor, `console.log("executor")` runs synchronously before anything else.',
              fa: 'درون `executor` دستور `console.log("executor")` به‌صورت کاملاً همگام اجرا و چاپ می‌شود.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [{ id: 'p', name: 'p', state: 'pending', value: '—', active: true }],
                microtasks: [],
              },
            },
          },
          {
            activeLine: 3,
            consoleLogs: ['executor'],
            explanation: {
              en: '`resolve("done")` transitions Promise `p` from `pending` to `fulfilled` with value `"done"`.',
              fa: 'فراخوانی `resolve("done")` وضعیت `p` را از `pending` به `fulfilled` با مقدار `"done"` تغییر می‌دهد.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [{ id: 'p', name: 'p', state: 'fulfilled', value: '"done"', active: true }],
                microtasks: [],
              },
            },
          },
          {
            activeLine: 6,
            consoleLogs: ['executor'],
            explanation: {
              en: '`p.then(...)` attaches a handler. Because `p` is already `fulfilled`, the reaction is scheduled directly into the `Microtask Queue`.',
              fa: 'متد `p.then(...)` کار بعدی رو ثبت می‌کنه؛ چون `p` از قبل `fulfilled` شده، این واکنش مستقیم میره توی صف فوری `Microtask Queue`.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p', name: 'p', state: 'fulfilled', value: '"done"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p.then()', state: 'pending', value: '—', active: true },
                ],
                microtasks: [{ id: 'm1', label: '(val) => console.log(val)', target: 'p' }],
              },
            },
          },
          {
            activeLine: 8,
            consoleLogs: ['executor', 'after'],
            explanation: {
              en: 'Synchronous script continues: `console.log("after")` runs before the Microtask Queue is drained.',
              fa: 'اجرای کد همگام ادامه می‌یابد و `console.log("after")` پیش از تخلیه صف میکروتسک چاپ می‌شود.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p', name: 'p', state: 'fulfilled', value: '"done"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p.then()', state: 'pending', value: '—' },
                ],
                microtasks: [{ id: 'm1', label: '(val) => console.log(val)', target: 'p' }],
              },
            },
          },
          {
            activeLine: 6,
            consoleLogs: ['executor', 'after', 'done'],
            explanation: {
              en: 'Call Stack is empty! Event Loop dequeues the microtask, logs `"done"`, and settles `p.then()` to `fulfilled`.',
              fa: 'پشته خالی شد! Event Loop میکروتسک را اجرا می‌کند، `"done"` چاپ می‌شود و Promise دوم نیز `fulfilled` می‌شود.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p', name: 'p', state: 'fulfilled', value: '"done"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p.then()', state: 'fulfilled', value: 'undefined', active: true },
                ],
                microtasks: [],
              },
            },
          },
        ],
      },
      {
        id: 'promise-chaining',
        label: { en: 'Chaining & Catch Recovery', fa: 'زنجیره .then و بازیابی خطا با .catch' },
        badge: 'chaining',
        description: {
          en: 'See how rejecting skips .then() links until a .catch() recovers the chain.',
          fa: 'ببینید چطور reject شدن از `.then()`ها عبور کرده و در `.catch()` به مسیر عادی برمی‌گردد.',
        },
        code: `const p1 = Promise.reject("NetworkFail");

const p2 = p1.then((x) => x + "!");

const p3 = p2.catch((err) => {
  console.log("Caught:", err);
  return "Fallback";
});

p3.then((val) => console.log("Final:", val));`,
        steps: [
          {
            activeLine: 1,
            consoleLogs: [],
            explanation: {
              en: '`Promise.reject("NetworkFail")` creates `p1` immediately in `rejected` state.',
              fa: 'دستور `Promise.reject("NetworkFail")` یک Promise به نام `p1` در وضعیت `rejected` می‌سازد.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [{ id: 'p1', name: 'p1', state: 'rejected', value: '"NetworkFail"', active: true }],
                microtasks: [],
              },
            },
          },
          {
            activeLine: 3,
            consoleLogs: [],
            explanation: {
              en: '`p1.then(...)` creates pending `p2` and queues a rejection passthrough microtask (since no `onRejected` was passed).',
              fa: 'متد `p1.then(...)` پرامیس `p2` را می‌سازد و چون هندلر خطا ندارد، عبور خطا را در صف میکروتسک قرار می‌دهد.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p1', name: 'p1', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p2 (.then)', state: 'pending', value: '—', active: true },
                ],
                microtasks: [{ id: 'm1', label: 'p2 passthrough rejection' }],
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: [],
            explanation: {
              en: '`p2.catch(...)` registers a recovery handler on `p2` (which waits until `p2` rejects) and creates `p3`, followed by `p3.then(...)`.',
              fa: 'متد `p2.catch(...)` هندلر بازیابی را روی `p2` ثبت کرده و `p3` را می‌سازد؛ سپس `p3.then` به `p3` متصل می‌شود.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p1', name: 'p1', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p2 (.then)', state: 'pending', value: '—', chainedTo: 'p3' },
                  { id: 'p3', name: 'p3 (.catch)', state: 'pending', value: '—', chainedTo: 'p4' },
                  { id: 'p4', name: 'p4 (.then)', state: 'pending', value: '—' },
                ],
                microtasks: [{ id: 'm1', label: 'p2 passthrough rejection' }],
              },
            },
          },
          {
            activeLine: 3,
            consoleLogs: [],
            explanation: {
              en: 'Microtask 1 runs: `p2` rejects with `"NetworkFail"` (skipping `(x) => x + "!"`) and enqueues `p2.catch` handler.',
              fa: 'میکروتسک اول اجرا می‌شود: `p2` بدون اجرای `.then` به حالت `rejected` می‌رود و هندلر `.catch` وارد صف می‌شود.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p1', name: 'p1', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p2 (.then)', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p3', active: true },
                  { id: 'p3', name: 'p3 (.catch)', state: 'pending', value: '—', chainedTo: 'p4' },
                  { id: 'p4', name: 'p4 (.then)', state: 'pending', value: '—' },
                ],
                microtasks: [{ id: 'm2', label: 'catch(err) => "Fallback"' }],
              },
            },
          },
          {
            activeLine: 6,
            consoleLogs: ['Caught: NetworkFail'],
            explanation: {
              en: 'Microtask 2 runs `catch`: logs `"Caught: NetworkFail"`, returns `"Fallback"`, fulfilling `p3` and queueing `p4`!',
              fa: 'کالبک `catch` اجرا شده، خطا را لاگ می‌گیرد و با برگرداندن `"Fallback"` پرامیس `p3` را `fulfilled` می‌کند!',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p1', name: 'p1', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p2 (.then)', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p3' },
                  { id: 'p3', name: 'p3 (.catch)', state: 'fulfilled', value: '"Fallback"', chainedTo: 'p4', active: true },
                  { id: 'p4', name: 'p4 (.then)', state: 'pending', value: '—' },
                ],
                microtasks: [{ id: 'm3', label: '(val) => console.log("Final:", val)' }],
              },
            },
          },
          {
            activeLine: 10,
            consoleLogs: ['Caught: NetworkFail', 'Final: Fallback'],
            explanation: {
              en: 'Microtask 3 runs `p3.then` with `"Fallback"`, fulfilling `p4`. The chain recovered cleanly.',
              fa: 'میکروتسک سوم مقدار `"Fallback"` را دریافت و چاپ می‌کند؛ زنجیره با موفقیت بازیابی شد.',
            },
            visual: {
              kind: 'promises',
              data: {
                promises: [
                  { id: 'p1', name: 'p1', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p2' },
                  { id: 'p2', name: 'p2 (.then)', state: 'rejected', value: '"NetworkFail"', chainedTo: 'p3' },
                  { id: 'p3', name: 'p3 (.catch)', state: 'fulfilled', value: '"Fallback"', chainedTo: 'p4' },
                  { id: 'p4', name: 'p4 (.then)', state: 'fulfilled', value: 'undefined', active: true },
                ],
                microtasks: [],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'A Promise represents the eventual completion (or failure) of an asynchronous operation and its resulting value. It acts as a state machine with three immutable states: pending, fulfilled, and rejected.',
        fa: 'یک `Promise` نماینده نتیجه نهایی یه کار زمان‌بره (موفقیت یا خطا). مثل یه قفل سه‌حالته عمل می‌کنه: در حال انتظار (`pending`)، موفق (`fulfilled`) یا شکست‌خورده (`rejected`).',
      },
      howItWorks: [
        {
          en: 'The executor function passed to new Promise(executor) runs synchronously immediately during construction.',
          fa: 'تابعی که به `new Promise(...)` میدی (`executor`) همون ثانیه و قبل از خط بعدی اجرا میشه.',
        },
        {
          en: 'Once resolve() or reject() is called, the state freezes permanently; subsequent calls are ignored.',
          fa: 'به محض اینکه اولین `resolve()` یا `reject()` صدا زده بشه، وضعیتش برای همیشه قفل میشه و صدا زدن‌های بعدی هیچ اثری نداره.',
        },
        {
          en: 'Every .then(), .catch(), and .finally() returns a brand-new Promise, enabling clean chaining.',
          fa: 'هر `.then()`، `.catch()` و `.finally()` یه Promise جدید برمی‌گردونه که باعث میشه بتونی زنجیره‌های تمیز بسازی.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Forgetting to return inside .then()', fa: 'یادت بره داخل .then() مقدار رو return کنی' },
          problem: {
            en: 'Without a return statement, the next .then() in the chain receives undefined instead of your computed value or nested Promise.',
            fa: 'اگه داخل `.then()` کلمه `return` رو نذاری، `.then()` بعدی به جای جواب تو مقدار `undefined` تحویل می‌گیره!',
          },
          fix: {
            en: 'Always return transformed values or inner Promises so downstream .then() blocks wait for and receive them.',
            fa: 'همیشه مقدار نهایی یا Promise داخلی رو `return` کن تا مرحله بعدی منتظرش بمونه و تحویلش بگیره.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'What is the difference between Promise.all() and Promise.allSettled()?',
            fa: 'تفاوت `Promise.all()` و `Promise.allSettled()` چیه؟',
          },
          answer: {
            en: 'Promise.all short-circuits and rejects as soon as any input Promise rejects, whereas Promise.allSettled waits for every Promise and returns status objects for all.',
            fa: 'در `Promise.all` به محض اینکه حتی یه دونه خطا بده کلش شکست می‌خوره؛ اما `Promise.allSettled` صبر می‌کنه همه تموم بشن و گزارش تک‌تکشون رو میده.',
          },
        },
      ],
      relatedSlugs: ['event-loop', 'async-await', 'generators'],
    },
  },
  {
    id: 'async-await',
    number: '18',
    slug: 'async-await',
    title: { en: 'Async / Await', fa: 'توابع Async / Await' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Think of await like putting a bookmark in a chapter while waiting for a delivery. Instead of freezing the whole house, only that one function pauses at the bookmark and resumes the exact moment the awaited Promise settles.',
      fa: 'کلیدواژه `await` مثل گذاشتن بوکمارک لای کتابه وقتی منتظر پیکی: به جای اینکه کل برنامه قفل بشه، فقط همون یه تابع کنار وایمیسته و بقیه برنامه کارشون رو می‌کنن؛ به محض رسیدن جواب، دقیقاً از خط بعدی ادامه میده.',
    },
    summary: {
      en: 'See how await pauses an async function, frees the Call Stack, resumes via Microtasks, and compare sequential vs Promise.all execution.',
      fa: 'ببین `await` چطور تابع رو معلق می‌کنه تا `Call Stack` آزاد بمونه و بعد توی صف میکروتسک ادامه پیدا کنه (همراه با مقایسه `Promise.all`).',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function',
    supportsSandbox: true,
    presets: [
      {
        id: 'aa-suspend-resume',
        label: { en: 'Pause & Resume on Microtask', fa: 'توقف در await و ادامه در میکروتسک' },
        badge: 'suspension',
        description: {
          en: 'Notice how synchronous code before await runs immediately, while lines after await wait in Microtask Queue.',
          fa: 'ببینید کد قبل از `await` همگام است و خطوط بعد از `await` از صف میکروتسک ادامه می‌یابند.',
        },
        code: `async function fetchUser() {
  console.log('1: Fetching user...');
  const id = await Promise.resolve(42);
  console.log('3: Got user id:', id);
  return id;
}

fetchUser();
console.log('2: Caller kept running!');`,
      },
      {
        id: 'aa-sequential-vs-parallel',
        label: { en: 'Parallel Promise.all vs Timers', fa: 'اجرای موازی با Promise.all' },
        badge: 'parallel',
        description: {
          en: 'Await multiple async timers concurrently with Promise.all instead of waiting sequentially.',
          fa: 'انتظار هم‌زمان چند عملیات تایمر با `Promise.all` به جای اجرای ترتیبی و کند.',
        },
        code: `function wait(label, ms) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('Finished:', label);
      resolve(label);
    }, ms);
  });
}

async function loadAll() {
  console.log('Start parallel load');
  const res = await Promise.all([
    wait('Profile', 20),
    wait('Feed', 10),
  ]);
  console.log('All loaded:', res.join(' & '));
}

loadAll();`,
      },
    ],
    theory: {
      whatIs: {
        en: 'async/await is syntactic sugar built on top of Promises and generators. Every async function returns a Promise, and the await keyword suspends only that function (popping its frame off the Call Stack) until the awaited Promise settles.',
        fa: 'ساختار `async/await` یه شکل خواناتر و تمیزتر روی `Promise`هاست. هر تابع `async` همیشه خودش یه Promise برمی‌گردونه و `await` بدون اینکه کل برنامه رو معطل کنه، فقط همون تابع رو موقتاً کنار می‌ذاره تا جواب برسه.',
      },
      howItWorks: [
        {
          en: 'Calling an async function executes its body synchronously until the first await or return.',
          fa: 'وقتی تابع `async` رو صدا می‌زنی، کدش عادی و همگام اجرا میشه تا برسه به اولین `await` یا `return`.',
        },
        {
          en: 'At await expr, expr is evaluated synchronously, then the async frame pops off the Call Stack and attaches a continuation.',
          fa: 'وقتی به `await expr` می‌رسه، عبارت بعدش همون لحظه حساب میشه، بعد تابع از روی `Call Stack` میاد پایین و بقیه‌ش میره صف انتظار.',
        },
        {
          en: 'When the awaited Promise settles, the continuation enters the Microtask Queue to push a resume frame back onto the Call Stack.',
          fa: 'به محض اینکه جواب آماده شه، ادامه تابع از صف VIP (`Microtask Queue`) دوباره برمی‌گرده روی میز کار.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Sequential await inside loops for independent requests', fa: 'await زدن پشت‌سرهم برای کارهایی که به هم ربطی ندارن' },
          problem: {
            en: 'Writing await a(); await b(); forces b to wait for a even when they do not depend on each other.',
            fa: 'اگه بنویسی `await a(); await b();` دومی الکی معطل میشه تا اولی تموم شه، در حالی که می‌تونستن هم‌زمان انجام بشن!',
          },
          fix: {
            en: 'Start independent Promises concurrently and await Promise.all([a(), b()]).',
            fa: 'کارهای مستقل رو هم‌زمان با `await Promise.all([a(), b()])` بفرست که سرعتت چند برابر بشه.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'Does await block the JavaScript main thread?',
            fa: 'آیا `await` کل ترد اصلی جاوااسکریپت رو قفل می‌کنه؟',
          },
          answer: {
            en: 'No. Only the enclosing async function pauses and pops from the Call Stack; callers and other events continue executing freely.',
            fa: 'اصلاً! فقط همون تابع `async` میره کنار و از پشته خارج میشه؛ بقیه کدها و کلیک‌های کاربر کاملاً روون ادامه پیدا می‌کنن.',
          },
        },
      ],
      relatedSlugs: ['event-loop', 'promises', 'generators'],
    },
  },
  {
    id: 'debounce-throttle',
    number: '19',
    slug: 'debounce-throttle',
    title: { en: 'Debounce & Throttle', fa: 'تکنیک‌های Debounce و Throttle' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'Debounce is like elevator doors waiting 2 seconds after the last person steps in before closing. Throttle is like a subway turnstile letting at most one person through per interval even when a crowd keeps pushing.',
      fa: 'تکنیک `Debounce` مثل درِ آسانسوره: تا وقتی پشت‌سرهم آدم میاد تو، بسته نمیشه و صبر می‌کنه ۲ ثانیه بعد از آخرین نفر بسته بشه. اما `Throttle` مثل گیت متروئه: هر چقدر هم شلوغ باشه، توی هر بازه فقط یه نفر رو رد می‌کنه.',
    },
    summary: {
      en: 'Watch a burst of rapid input events on a timeline—see Debounce wait for silence while Throttle fires at a steady fixed cadence.',
      fa: 'رگبار رویدادها رو روی خط زمان ببین: `Debounce` صبر می‌کنه کاربر دست از تایپ بکشه، ولی `Throttle` با ریتم منظم اجرا میشه.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout',
    supportsSandbox: false,
    presets: [
      {
        id: 'dt-debounce',
        label: { en: 'Debounce (Search Input)', fa: 'Debounce (تایپ جستجو)' },
        badge: 'debounce',
        description: {
          en: 'Each keystroke cancels the previous 300ms timer; search runs only after 300ms of silence.',
          fa: 'هر کلید تایمر ۳۰۰ میلی‌ثانیه‌ای قبلی را لغو و ریست می‌کند تا بعد از توقف تایپ اجرا شود.',
        },
        code: `function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
const search = debounce(runQuery, 300);
// Burst: t=0ms "j", t=120ms "ja", t=220ms "js"`,
        steps: [
          {
            activeLine: 9,
            consoleLogs: [],
            explanation: {
              en: 'At `t = 0ms`, user types `"j"`: `search("j")` schedules a `300ms` timer (`fires at 300ms`).',
              fa: 'در زمان `t = 0ms` کاربر `"j"` را تایپ می‌کند: تایمر `300ms` برای اجرا در `300ms` تنظیم می‌شود.',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'debounce',
                currentTimeMs: 0,
                windowMs: 300,
                timerRemainingMs: 300,
                rawEvents: [{ id: 'e1', timeMs: 0, label: '"j"' }],
                executedEvents: [],
                suppressedCount: 0,
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: [],
            explanation: {
              en: 'At `t = 120ms`, user types `"ja"`: `clearTimeout` cancels the first timer and resets wait to `300ms` (`120 + 300 = 420ms`).',
              fa: 'در `t = 120ms` با تایپ `"ja"` دستور `clearTimeout` تایمر اول را لغو و مهلت جدید را تا `420ms` ریست می‌کند.',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'debounce',
                currentTimeMs: 120,
                windowMs: 300,
                timerRemainingMs: 300,
                rawEvents: [
                  { id: 'e1', timeMs: 0, label: '"j"' },
                  { id: 'e2', timeMs: 120, label: '"ja"' },
                ],
                executedEvents: [],
                suppressedCount: 1,
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: [],
            explanation: {
              en: 'At `t = 220ms`, user types `"js"`: cancels again and pushes deadline to `520ms`.',
              fa: 'در `t = 220ms` با تایپ `"js"` دوباره تایمر قبلی کنسل و زمان اجرا به `520ms` منتقل می‌شود.',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'debounce',
                currentTimeMs: 220,
                windowMs: 300,
                timerRemainingMs: 300,
                rawEvents: [
                  { id: 'e1', timeMs: 0, label: '"j"' },
                  { id: 'e2', timeMs: 120, label: '"ja"' },
                  { id: 'e3', timeMs: 220, label: '"js"' },
                ],
                executedEvents: [],
                suppressedCount: 2,
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: ['runQuery("js") @ 520ms'],
            explanation: {
              en: 'At `t = 520ms` (300ms of silence!), `runQuery("js")` executes ONCE instead of 3 times!',
              fa: 'در `t = 520ms` پس از ۳۰۰ میلی‌ثانیه سکوت، تابع `runQuery("js")` فقط یک بار اجرا می‌شود!',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'debounce',
                currentTimeMs: 520,
                windowMs: 300,
                timerRemainingMs: 0,
                rawEvents: [
                  { id: 'e1', timeMs: 0, label: '"j"' },
                  { id: 'e2', timeMs: 120, label: '"ja"' },
                  { id: 'e3', timeMs: 220, label: '"js"' },
                ],
                executedEvents: [{ id: 'x1', timeMs: 520, label: 'runQuery("js")' }],
                suppressedCount: 2,
              },
            },
          },
        ],
      },
      {
        id: 'dt-throttle',
        label: { en: 'Throttle (Scroll Handler)', fa: 'Throttle (رویداد اسکرول)' },
        badge: 'throttle',
        description: {
          en: 'Executes at most once per 250ms cooldown window regardless of how fast events arrive.',
          fa: 'حداکثر یک بار در هر پنجره ۲۵۰ میلی‌ثانیه‌ای اجرا می‌شود، حتی اگر رویدادها بی‌وقفه ارسال شوند.',
        },
        code: `function throttle(fn, limit) {
  let coolingDown = false;
  return (...args) => {
    if (coolingDown) return;
    fn(...args);
    coolingDown = true;
    setTimeout(() => (coolingDown = false), limit);
  };
}`,
        steps: [
          {
            activeLine: 5,
            consoleLogs: ['onScroll(y=10) @ 0ms'],
            explanation: {
              en: 'At `t = 0ms`, not cooling down → `onScroll(y=10)` fires immediately and locks the `250ms` gate.',
              fa: 'در `t = 0ms` دروازه باز است؛ `onScroll(y=10)` فوراً اجرا و قفل ۲۵۰ میلی‌ثانیه‌ای فعال می‌شود.',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'throttle',
                currentTimeMs: 0,
                windowMs: 250,
                timerRemainingMs: 250,
                rawEvents: [{ id: 's1', timeMs: 0, label: 'y=10' }],
                executedEvents: [{ id: 'x1', timeMs: 0, label: 'y=10' }],
                suppressedCount: 0,
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: ['onScroll(y=10) @ 0ms'],
            explanation: {
              en: 'Events at `t = 80ms` and `t = 190ms` hit `if (coolingDown) return;` and are dropped.',
              fa: 'رویدادهای `t = 80ms` و `t = 190ms` به خاطر باز نشدن قفل نادیده گرفته می‌شوند.',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'throttle',
                currentTimeMs: 190,
                windowMs: 250,
                timerRemainingMs: 60,
                rawEvents: [
                  { id: 's1', timeMs: 0, label: 'y=10' },
                  { id: 's2', timeMs: 80, label: 'y=45' },
                  { id: 's3', timeMs: 190, label: 'y=90' },
                ],
                executedEvents: [{ id: 'x1', timeMs: 0, label: 'y=10' }],
                suppressedCount: 2,
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: ['onScroll(y=10) @ 0ms', 'onScroll(y=140) @ 280ms'],
            explanation: {
              en: 'Cooldown expired at `250ms`! Next event at `t = 280ms` fires `onScroll(y=140)` and starts a new `250ms` window.',
              fa: 'در `250ms` قفل باز شد! رویداد `t = 280ms` اجرا می‌شود و پنجره بعدی شروع می‌گردد.',
            },
            visual: {
              kind: 'debounce-throttle',
              data: {
                mode: 'throttle',
                currentTimeMs: 280,
                windowMs: 250,
                timerRemainingMs: 250,
                rawEvents: [
                  { id: 's1', timeMs: 0, label: 'y=10' },
                  { id: 's2', timeMs: 80, label: 'y=45' },
                  { id: 's3', timeMs: 190, label: 'y=90' },
                  { id: 's4', timeMs: 280, label: 'y=140' },
                ],
                executedEvents: [
                  { id: 'x1', timeMs: 0, label: 'y=10' },
                  { id: 'x2', timeMs: 280, label: 'y=140' },
                ],
                suppressedCount: 2,
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Debounce and Throttle are closure + timer rate-limiting patterns. Debounce groups bursts into a single call after inactivity, while Throttle enforces a maximum execution frequency during continuous activity.',
        fa: 'هردوی این‌ها با کمک `Closure` و تایمر جلوی اجرای بی‌رویه تابع‌ها رو می‌گیرن. `Debounce` منتظر یه لحظه سکوت می‌مونه، ولی `Throttle` مطمئن میشه توی هر بازه زمانی فقط یک‌بار کار انجام شه.',
      },
      howItWorks: [
        {
          en: 'Debounce keeps a timer ID inside a closure, calling clearTimeout(timer) on every event until silence lasts delay ms.',
          fa: 'توی `Debounce` شماره تایمر توی `Closure` نگه داشته میشه و با هر حرکت جدید، تایمر قبلی با `clearTimeout` کنسل و از نو کوک میشه.',
        },
        {
          en: 'Throttle uses a boolean lock or timestamp check to allow at most one invocation per time window.',
          fa: 'توی `Throttle` یه قفل زمانی داریم که تا زمان استراحتش تموم نشده اجازه اجرای دوباره نمیده.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Creating a new debounced function on every React render', fa: 'ساخت تابع جدید توی هر رندر React' },
          problem: {
            en: 'Re-creating debounce(fn, 300) inside a component resets the closure timer every render, breaking debouncing.',
            fa: 'اگه `debounce` رو مستقیم توی کامپوننت بسازی، با هر رندر تایمر قبلیش می‌پره و دیگه درست کار نمی‌کنه!',
          },
          fix: {
            en: 'Memoize with useMemo / useCallback or store the timer inside useRef and clean up on unmount.',
            fa: 'با `useMemo` نگهش دار یا تایمرش رو توی `useRef` ذخیره کن و موقع بسته شدن کامپوننت پاکش کن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'When should you choose Debounce vs Throttle?',
            fa: 'کجا از Debounce استفاده کنیم و کجا از Throttle؟',
          },
          answer: {
            en: 'Use Debounce for search-as-you-type or auto-save (wait until user stops); use Throttle for scroll progress, drag tracking, or window resize updates.',
            fa: 'برای باکس جستجو یا ذخیره خودکار (که میخوای کاربر وایسه بعد بفرستی) از `Debounce`، و برای اسکرول یا تغییر سایز پنجره از `Throttle` استفاده کن.',
          },
        },
      ],
      relatedSlugs: ['closures', 'event-loop', 'event-delegation'],
    },
  },
];
