import type { JsTopicDefinition } from './types';

export const SCOPE_AND_CONTEXT_TOPICS: JsTopicDefinition[] = [
  {
    id: 'hoisting',
    number: '02',
    slug: 'hoisting',
    title: { en: 'Hoisting', fa: 'بالاآوری (Hoisting)' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'Before a play starts, backstage crew scan the script and set props on stage before line 1 is spoken. JavaScript registers declarations in memory before running code line by line—though let and const stay locked behind a velvet rope (TDZ) until their exact line.',
      fa: 'قبل از اینکه پرده تئاتر بالا بره، عوامل صحنه یه دور کل نمایشنامه رو نگاه می‌کنن و اسم شخصیت‌ها رو آماده می‌کنن. توی جاوااسکریپت هم قبل از اجرای خط اول، تعریف‌ها ثبت میشن؛ اما `let` و `const` تا قبل از رسیدن به خط خودشون پشت نوار خطر (`TDZ`) قفل می‌مونن!',
    },
    summary: {
      en: 'Compare how JavaScript pre-allocates var, function declarations, let/const (Temporal Dead Zone), and function expressions during creation phase.',
      fa: 'ببین موتور JS قبل از اجرای خط‌به‌خط کد، با `var`، توابع و `let/const` (منطقه مرده زمانی یا TDZ) چیکار می‌کنه.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting',
    supportsSandbox: false,
    presets: [
      {
        id: 'hoist-var',
        label: { en: 'var Declarations', fa: 'تعریف با var' },
        badge: 'var',
        description: {
          en: 'var declarations hoist to the top initialized as undefined.',
          fa: 'تعریف‌های `var` به بالای اسکوپ بالا آورده شده و مقدار اولیه `undefined` می‌گیرند.',
        },
        code: `console.log(name);
var name = "Alice";
console.log(name);`,
        steps: [
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: 'Creation Phase: JS scans the scope and hoists `var name` to the top, initialized to `undefined`.',
              fa: 'فاز ساخت (Creation): موتور ابتدا `var name` را به بالای اسکوپ منتقل کرده و با `undefined` مقداردهی اولیه می‌کند.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'creation',
                hoistedCode: `var name = undefined;\nconsole.log(name);\nname = "Alice";\nconsole.log(name);`,
                hoistedActiveLine: 1,
                bindings: [{ name: 'name', kind: 'var', value: 'undefined', state: 'hoisted' }],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: ['undefined'],
            explanation: {
              en: 'Execution Phase line 1: `console.log(name)` finds `name` in memory and prints `undefined` (no error!).',
              fa: 'فاز اجرا خط ۱: `console.log(name)` متغیر `name` را پیدا کرده و `undefined` چاپ می‌کند.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'execution',
                hoistedCode: `var name = undefined;\nconsole.log(name);\nname = "Alice";\nconsole.log(name);`,
                hoistedActiveLine: 2,
                bindings: [{ name: 'name', kind: 'var', value: 'undefined', state: 'hoisted' }],
              },
            },
          },
          {
            activeLine: 2,
            consoleLogs: ['undefined'],
            explanation: {
              en: 'Execution Phase line 2: assignment `name = "Alice"` mutates the hoisted slot from `undefined` to `"Alice"`.',
              fa: 'خط ۲: انتساب `name = "Alice"` مقدار حافظه را از `undefined` به `"Alice"` تغییر می‌دهد.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'execution',
                hoistedCode: `var name = undefined;\nconsole.log(name);\nname = "Alice";\nconsole.log(name);`,
                hoistedActiveLine: 3,
                bindings: [{ name: 'name', kind: 'var', value: '"Alice"', state: 'updated' }],
              },
            },
          },
          {
            activeLine: 3,
            consoleLogs: ['undefined', 'Alice'],
            explanation: {
              en: 'Line 3 reads the updated binding and logs `"Alice"`.',
              fa: 'خط ۳ مقدار جدید را می‌خواند و `"Alice"` را چاپ می‌کند.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'execution',
                hoistedCode: `var name = undefined;\nconsole.log(name);\nname = "Alice";\nconsole.log(name);`,
                hoistedActiveLine: 4,
                bindings: [{ name: 'name', kind: 'var', value: '"Alice"', state: 'initialized' }],
              },
            },
          },
        ],
      },
      {
        id: 'hoist-function',
        label: { en: 'Function Declarations', fa: 'اعلان تابع (Function Declaration)' },
        badge: 'function',
        description: {
          en: 'Function declarations hoist completely with their body, so calling them above works.',
          fa: 'اعلان‌های تابع به‌طور کامل همراه با بدنه بالا آورده می‌شوند و پیش از خط تعریف قابل فراخوانی هستند.',
        },
        code: `console.log(greet("Sara"));

function greet(user) {
  return "Hi, " + user;
}`,
        steps: [
          {
            activeLine: 3,
            consoleLogs: [],
            explanation: {
              en: 'Creation Phase: the entire `function greet(user)` definition is hoisted into memory before execution starts.',
              fa: 'فاز ساخت: کل تعریف تابع `function greet(user)` قبل از شروع اجرا در حافظه ذخیره می‌شود.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'creation',
                hoistedCode: `function greet(user) {\n  return "Hi, " + user;\n}\nconsole.log(greet("Sara"));`,
                hoistedActiveLine: 1,
                bindings: [{ name: 'greet', kind: 'function', value: 'fn(user)', state: 'initialized' }],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: ['Hi, Sara'],
            explanation: {
              en: 'Execution Phase: calling `greet("Sara")` on line 1 succeeds immediately and prints `"Hi, Sara"`.',
              fa: 'فاز اجرا: فراخوانی `greet("Sara")` در خط ۱ بلافاصله موفق می‌شود و `"Hi, Sara"` چاپ می‌گردد.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'execution',
                hoistedCode: `function greet(user) {\n  return "Hi, " + user;\n}\nconsole.log(greet("Sara"));`,
                hoistedActiveLine: 4,
                bindings: [{ name: 'greet', kind: 'function', value: 'fn(user)', state: 'initialized' }],
              },
            },
          },
        ],
      },
      {
        id: 'hoist-tdz',
        label: { en: 'let / const & Temporal Dead Zone', fa: 'let / const و منطقه مرده زمانی (TDZ)' },
        badge: 'let/const',
        description: {
          en: 'let and const hoist without initialization; accessing them early throws ReferenceError.',
          fa: 'متغیرهای `let` و `const` بدون مقدار اولیه ثبت می‌شوند و دسترسی زودهنگام خطای `ReferenceError` می‌دهد.',
        },
        code: `console.log(age); // TDZ!
let age = 25;
const role = "dev";`,
        steps: [
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: 'Creation Phase: `age` and `role` are registered in scope as `<uninitialized>` inside the **Temporal Dead Zone (TDZ)**.',
              fa: 'فاز ساخت: متغیرهای `age` و `role` بدون مقدار اولیه (`<uninitialized>`) و درون **TDZ** ثبت می‌شوند.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'creation',
                hoistedCode: `// TDZ starts for age & role\nconsole.log(age); // ReferenceError!\nlet age = 25; // TDZ ends\nconst role = "dev";`,
                hoistedActiveLine: 1,
                bindings: [
                  { name: 'age', kind: 'let', value: '<TDZ uninitialized>', state: 'tdz' },
                  { name: 'role', kind: 'const', value: '<TDZ uninitialized>', state: 'tdz' },
                ],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: ['ReferenceError: Cannot access \'age\' before initialization'],
            explanation: {
              en: 'Execution hits `console.log(age)` while `age` is still in TDZ → throws `ReferenceError`!',
              fa: 'هنگام اجرای `console.log(age)` متغیر هنوز در TDZ است، بنابراین خطای `ReferenceError` رخ می‌دهد!',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'execution',
                hoistedCode: `// TDZ starts for age & role\nconsole.log(age); // ReferenceError!\nlet age = 25;\nconst role = "dev";`,
                hoistedActiveLine: 2,
                bindings: [
                  { name: 'age', kind: 'let', value: 'ReferenceError (TDZ)', state: 'tdz' },
                  { name: 'role', kind: 'const', value: '<TDZ uninitialized>', state: 'tdz' },
                ],
              },
            },
          },
        ],
      },
      {
        id: 'hoist-expr',
        label: { en: 'Function Expressions', fa: 'عبارات تابعی (Function Expressions)' },
        badge: 'func expr',
        description: {
          en: 'var fn = () => {} only hoists the variable as undefined, causing TypeError if called early.',
          fa: 'در `var fn = () => {}` فقط نام متغیر به صورت `undefined` بالا می‌رود؛ فراخوانی زودهنگام `TypeError` می‌دهد.',
        },
        code: `sayHi(); // TypeError!
var sayHi = function () {
  console.log("hi");
};`,
        steps: [
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: 'Creation Phase: only `var sayHi = undefined` is hoisted — the function body is NOT attached yet.',
              fa: 'فاز ساخت: تنها متغیر `var sayHi` با مقدار `undefined` بالا آورده می‌شود و بدنه تابع هنوز متصل نشده است.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'creation',
                hoistedCode: `var sayHi = undefined;\nsayHi(); // TypeError: sayHi is not a function\nsayHi = function () { console.log("hi"); };`,
                hoistedActiveLine: 1,
                bindings: [{ name: 'sayHi', kind: 'var', value: 'undefined', state: 'hoisted' }],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: ['TypeError: sayHi is not a function'],
            explanation: {
              en: 'Line 1 tries to invoke `undefined()` → throws `TypeError: sayHi is not a function`.',
              fa: 'خط ۱ قصد اجرای `undefined()` را دارد که باعث خطای `TypeError: sayHi is not a function` می‌شود.',
            },
            visual: {
              kind: 'hoisting',
              data: {
                phase: 'execution',
                hoistedCode: `var sayHi = undefined;\nsayHi(); // TypeError!\nsayHi = function () { console.log("hi"); };`,
                hoistedActiveLine: 2,
                bindings: [{ name: 'sayHi', kind: 'var', value: 'undefined (not callable)', state: 'tdz' }],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Hoisting is JavaScript’s behavior of allocating memory for variable and function declarations during the Creation Phase before executing any line of code.',
        fa: 'به زبان ساده، Hoisting یعنی جاوااسکریپت قبل از اینکه خط اول کد رو اجرا کنه، یه دور کل فایل رو اسکن می‌کنه و برای اسم تابع‌ها و متغیرها توی حافظه جا رزرو می‌کنه.',
      },
      howItWorks: [
        {
          en: 'Function declarations are hoisted completely with their implementation.',
          fa: 'تابع‌هایی که با `function f() {}` تعریف میشن، با تمام بدنه خودشون میرن بالای اسکوپ و قبل از خط تعریفشون هم میشه صداشون زد.',
        },
        {
          en: 'var declarations hoist and default to undefined.',
          fa: 'متغیرهای `var` هم میرن بالا، اما فعلاً تا زمان انتساب مقدار پیش‌فرض `undefined` می‌گیرن.',
        },
        {
          en: 'let and const also hoist into scope, but stay uninitialized in the Temporal Dead Zone until their declaration line runs.',
          fa: 'متغیرهای `let` و `const` هم ثبت میشن، ولی تا وقتی نوبت به خط خودشون نرسه توی منطقه ممنوعه (`TDZ`) قفلن و دست بزنی خطا میدن.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Confusing ReferenceError vs undefined in TDZ', fa: 'فکر کردن به اینکه let اصلاً Hoist نمیشه' },
          problem: {
            en: 'Assuming let/const behave like var or are not hoisted at all.',
            fa: 'خیلی‌ها فکر می‌کنن `let` و `const` بالا برده نمیشن؛ در حالی که میشن ولی به خاطر `TDZ` تا قبل از خط تعریف اجازه دسترسی نمیدن.',
          },
          fix: {
            en: 'Always declare variables with const/let at the top of their logical block before reading them.',
            fa: 'همیشه `const` و `let` رو بالای بلاک خودت تعریف کن بعد ازشون استفاده کن تا اصلاً درگیر TDZ نشی.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'Are let and const hoisted in JavaScript?',
            fa: 'آیا `let` و `const` هم Hoist میشن؟',
          },
          answer: {
            en: 'Yes! They are hoisted to the top of their block scope, but remain uninitialized in the Temporal Dead Zone (TDZ) until their declaration executes.',
            fa: 'آره! بالای بلاک ثبت میشن، اما تا رسیدن به خط تعریفشون مقدار ندارن (TDZ) و اگه زودتر بخونیشون خطای `ReferenceError` می‌گیری.',
          },
        },
      ],
      relatedSlugs: ['execution-context', 'scope-chain', 'closures'],
    },
  },
  {
    id: 'execution-context',
    number: '03',
    slug: 'execution-context',
    title: { en: 'Execution Context', fa: 'زمینه اجرا (Execution Context)' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Every time a function runs, JavaScript sets up a temporary workbench (Execution Context) with its own tools, local variables, and a pointer to the outer room where it was written—then clears that workbench as soon as it returns.',
      fa: 'هر بار یه تابع صدا زده میشه، جاوااسکریپت براش یه میز کار موقت (`Execution Context`) می‌چینه که توش متغیرهای محلی، `this` و آدرس اتاق بیرونیش (`Outer`) نوشته شده؛ کار تابع که تموم شه میز کار جمع میشه.',
    },
    summary: {
      en: 'Step through Global and Function Execution Context creation vs execution phases, variable environments, this binding, and outer links.',
      fa: 'فاز ساخت و اجرای `Global` و `Function Context`، ثبت متغیرها، مقدار `this` و لینک به اسکوپ بیرونی رو با هم ببین.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this',
    supportsSandbox: false,
    presets: [
      {
        id: 'ec-stack',
        label: { en: 'Global & Function EC Stack', fa: 'پشته Global و Function EC' },
        badge: 'EC stack',
        description: {
          en: 'Watch Creation and Execution phases for nested function contexts.',
          fa: 'مراحل ساخت و اجرای کانتکست‌های تودرتو را روی پشته ببینید.',
        },
        code: `var language = "JS";

function greet(name) {
  var message = language + ", " + name;
  console.log(message);
}

function run() {
  greet("World");
}

run();`,
        steps: [
          {
            activeLine: 1,
            consoleLogs: [],
            explanation: {
              en: '`Global Execution Context` enters **Creation Phase**: scans `var language`, hoists `greet` & `run`, and binds `this`.',
              fa: '`Global EC` وارد **فاز ساخت** می‌شود: `var language` ثبت، توابع `greet` و `run` ذخیره و `this` تنظیم می‌گردد.',
            },
            visual: {
              kind: 'execution-context',
              data: {
                phase: 'creation',
                stack: [
                  {
                    id: 'global-ec',
                    name: 'Global EC',
                    phase: 'creation',
                    thisBinding: 'window',
                    outerRef: 'null',
                    variables: [
                      { name: 'language', value: 'undefined', badge: 'hoisted' },
                      { name: 'greet', value: 'fn(name)', badge: 'active' },
                      { name: 'run', value: 'fn()', badge: 'active' },
                    ],
                  },
                ],
                activities: [
                  { text: { en: 'Scan var declarations → hoist as undefined', fa: 'اسکن varها و مقداردهی undefined' }, done: true },
                  { text: { en: 'Store function declarations in memory', fa: 'ذخیره کامل تعریف توابع در حافظه' }, done: true },
                  { text: { en: 'Bind this → window (global object)', fa: 'اتصال this به شیء سراسری window' }, done: true },
                ],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: [],
            explanation: {
              en: '`Global EC` enters **Execution Phase**: `language` is assigned `"JS"`.',
              fa: '`Global EC` وارد **فاز اجرا** می‌شود و متغیر `language` مقدار `"JS"` می‌گیرد.',
            },
            visual: {
              kind: 'execution-context',
              data: {
                phase: 'execution',
                stack: [
                  {
                    id: 'global-ec',
                    name: 'Global EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'null',
                    variables: [
                      { name: 'language', value: '"JS"', badge: 'active' },
                      { name: 'greet', value: 'fn(name)' },
                      { name: 'run', value: 'fn()' },
                    ],
                  },
                ],
                activities: [
                  { text: { en: 'Assign language = "JS"', fa: 'انتساب language = "JS"' }, done: true },
                  { text: { en: 'Skip hoisted function declarations', fa: 'عبور از اعلان توابع قبلاً ثبت‌شده' }, done: true },
                ],
              },
            },
          },
          {
            activeLine: 12,
            consoleLogs: [],
            explanation: {
              en: '`run()` is invoked: JS creates `run() EC` (Creation Phase) and pushes it onto the Execution Context Stack.',
              fa: 'با فراخوانی `run()`، یک کانتکست جدید `run() EC` ساخته و روی پشته قرار می‌گیرد.',
            },
            visual: {
              kind: 'execution-context',
              data: {
                phase: 'creation',
                stack: [
                  {
                    id: 'run-ec',
                    name: 'run() EC',
                    phase: 'creation',
                    thisBinding: 'window',
                    outerRef: 'Global EC',
                    variables: [{ name: 'arguments', value: '[]', badge: 'arg' }],
                  },
                  {
                    id: 'global-ec',
                    name: 'Global EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'null',
                    variables: [
                      { name: 'language', value: '"JS"' },
                      { name: 'greet', value: 'fn(name)' },
                      { name: 'run', value: 'fn()' },
                    ],
                  },
                ],
                activities: [
                  { text: { en: 'Create arguments object for run()', fa: 'ساخت شیء arguments برای run()' }, done: true },
                  { text: { en: 'Set [[Outer]] link → Global EC', fa: 'تنظیم ارجاع [[Outer]] به Global EC' }, done: true },
                ],
              },
            },
          },
          {
            activeLine: 9,
            consoleLogs: [],
            explanation: {
              en: 'Inside `run()`, `greet("World")` is called → creates `greet() EC` in Creation Phase (`name = "World"`, `message = undefined`).',
              fa: 'درون `run()` تابع `greet("World")` صدا زده می‌شود → `greet() EC` با آرگومان `name = "World"` و `message = undefined` ساخته می‌شود.',
            },
            visual: {
              kind: 'execution-context',
              data: {
                phase: 'creation',
                stack: [
                  {
                    id: 'greet-ec',
                    name: 'greet() EC',
                    phase: 'creation',
                    thisBinding: 'window',
                    outerRef: 'Global EC',
                    variables: [
                      { name: 'name', value: '"World"', badge: 'arg' },
                      { name: 'message', value: 'undefined', badge: 'hoisted' },
                    ],
                  },
                  {
                    id: 'run-ec',
                    name: 'run() EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'Global EC',
                    variables: [{ name: 'arguments', value: '[]' }],
                  },
                  {
                    id: 'global-ec',
                    name: 'Global EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'null',
                    variables: [{ name: 'language', value: '"JS"' }],
                  },
                ],
                activities: [
                  { text: { en: 'Bind parameter name = "World"', fa: 'مقداردهی پارامتر name = "World"' }, done: true },
                  { text: { en: 'Hoist local var message = undefined', fa: 'ثبت متغیر محلی message = undefined' }, done: true },
                ],
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: ['JS, World'],
            explanation: {
              en: '`greet() EC` resolves `language` via `[[Outer]] → Global EC`, assigns `message = "JS, World"`, and logs it.',
              fa: 'کانتکست `greet()` مقدار `language` را از `Global EC` می‌خواند، `message` را می‌سازد و `"JS, World"` را چاپ می‌کند.',
            },
            visual: {
              kind: 'execution-context',
              data: {
                phase: 'execution',
                stack: [
                  {
                    id: 'greet-ec',
                    name: 'greet() EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'Global EC',
                    variables: [
                      { name: 'name', value: '"World"' },
                      { name: 'message', value: '"JS, World"', badge: 'active' },
                    ],
                  },
                  {
                    id: 'run-ec',
                    name: 'run() EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'Global EC',
                    variables: [{ name: 'arguments', value: '[]' }],
                  },
                  {
                    id: 'global-ec',
                    name: 'Global EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'null',
                    variables: [{ name: 'language', value: '"JS"' }],
                  },
                ],
                activities: [
                  { text: { en: 'Lookup language in [[Outer]] → "JS"', fa: 'یافتن language از اسکوپ بیرونی → "JS"' }, done: true },
                  { text: { en: 'Log "JS, World" to console', fa: 'چاپ "JS, World" در کنسول' }, done: true },
                ],
              },
            },
          },
          {
            activeLine: 12,
            consoleLogs: ['JS, World'],
            explanation: {
              en: '`greet() EC` and `run() EC` finish and pop off the stack; only `Global EC` remains.',
              fa: 'توابع `greet()` و `run()` به پایان رسیده و از پشته خارج می‌شوند؛ تنها `Global EC` باقی می‌ماند.',
            },
            visual: {
              kind: 'execution-context',
              data: {
                phase: 'execution',
                stack: [
                  {
                    id: 'global-ec',
                    name: 'Global EC',
                    phase: 'execution',
                    thisBinding: 'window',
                    outerRef: 'null',
                    variables: [{ name: 'language', value: '"JS"' }],
                  },
                ],
                activities: [
                  { text: { en: 'Popped greet() EC & run() EC', fa: 'خروج کانتکست‌های greet() و run() از پشته' }, done: true },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'An Execution Context is the abstract environment in which JavaScript code is evaluated and executed. It bundles the Lexical Environment, Variable Environment, Outer Reference, and `this` binding.',
        fa: 'هر تکه کد موقع اجرا نیاز به یه اتاق کار اختصاصی داره به اسم `Execution Context`؛ توش متغیرهای محلی، آدرس محیط بیرونی (`[[Outer]]`) و مقدار `this` نگه داشته میشه.',
      },
      howItWorks: [
        {
          en: 'Phase 1 (Creation): allocates memory for declarations, sets up outer lexical link, and determines `this`.',
          fa: 'فاز اول (ساخت): اول برای متغیرها و توابع جا رزرو می‌کنه، پل به اسکوپ بیرون رو می‌سازه و `this` رو مشخص می‌کنه.',
        },
        {
          en: 'Phase 2 (Execution): runs code line-by-line, assigns variable values, and pushes new contexts on function calls.',
          fa: 'فاز دوم (اجرا): خط‌به‌خط کد رو میخونه، مقادیر رو می‌ریزه توی متغیرها و هر تابعی صدا بشه براش یه اتاق کار تازه می‌چینه.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Assuming Execution Context equals Scope', fa: 'یکی دونستن Execution Context با Scope' },
          problem: {
            en: 'Confusing lexical scope (determined where a function is written) with execution context (created dynamically on each call).',
            fa: 'اسکوپ همون جایی تعیین میشه که کد رو نوشتی، ولی `Execution Context` هر دفعه که تابع رو صدا بزنی یه دونه جدید ساخته میشه!',
          },
          fix: {
            en: 'Remember: each recursive or repeated call creates a fresh Execution Context pointing to the same static lexical parent.',
            fa: 'یادت باشه: حتی اگه یه تابع رو ۱۰ بار صدا بزنی، ۱۰ تا کانتکست تازه ساخته میشه که همشون به یه اسکوپ والد ثابت اشاره دارن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'What are the two phases of an Execution Context?',
            fa: 'دو فاز اصلی هر Execution Context چیا هستن؟',
          },
          answer: {
            en: 'The Creation Phase (hoisting declarations, creating lexical/variable environments, binding `this`) and the Execution Phase (running statements and assigning values).',
            fa: 'فاز ساخت (`Creation`) برای رزرو جا و Hoisting، و فاز اجرا (`Execution`) برای اجرای خط‌به‌خط کد و مقداردهی متغیرها.',
          },
        },
      ],
      relatedSlugs: ['hoisting', 'scope-chain', 'this-keyword', 'closures'],
    },
  },
  {
    id: 'closures',
    number: '04',
    slug: 'closures',
    title: { en: 'Closures', fa: 'بستارها (Closures)' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Imagine a chef leaving home with a personal lunchbox holding their secret spice. Even after the home kitchen closes (outer() finishes), the chef still carries and updates that spice wherever they go—that personal backpack is a Closure.',
      fa: 'تصور کن یه سرآشپز موقع بیرون اومدن از آشپزخونه خونه، ادویه مخصوصش رو می‌ذاره توی کیف شخصی خودش. حتی وقتی در آشپزخونه بسته بشه (`outer()` تموم شه)، باز هم اون ادویه رو توی کیفش داره و تغییرش میده—این کیف همون `Closure` هست!',
    },
    summary: {
      en: 'Watch inner functions preserve access to outer lexical variables in heap memory long after the outer function pops off the Call Stack.',
      fa: 'ببین چطور یه تابع داخلی حتی بعد از تموم شدن تابع بیرونی، هنوز به متغیرهای قدیمی دسترسی داره و زنده‌شون نگه می‌داره.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures',
    supportsSandbox: false,
    presets: [
      {
        id: 'closure-counter',
        label: { en: 'Stateful Counter Closure', fa: 'شمارنده با Closure' },
        badge: 'closure',
        description: {
          en: 'See outer() pop off the Call Stack while Closure(outer) stays alive for fn().',
          fa: 'خروج `outer()` از پشته در حالی که متغیر `count` در `Closure (outer)` زنده می‌ماند.',
        },
        code: `function outer() {
  let count = 0;
  return function inner() {
    count++;
    console.log(count);
  };
}

const fn = outer();
fn();
fn();`,
        steps: [
          {
            activeLine: 9,
            consoleLogs: [],
            explanation: {
              en: '`outer()` is called → pushed onto `Call Stack` and creates local scope `{ count: 0, inner: fn }`.',
              fa: 'تابع `outer()` فراخوانی و روی `Call Stack` قرار می‌گیرد؛ متغیر محلی `count: 0` و تابع `inner` ساخته می‌شوند.',
            },
            visual: {
              kind: 'closures',
              data: {
                callStack: [
                  { id: 'f-outer', name: 'outer()', line: 1 },
                  { id: 'f-global', name: '<global>', line: 9 },
                ],
                scopes: [
                  {
                    id: 's-outer',
                    title: 'outer() Local Scope',
                    kind: 'function',
                    bindings: [
                      { name: 'count', value: '0', highlighted: true },
                      { name: 'inner', value: 'fn()' },
                    ],
                  },
                  {
                    id: 's-global',
                    title: 'Global Scope',
                    kind: 'global',
                    bindings: [{ name: 'fn', value: '<uninitialized>' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 9,
            consoleLogs: [],
            explanation: {
              en: '`outer()` returns `inner` and pops off `Call Stack`! Because `fn` still references `inner`, JS preserves `Closure (outer)` in heap memory!',
              fa: 'تابع `outer()` تمام و از پشته خارج می‌شود؛ اما چون `fn` به `inner` ارجاع دارد، اسکوپ `Closure (outer)` در حافظه زنده نگه داشته می‌شود!',
            },
            visual: {
              kind: 'closures',
              data: {
                callStack: [{ id: 'f-global', name: '<global>', line: 9 }],
                scopes: [
                  {
                    id: 's-outer',
                    title: 'Closure (outer)',
                    kind: 'closure',
                    preserved: true,
                    bindings: [{ name: 'count', value: '0', highlighted: true }],
                  },
                  {
                    id: 's-global',
                    title: 'Global Scope',
                    kind: 'global',
                    bindings: [{ name: 'fn', value: 'inner() [[Scopes]]' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: ['1'],
            explanation: {
              en: 'First `fn()` call pushes `inner()` on `Call Stack`, increments `count` inside `Closure (outer)` to `1`, and logs `1`.',
              fa: 'اولین فراخوانی `fn()` به متغیر `count` درون `Closure (outer)` دسترسی پیدا کرده، آن را `1` می‌کند و چاپ می‌نماید.',
            },
            visual: {
              kind: 'closures',
              data: {
                callStack: [
                  { id: 'f-inner1', name: 'fn() → inner()', line: 4 },
                  { id: 'f-global', name: '<global>', line: 10 },
                ],
                scopes: [
                  {
                    id: 's-outer',
                    title: 'Closure (outer)',
                    kind: 'closure',
                    preserved: true,
                    bindings: [{ name: 'count', value: '1', mutated: true, highlighted: true }],
                  },
                  {
                    id: 's-global',
                    title: 'Global Scope',
                    kind: 'global',
                    bindings: [{ name: 'fn', value: 'inner() [[Scopes]]' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: ['1', '2'],
            explanation: {
              en: 'Second `fn()` call reuses the SAME preserved `Closure (outer)`, updating `count` from `1` → `2` and logging `2`!',
              fa: 'دومین فراخوانی `fn()` از همان `Closure (outer)` قبلی استفاده می‌کند و مقدار `count` را به `2` می‌رساند!',
            },
            visual: {
              kind: 'closures',
              data: {
                callStack: [
                  { id: 'f-inner2', name: 'fn() → inner()', line: 5 },
                  { id: 'f-global', name: '<global>', line: 11 },
                ],
                scopes: [
                  {
                    id: 's-outer',
                    title: 'Closure (outer)',
                    kind: 'closure',
                    preserved: true,
                    bindings: [{ name: 'count', value: '2', mutated: true, highlighted: true }],
                  },
                  {
                    id: 's-global',
                    title: 'Global Scope',
                    kind: 'global',
                    bindings: [{ name: 'fn', value: 'inner() [[Scopes]]' }],
                  },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'A closure is created whenever a function remembers and accesses variables from its outer lexical scope even after the outer function has returned.',
        fa: 'وقتی یه تابع یادش می‌مونه توی کدوم محیط متولد شده و حتی بعد از اینکه تابع بیرونی کارش تموم شد باز هم به متغیرهای اون دسترسی داره، به این میگن `Closure`.',
      },
      howItWorks: [
        {
          en: 'Every function in JS stores an internal [[Environment]] link to the lexical scope where it was defined.',
          fa: 'هر تابع یه لینک نامرئی به محیطی که توش نوشته شده نگه می‌داره.',
        },
        {
          en: 'Variables referenced by surviving inner functions are kept in heap-allocated closure records rather than freed on stack pop.',
          fa: 'متغیرهایی که تابع داخلی لازمشون داره بعد از اتمام تابع والد پاک نمیشن و توی حافظه براش زنده می‌مونن.',
        },
      ],
      mistakes: [
        {
          title: { en: 'Stale closures in React hooks or loops with var', fa: 'دام متغیر قدیمی (Stale Closure) یا var توی حلقه' },
          problem: {
            en: 'Using var in a loop shares one outer binding across all callbacks.',
            fa: 'اگه توی حلقه از `var` استفاده کنی، همه کالبک‌ها سر یه متغیر مشترک دعوا می‌کنن و مقدار نهایی حلقه رو می‌بینن!',
          },
          fix: {
            en: 'Use let (per-iteration block binding) or pass parameters explicitly.',
            fa: 'به‌جاش از `let` استفاده کن که برای هر دور حلقه یه متغیر جدید و مجزا بسازه.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: {
            en: 'Do closures capture values by copy or live reference?',
            fa: 'Closure از متغیر کپی می‌گیره یا به خودش وصله؟',
          },
          answer: {
            en: 'Closures capture live variable bindings (references), so mutations inside or outside are visible across all closures sharing that scope.',
            fa: 'مستقیم به خود متغیر زنده وصله! پس هر تغییری روش بدی بقیه توابعِ هم‌اسکوپ هم همون مقدار جدید رو می‌بینن.',
          },
        },
      ],
      relatedSlugs: ['scope-chain', 'execution-context', 'garbage-collection', 'debounce-throttle'],
    },
  },
  {
    id: 'this-keyword',
    number: '06',
    slug: 'this-keyword',
    title: { en: 'this Keyword', fa: 'کلیدواژه this' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Just like the word "I" changes meaning depending on who is speaking, `this` inside a regular function depends on who called it (usually what is left of the dot). Arrow functions are the exception—they inherit `this` from the room where they were written.',
      fa: 'توی فارسی کلمه «من» بستگی داره کی داره حرف میزنه! کلیدواژه `this` هم توی تابع‌های معمولی بستگی داره *کی* و *چطور* تابع رو صدا زده (معمولاً اونی که سمت چپ نقطه‌ست)؛ ولی توابع Arrow `this` رو از اتاق بیرونیشون برمی‌دارن.',
    },
    summary: {
      en: 'Trace implicit, explicit (call/apply/bind), new constructor, and lexical arrow function binding rules at the call site.',
      fa: '۴ قانون اصلی `this` (نقطه، `call/apply/bind`، عملگر `new` و توابع Arrow) رو دقیقاً در لحظه فراخوانی ببین.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this',
    supportsSandbox: false,
    presets: [
      {
        id: 'this-rules',
        label: { en: '4 Binding Rules Compared', fa: 'مقایسه ۴ قانون اصلی this' },
        badge: 'rules',
        description: {
          en: 'See how the exact same method changes its this binding based on how it is called.',
          fa: 'ببینید چطور نحوه فراخوانی تابع (Call-Site) تعیین می‌کند `this` به کدام آبجکت اشاره کند.',
        },
        code: `const user = {
  name: "Ava",
  greet() { console.log(this.name); },
  arrow: () => console.log(this?.name),
};
const admin = { name: "Nima" };

user.greet();            // Implicit
user.greet.call(admin);  // Explicit
new (function(){ this.name = "Bot"; })(); // new
user.arrow();            // Lexical Arrow`,
        steps: [
          {
            activeLine: 8,
            consoleLogs: ['Ava'],
            explanation: {
              en: '**Implicit Binding**: `user.greet()` has `user` to the left of the dot → `this` binds to `user` (`"Ava"`).',
              fa: '**اتصال ضمنی (Implicit)**: در `user.greet()` آبجکت `user` سمت چپ نقطه است؛ پس `this` به `user` اشاره می‌کند.',
            },
            visual: {
              kind: 'this-keyword',
              data: {
                rule: 'implicit',
                ruleLabel: { en: 'Implicit Binding (obj.method())', fa: 'اتصال ضمنی (obj.method())' },
                callSite: 'user.greet()',
                boundTargetId: 'user',
                objects: [
                  { id: 'user', title: 'user', props: [{ key: 'name', value: '"Ava"' }], isTarget: true },
                  { id: 'admin', title: 'admin', props: [{ key: 'name', value: '"Nima"' }], isTarget: false },
                  { id: 'global', title: 'global / undefined', props: [{ key: 'name', value: 'undefined' }], isTarget: false },
                ],
              },
            },
          },
          {
            activeLine: 9,
            consoleLogs: ['Ava', 'Nima'],
            explanation: {
              en: '**Explicit Binding**: `.call(admin)` overrides the dot rule and forces `this` to point to `admin` (`"Nima"`).',
              fa: '**اتصال صریح (Explicit)**: متد `.call(admin)` قانون نقطه را لغو و `this` را مستقیماً به `admin` متصل می‌کند.',
            },
            visual: {
              kind: 'this-keyword',
              data: {
                rule: 'explicit',
                ruleLabel: { en: 'Explicit Binding (.call / .apply / .bind)', fa: 'اتصال صریح (.call / .apply / .bind)' },
                callSite: 'user.greet.call(admin)',
                boundTargetId: 'admin',
                objects: [
                  { id: 'user', title: 'user', props: [{ key: 'name', value: '"Ava"' }], isTarget: false },
                  { id: 'admin', title: 'admin', props: [{ key: 'name', value: '"Nima"' }], isTarget: true },
                  { id: 'global', title: 'global / undefined', props: [{ key: 'name', value: 'undefined' }], isTarget: false },
                ],
              },
            },
          },
          {
            activeLine: 10,
            consoleLogs: ['Ava', 'Nima'],
            explanation: {
              en: '**new Binding**: `new` allocates a fresh empty instance object and binds `this` to that brand-new instance.',
              fa: '**اتصال `new`**: عملگر `new` یک نمونه تازه می‌سازد و `this` را به همان نمونه جدید متصل می‌کند.',
            },
            visual: {
              kind: 'this-keyword',
              data: {
                rule: 'new',
                ruleLabel: { en: 'new Constructor Binding', fa: 'اتصال با عملگر new' },
                callSite: 'new Fn()',
                boundTargetId: 'instance',
                objects: [
                  { id: 'instance', title: 'new Instance {}', props: [{ key: 'name', value: '"Bot"' }], isTarget: true },
                  { id: 'user', title: 'user', props: [{ key: 'name', value: '"Ava"' }], isTarget: false },
                ],
              },
            },
          },
          {
            activeLine: 11,
            consoleLogs: ['Ava', 'Nima', 'undefined'],
            explanation: {
              en: '**Arrow Function**: arrows have NO own `this`; they inherit `this` lexically from the outer enclosing scope (`global/undefined`).',
              fa: '**تابع Arrow**: این توابع `this` اختصاصی ندارند و مقدار آن را از اسکوپ محل تعریف خود (اینجا سراسری) به ارث می‌برند.',
            },
            visual: {
              kind: 'this-keyword',
              data: {
                rule: 'arrow',
                ruleLabel: { en: 'Lexical Arrow Binding', fa: 'اتصال لغوی (Arrow Function)' },
                callSite: 'user.arrow()',
                boundTargetId: 'global',
                objects: [
                  { id: 'user', title: 'user (ignored!)', props: [{ key: 'name', value: '"Ava"' }], isTarget: false },
                  { id: 'global', title: 'Enclosing Global Scope', props: [{ key: 'name', value: 'undefined' }], isTarget: true },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'For regular functions, `this` is determined dynamically at the call site (how the function is called), whereas arrow functions capture `this` lexically from their surrounding scope.',
        fa: 'توی توابع معمولی، مقدار `this` توی لحظه‌ای مشخص میشه که تابع رو صدا می‌زنی؛ ولی توابع Arrow کلاً `this` مستقل ندارن و همون مقدار محیط بیرونیشون رو برمی‌دارن.',
      },
      howItWorks: [
        { en: '1. new binding (highest priority): binds `this` to the newly created object.', fa: '۱. عملگر `new` (بالاترین اولویت): `this` رو وصل می‌کنه به همون آبجکت جدیدی که تازه ساخته شد.' },
        { en: '2. Explicit binding: .call(), .apply(), .bind() set `this` explicitly.', fa: '۲. اتصال مستقیم: با `.call`، `.apply` و `.bind` خودت دستی می‌گی `this` کی باشه.' },
        { en: '3. Implicit binding: obj.fn() sets `this` to obj.', fa: '۳. قانون نقطه: توی `obj.fn()` هر کی سمت چپ نقطه‌ست (`obj`) میشه `this`.' },
        { en: '4. Default binding: bare fn() uses undefined in strict mode or window/globalThis.', fa: '۴. حالت پیش‌فرض: وقتی همینطوری بنویسی `fn()` توی حالت strict میشه `undefined`.' },
      ],
      mistakes: [
        {
          title: { en: 'Losing this when passing a method as a callback', fa: 'گم شدن this وقتی متد رو می‌دی دست setTimeout یا کلیک' },
          problem: {
            en: 'Passing setTimeout(user.greet, 0) detaches greet from user, falling back to global/undefined.',
            fa: 'اگه بنویسی `setTimeout(user.greet, 0)` تابع از `user` جدا میشه و وقتی تایمر اجرا میشه `this` دیگه `user` نیست!',
          },
          fix: {
            en: 'Wrap in an arrow () => user.greet() or bind explicitly with user.greet.bind(user).',
            fa: 'یا بپیچش توی یه Arrow مثل `() => user.greet()` یا قفلش کن با `user.greet.bind(user)`.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'Can .bind() or .call() change `this` inside an arrow function?', fa: 'آیا با `.call()` یا `.bind()` میشه `this` یه Arrow Function رو عوض کرد؟' },
          answer: {
            en: 'No! Arrow functions do not have their own `this` binding; .call/.apply/.bind first argument is ignored for `this`.',
            fa: 'نه! Arrow Function اصلاً `this` اختصاصی نداره و همیشه از اسکوپ والدش پیروی می‌کنه.',
          },
        },
      ],
      relatedSlugs: ['execution-context', 'closures', 'prototypal-inheritance'],
    },
  },
  {
    id: 'scope-chain',
    number: '07',
    slug: 'scope-chain',
    title: { en: 'Scope Chain', fa: 'زنجیره اسکوپ (Scope Chain)' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Finding a variable works like looking for a charger at home: first check your own desk (Block), if missing check the living room (Function), and finally the building lobby (Global). You can always look outward, never peek inside a closed room.',
      fa: 'پیدا کردن یه متغیر شبیه گشتن دنبال شارژر توی خونه‌ست: اول میز خودت (`Block`) رو می‌گردی، اگه نبود توی حال (`Function`) میپرسی و آخر سر انبار کل خونه (`Global`). همیشه از داخل به بیرون می‌گردیم، نه برعکس!',
    },
    summary: {
      en: 'Trace variable lookups step by step from inner block scopes up through function scopes to global scope.',
      fa: 'مسیر جستجوی متغیرها رو پله‌پله از داخل بلاک به سمت تابع بیرونی و اسکوپ سراسری دنبال کن.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/Scope',
    supportsSandbox: false,
    presets: [
      {
        id: 'scope-lookup',
        label: { en: 'Nested Block → Function → Global', fa: 'جستجو در بلاک، تابع و سراسری' },
        badge: 'lookup',
        description: {
          en: 'Watch JavaScript walk outward one scope link at a time to resolve variables.',
          fa: 'ببینید موتور چگونه برای پیدا کردن متغیر پله‌به‌پله به اسکوپ‌های بیرونی سر می‌زند.',
        },
        code: `const app = "Studio";

function outer() {
  const version = 2;
  if (true) {
    const local = "active";
    console.log(local, version, app);
  }
}

outer();`,
        steps: [
          {
            activeLine: 7,
            consoleLogs: [],
            explanation: {
              en: 'Inside `if` block: JS looks up `local` in the innermost **Block Scope** → immediate hit (`"active"`).',
              fa: 'درون بلاک `if`: جستجوی `local` در همان **Block Scope** درونی فوراً به نتیجه می‌رسد (`"active"`).',
            },
            visual: {
              kind: 'scope-chain',
              data: {
                callStack: [{ id: 'c1', name: 'outer() [if block]', line: 7 }],
                scopes: [
                  {
                    id: 'blk',
                    title: 'Block Scope (if)',
                    kind: 'block',
                    lookingUp: 'local',
                    found: 'local',
                    bindings: [{ name: 'local', value: '"active"', highlighted: true }],
                  },
                  {
                    id: 'fn',
                    title: 'outer() Function Scope',
                    kind: 'function',
                    bindings: [{ name: 'version', value: '2' }],
                  },
                  {
                    id: 'glb',
                    title: 'Global Scope',
                    kind: 'global',
                    bindings: [{ name: 'app', value: '"Studio"' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 7,
            consoleLogs: [],
            explanation: {
              en: 'Next, JS looks up `version`: misses Block Scope → walks outward to `outer() Function Scope` → found `2`!',
              fa: 'برای `version`: در بلاک پیدا نمی‌شود → یک پله بیرون می‌رود و در `outer() Function Scope` مقدار `2` را می‌یابد.',
            },
            visual: {
              kind: 'scope-chain',
              data: {
                callStack: [{ id: 'c1', name: 'outer() [if block]', line: 7 }],
                scopes: [
                  {
                    id: 'blk',
                    title: 'Block Scope (if)',
                    kind: 'block',
                    lookingUp: 'version',
                    bindings: [{ name: 'local', value: '"active"' }],
                  },
                  {
                    id: 'fn',
                    title: 'outer() Function Scope',
                    kind: 'function',
                    lookingUp: 'version',
                    found: 'version',
                    bindings: [{ name: 'version', value: '2', highlighted: true }],
                  },
                  {
                    id: 'glb',
                    title: 'Global Scope',
                    kind: 'global',
                    bindings: [{ name: 'app', value: '"Studio"' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 7,
            consoleLogs: ['active 2 Studio'],
            explanation: {
              en: 'Finally, `app` misses Block & Function scopes → reaches `Global Scope` → finds `"Studio"` and logs `"active 2 Studio"`.',
              fa: 'در نهایت `app` پس از عبور از بلاک و تابع، در `Global Scope` پیدا شده و خروجی چاپ می‌شود.',
            },
            visual: {
              kind: 'scope-chain',
              data: {
                callStack: [{ id: 'c1', name: 'outer() [if block]', line: 7 }],
                scopes: [
                  {
                    id: 'blk',
                    title: 'Block Scope (if)',
                    kind: 'block',
                    lookingUp: 'app',
                    bindings: [{ name: 'local', value: '"active"' }],
                  },
                  {
                    id: 'fn',
                    title: 'outer() Function Scope',
                    kind: 'function',
                    lookingUp: 'app',
                    bindings: [{ name: 'version', value: '2' }],
                  },
                  {
                    id: 'glb',
                    title: 'Global Scope',
                    kind: 'global',
                    lookingUp: 'app',
                    found: 'app',
                    bindings: [{ name: 'app', value: '"Studio"', highlighted: true }],
                  },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'The Scope Chain is the hierarchy of Lexical Environments that JavaScript traverses from innermost to outermost whenever resolving an identifier.',
        fa: 'زنجیره اسکوپ یعنی یه نردبون از اتاق‌های تو در تو که موتور جاوااسکریپت هر بار اسم یه متغیر رو می‌شنوه از داخلی‌ترین اتاق شروع می‌کنه و میره بالا تا پیداش کنه.',
      },
      howItWorks: [
        { en: 'Lookups always start at the current active scope and move outward via [[Outer]].', fa: 'جستجو همیشه از همین جایی که الان هستیم شروع میشه و پله‌پله میره به بیرون (`[[Outer]]`).' },
        { en: 'Scope is lexical (based on where code is written), not dynamic (where it is called).', fa: 'اینکه کدوم اتاق والد محسوب میشه موقع نوشتن کد مشخص میشه، نه موقع صدا زدنش!' },
        { en: 'If the Global Scope is reached without finding the identifier, JS throws ReferenceError.', fa: 'اگه تا بالاترین طبقه (`Global`) رفت و بازم پیداش نکرد، خطای `ReferenceError` میده.' },
      ],
      mistakes: [
        {
          title: { en: 'Accidental global leaks & variable shadowing', fa: 'هم‌نامی ناخواسته (Shadowing) بین دو متغیر' },
          problem: {
            en: 'Re-declaring a variable with the same name in an inner scope shadows the outer one, hiding updates.',
            fa: 'اگه توی اسکوپ داخلی دوباره یه متغیر هم‌نام بیرون بسازی، متغیر بیرونی قایم میشه و ممکنه اشتباه کنی کدوم رو عوض کردی!',
          },
          fix: {
            en: 'Use descriptive distinct variable names and strict mode (`"use strict"`).',
            fa: 'اسم‌های واضح و متفاوت انتخاب کن و از `strict mode` استفاده کن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'Can an outer scope access variables declared inside an inner scope?', fa: 'آیا از اسکوپ بیرون میشه به متغیرهای داخل دسترسی داشت؟' },
          answer: {
            en: 'No. The Scope Chain lookup only traverses one-way from inner to outer.',
            fa: 'نه! مسیر نگاه کردن یک‌طرفه‌ست: فقط از داخل به بیرون دید داریم.',
          },
        },
      ],
      relatedSlugs: ['closures', 'hoisting', 'execution-context'],
    },
  },
];
