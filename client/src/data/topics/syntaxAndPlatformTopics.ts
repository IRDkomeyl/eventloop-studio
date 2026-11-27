import type { JsTopicDefinition } from './types';

export const SYNTAX_AND_PLATFORM_TOPICS: JsTopicDefinition[] = [
  {
    id: 'type-coercion',
    number: '08',
    slug: 'type-coercion',
    title: { en: 'Type Coercion', fa: 'تبدیل نوع ضمنی (Type Coercion)' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'JavaScript tries to be helpful (sometimes too helpful!) when you mix different kinds of values—like a word "5" and a number 2. Depending on the operator, it quietly converts types behind the scenes (== converts, while === never guesses).',
      fa: 'جاوااسکریپت بعضی وقت‌ها بیش از حد دل‌سوزه و وقتی دو نوع داده متفاوت رو کنار هم می‌ذاری (مثلاً متن `"5"` و عدد `2`) خودش سعی می‌کنه یکی رو تبدیل کنه تا کار راه بیفته! عملگر `==` کلی حدس میزنه، ولی `===` بدون تعارف دقیقاً هم نوع و هم مقدار رو چک می‌کنه.',
    },
    summary: {
      en: 'Compare == vs ===, step through ToPrimitive & ToNumber conversions, explore truthy/falsy values, and decode edge cases like [] == ![].',
      fa: 'ببین تفاوت `==` و `===` چیه، چرا `[] == ![]` درست از آب درمیاد و چطور مقادیر پشت صحنه تبدیل میشن.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Glossary/Type_coercion',
    supportsSandbox: false,
    presets: [
      {
        id: 'coercion-array-bang',
        label: { en: 'Why [] == ![] is true', fa: 'چرا [] == ![] برابر true است؟' },
        badge: '== vs ===',
        description: {
          en: 'Step through the ECMAScript Abstract Equality algorithm stage by stage.',
          fa: 'مراحل دقیق الگوریتم Abstract Equality برای مقایسه `[] == ![]` را گام‌به‌گام دنبال کنید.',
        },
        code: `console.log([] == ![]);   // true!
console.log([] === ![]);  // false
console.log("5" - 2);     // 3
console.log("5" + 2);     // "52"`,
        steps: [
          {
            activeLine: 1,
            consoleLogs: [],
            explanation: {
              en: 'Evaluating `[] == ![]`: first, logical NOT `![]` coerces truthy object `[]` → `false`!',
              fa: 'ابتدا عملگر `!` سمت راست (`![]`) اجرا می‌شود: چون `[]` یک آبجکت Truthy است، `![]` به `false` تبدیل می‌شود.',
            },
            visual: {
              kind: 'type-coercion',
              data: {
                leftExpr: '[]',
                leftType: 'object',
                operator: '==',
                rightExpr: '![]',
                rightType: 'boolean',
                pipeline: [
                  { stage: '1. Logical NOT', from: '![]', to: 'false', note: { en: 'Objects are always truthy → !true = false', fa: 'تمام آبجکت‌ها truthy هستند ← نقیض آن false می‌شود' } },
                ],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: [],
            explanation: {
              en: 'Comparing `[] == false`: Abstract Equality converts boolean `false` → `Number(false)` = `0`.',
              fa: 'در مقایسه با Boolean، قوانین `==` مقدار `false` را با `ToNumber` به `0` تبدیل می‌کنند.',
            },
            visual: {
              kind: 'type-coercion',
              data: {
                leftExpr: '[]',
                leftType: 'object',
                operator: '==',
                rightExpr: '0',
                rightType: 'number',
                pipeline: [
                  { stage: '1. Logical NOT', from: '![]', to: 'false', note: { en: 'Boolean false', fa: 'مقدار false' } },
                  { stage: '2. ToNumber', from: 'false', to: '0', note: { en: '== coerces boolean to number', fa: 'عملگر == مقدار بولی را به عدد تبدیل می‌کند' } },
                ],
              },
            },
          },
          {
            activeLine: 1,
            consoleLogs: ['true'],
            explanation: {
              en: 'Now `[] == 0`: JS runs `ToPrimitive([])` → `""`, then `ToNumber("")` → `0`. Finally `0 == 0` is `true`!',
              fa: 'حالا `[] == 0`: آرایه `[]` با `ToPrimitive` به `""` و سپس با `ToNumber` به `0` تبدیل می‌شود؛ پس `0 == 0` برابر `true` است!',
            },
            visual: {
              kind: 'type-coercion',
              data: {
                leftExpr: '0',
                leftType: 'number',
                operator: '==',
                rightExpr: '0',
                rightType: 'number',
                result: 'true',
                truthy: true,
                pipeline: [
                  { stage: '1. Logical NOT', from: '![]', to: 'false', note: { en: 'RHS evaluated', fa: 'ارزیابی سمت راست' } },
                  { stage: '2. ToNumber(RHS)', from: 'false', to: '0', note: { en: 'false → 0', fa: 'تبدیل بولی به عدد' } },
                  { stage: '3. ToPrimitive(LHS)', from: '[]', to: '""', note: { en: '[].toString() → ""', fa: 'تبدیل آرایه خالی به رشته خالی' } },
                  { stage: '4. ToNumber("")', from: '""', to: '0', note: { en: '0 == 0 → true!', fa: 'مقایسه نهایی 0 == 0 ← true!' } },
                ],
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: ['true', 'false', '3', '52'],
            explanation: {
              en: 'Strict `===` checks types without coercion (`object !== boolean` → `false`). Meanwhile `-` forces numbers (`3`), while `+` favors string concatenation (`"52"`).',
              fa: 'عملگر `===` بدون تبدیل نوع مقایسه می‌کند (`false`). عملگر `-` همیشه عدد می‌سازد (`3`) ولی `+` با وجود رشته الحاق انجام می‌دهد (`"52"`).',
            },
            visual: {
              kind: 'type-coercion',
              data: {
                leftExpr: '"5"',
                leftType: 'string',
                operator: '+',
                rightExpr: '2',
                rightType: 'number',
                result: '"52"',
                pipeline: [
                  { stage: 'String Concat', from: '"5" + 2', to: '"52"', note: { en: 'If either side is string, + converts other to string', fa: 'اگر یک طرف رشته باشد، عملگر + هر دو را به رشته الحاق می‌کند' } },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Type Coercion is JavaScript’s implicit conversion of values from one type to another (e.g., string, number, boolean) during operators like ==, +, -, or if conditions.',
        fa: 'تبدیل نوع ضمنی یعنی وقتی دو نوع داده متفاوت رو با عملگرهایی مثل `==`، `+` یا `-` کنار هم می‌ذاری، جاوااسکریپت خودش پشت صحنه جنس یکیشون رو عوض می‌کنه.',
      },
      howItWorks: [
        { en: 'Falsy values in JS are strictly these 8: false, 0, -0, 0n, "", null, undefined, and NaN.', fa: 'تو کل جاوااسکریپت فقط این ۸ مقدار توی شرط `if` غلط حساب میشن (`Falsy`): `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN`.' },
        { en: 'Strict equality `===` never performs coercion; loose `==` coerces mismatched types.', fa: 'عملگر `===` اصلاً تبدیل نوع نمی‌کنه، اما `==` سعی می‌کنه دو طرف رو به هم تبدیل کنه.' },
      ],
      mistakes: [
        {
          title: { en: 'Using == instead of ===', fa: 'استفاده از == به جای ===' },
          problem: {
            en: 'Loose equality yields surprising matches like `"" == 0` and `" \\n " == 0` being true.',
            fa: 'مقایسه `==` نتیجه‌های عجیبی میده، مثلاً `"" == 0` رو `true` حساب می‌کنه!',
          },
          fix: {
            en: 'Default to `===` and explicit `Number()`, `String()`, or `Boolean()` conversions.',
            fa: 'همیشه از `===` استفاده کن و اگه تبدیل لازم داری صریح بنویس `Number()` یا `Boolean()`.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'What is `typeof null` and why?', fa: 'خروجی `typeof null` چیه و چرا؟' },
          answer: {
            en: '`"object"` — a historical bug from the very first 1995 JavaScript implementation kept for backward compatibility.',
            fa: 'مقدار `"object"`! یه باگ قدیمی از سال ۱۹۹۵ که برای اینکه سایت‌های قدیمی نشکنن تا امروز نگهش داشتن.',
          },
        },
      ],
      relatedSlugs: ['destructuring', 'reference-value'],
    },
  },
  {
    id: 'destructuring',
    number: '09',
    slug: 'destructuring',
    title: { en: 'Destructuring', fa: 'بازکردن ساختار (Destructuring)' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'Instead of unpacking a moving box item by item (const name = user.name; const city = user.city;), destructuring lets you reach into an object or array and grab just the pieces you need in one clean line.',
      fa: 'به جای اینکه یه جعبه اسباب‌کشی رو دونه دونه باز کنی و هر بار بنویسی `user.name` و `user.city`، با `Destructuring` توی یک خط دقیقاً همون تکه‌هایی که میخوای رو از توی آبجکت یا آرایه برمی‌داری و می‌ذاری توی متغیرهای تمیز.',
    },
    summary: {
      en: 'Unpack arrays by position and objects by key, apply default values, rename variables, and destructure nested structures cleanly.',
      fa: 'مقادیر آرایه رو بر اساس ترتیب و آبجکت رو بر اساس اسم کلید بکش بیرون، براشون مقدار پیش‌فرض بذار و اسمشون رو عوض کن.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring_assignment',
    supportsSandbox: false,
    presets: [
      {
        id: 'destr-object-nested',
        label: { en: 'Object Renaming, Defaults & Nested', fa: 'تغییر نام، پیش‌فرض و تودرتو در آبجکت' },
        badge: 'object',
        description: {
          en: 'Watch keys map into renamed local variables and defaults trigger only on undefined.',
          fa: 'ببینید کلیدهای آبجکت چطور استخراج و تغییر نام داده می‌شوند و مقدار پیش‌فرض چه زمانی فعال می‌شود.',
        },
        code: `const user = {
  name: "Dara",
  address: { city: "Tehran" },
};

const {
  name: fullName,
  role = "Engineer",
  address: { city },
} = user;

console.log(fullName, role, city);`,
        steps: [
          {
            activeLine: 7,
            consoleLogs: [],
            explanation: {
              en: '`name: fullName` extracts `user.name` (`"Dara"`) and binds it to a local variable named `fullName` (NOT `name`).',
              fa: 'الگوی `name: fullName` مقدار کلید `name` را گرفته و درون متغیری به نام `fullName` می‌ریزد.',
            },
            visual: {
              kind: 'destructuring',
              data: {
                mode: 'destructuring',
                sourceLabel: 'user Object',
                sourceItems: [
                  { id: 's-name', label: 'name', value: '"Dara"', state: 'active' },
                  { id: 's-role', label: 'role', value: '<missing → undefined>', state: 'idle' },
                  { id: 's-city', label: 'address.city', value: '"Tehran"', state: 'idle' },
                ],
                targetItems: [
                  { id: 't-name', name: 'fullName', value: '"Dara"', justBound: true },
                ],
              },
            },
          },
          {
            activeLine: 8,
            consoleLogs: [],
            explanation: {
              en: '`user.role` is `undefined` → the default value `"Engineer"` kicks in and binds `role = "Engineer"`.',
              fa: 'کلید `role` در `user` وجود ندارد (`undefined`)؛ پس مقدار پیش‌فرض `"Engineer"` جایگزین می‌شود.',
            },
            visual: {
              kind: 'destructuring',
              data: {
                mode: 'destructuring',
                sourceLabel: 'user Object',
                sourceItems: [
                  { id: 's-name', label: 'name', value: '"Dara"', state: 'consumed' },
                  { id: 's-role', label: 'role', value: 'undefined → default!', state: 'defaulted' },
                  { id: 's-city', label: 'address.city', value: '"Tehran"', state: 'idle' },
                ],
                targetItems: [
                  { id: 't-name', name: 'fullName', value: '"Dara"' },
                  { id: 't-role', name: 'role', value: '"Engineer"', justBound: true },
                ],
              },
            },
          },
          {
            activeLine: 12,
            consoleLogs: ['Dara Engineer Tehran'],
            explanation: {
              en: 'Nested pattern `address: { city }` drills into `user.address` and extracts `city = "Tehran"`.',
              fa: 'الگوی تودرتو `address: { city }` وارد `user.address` شده و متغیر `city = "Tehran"` را می‌سازد.',
            },
            visual: {
              kind: 'destructuring',
              data: {
                mode: 'destructuring',
                sourceLabel: 'user Object',
                sourceItems: [
                  { id: 's-name', label: 'name', value: '"Dara"', state: 'consumed' },
                  { id: 's-role', label: 'role', value: 'defaulted', state: 'defaulted' },
                  { id: 's-city', label: 'address.city', value: '"Tehran"', state: 'active' },
                ],
                targetItems: [
                  { id: 't-name', name: 'fullName', value: '"Dara"' },
                  { id: 't-role', name: 'role', value: '"Engineer"' },
                  { id: 't-city', name: 'city', value: '"Tehran"', justBound: true },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Destructuring assignment is concise JavaScript syntax to unpack values from arrays or properties from objects directly into distinct variables.',
        fa: 'به زبان ساده، `Destructuring` یه میان‌بر خیلی تمیز برای بیرون کشیدن مقادیر از توی آرایه‌ها و آبجکت‌ها و ریختنشون توی متغیرهای مجزاست.',
      },
      howItWorks: [
        { en: 'Array destructuring matches strictly by index position (`[first, , third]`).', fa: 'توی آرایه همه چیز بر اساس جایگاه و ردیفه (`[first, , third]`).' },
        { en: 'Default values (`= val`) activate ONLY when the extracted property is strictly `undefined` (NOT `null` or `0`).', fa: 'مقدار پیش‌فرض (`= val`) فقط وقتی روشن میشه که اون کلید دقیقاً `undefined` باشه (نه `null` یا `0`).' },
      ],
      mistakes: [
        {
          title: { en: 'Destructuring a null nested object throws TypeError', fa: 'خطای TypeError وقتی مقدار تودرتو null باشه' },
          problem: {
            en: 'Writing `const { address: { city } = {} } = user` still crashes if `user.address` is `null`.',
            fa: 'اگه `user.address` مقدارش `null` باشه، مقدار پیش‌فرض `= {}` به کار نمیاد و برنامه خطا میده!',
          },
          fix: {
            en: 'Guard nullish nested objects with optional chaining (`user?.address?.city ?? "Default"`).',
            fa: 'وقتی مطمئن نیستی `null` نیست، از `?.` و `??` استفاده کن: `user?.address?.city ?? "Default"`.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'What happens if you write `const { x = 10 } = { x: null }`?', fa: 'اگه بنویسیم `const { x = 10 } = { x: null }` مقدار `x` چی میشه؟' },
          answer: {
            en: '`x` becomes `null`, because default destructuring values trigger only on `undefined`.',
            fa: 'مقدار `x` همون `null` میمونه، چون مقدار پیش‌فرض فقط برای `undefined` فعال میشه.',
          },
        },
      ],
      relatedSlugs: ['spread-rest', 'type-coercion'],
    },
  },
  {
    id: 'spread-rest',
    number: '10',
    slug: 'spread-rest',
    title: { en: 'Spread & Rest', fa: 'عملگرهای Spread و Rest (...)' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'The exact same three dots (...) do two opposite jobs depending on placement: on the outside (Spread) they pour items out of a bag onto a table; inside parameters or patterns (Rest) they sweep all leftovers into one bag.',
      fa: 'همین سه نقطه ساده (`...`) بسته به جاش دو کار برعکس می‌کنه: یه جا مثل خالی کردن سبد (`Spread`) همه آیتم‌ها رو می‌ریزه روی میز؛ یه جای دیگه مثل جارو (`Rest`) هر چی اضافه اومده رو جمع می‌کنه توی یه لیست.',
    },
    summary: {
      en: 'Watch ... spread expand iterables and objects while ... rest gathers trailing arguments or remaining items into an array/object.',
      fa: 'ببین چطور `...` یه جا مثل `Spread` داده رو باز می‌کنه و جای دیگه مثل `Rest` بقیه مقادیر رو جمع می‌کنه.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax',
    supportsSandbox: false,
    presets: [
      {
        id: 'sr-expand-collect',
        label: { en: 'Expand (Spread) vs Collect (Rest)', fa: 'باز کردن (Spread) در برابر جمع‌آوری (Rest)' },
        badge: '...',
        description: {
          en: 'Same `...` syntax, opposite directions: unpack elements outward or pack remaining ones inward.',
          fa: 'همان علامت `...` با دو عملکرد معکوس: پخش کردن عناصر یا بسته‌بندی باقی‌مانده‌ها.',
        },
        code: `const nums = [10, 20];
const combined = [5, ...nums, 30];

function logTeam(lead, ...members) {
  console.log(lead, members);
}
logTeam(...["Sara", "Omid", "Raha"]);`,
        steps: [
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: '**Spread (`...nums`)**: expands `[10, 20]` element-by-element into `[5, 10, 20, 30]` without mutating `nums`.',
              fa: '**عملگر Spread (`...nums`)**: عناصر `[10, 20]` را دانه‌دانه باز کرده و آرایه جدید `[5, 10, 20, 30]` را می‌سازد.',
            },
            visual: {
              kind: 'spread-rest',
              data: {
                mode: 'spread-rest',
                sourceLabel: 'Spread: [5, ...nums, 30]',
                sourceItems: [
                  { id: 'a0', label: 'literal', value: '5', state: 'consumed' },
                  { id: 'a1', label: 'nums[0]', value: '10', state: 'active' },
                  { id: 'a2', label: 'nums[1]', value: '20', state: 'active' },
                  { id: 'a3', label: 'literal', value: '30', state: 'consumed' },
                ],
                targetItems: [
                  { id: 't1', name: 'combined', value: '[5, 10, 20, 30]', justBound: true },
                ],
              },
            },
          },
          {
            activeLine: 7,
            consoleLogs: ['Sara ["Omid", "Raha"]'],
            explanation: {
              en: '**Rest (`...members`)**: first argument `"Sara"` binds to `lead`, and Rest collects all remaining arguments into `members = ["Omid", "Raha"]`.',
              fa: '**عملگر Rest (`...members`)**: آرگومان اول به `lead` می‌رود و بقیه آرگومان‌ها در آرایه `members = ["Omid", "Raha"]` جمع می‌شوند.',
            },
            visual: {
              kind: 'spread-rest',
              data: {
                mode: 'spread-rest',
                sourceLabel: 'Arguments → logTeam(lead, ...members)',
                sourceItems: [
                  { id: 'p0', label: 'arg[0]', value: '"Sara"', state: 'consumed' },
                  { id: 'p1', label: 'arg[1]', value: '"Omid"', state: 'active' },
                  { id: 'p2', label: 'arg[2]', value: '"Raha"', state: 'active' },
                ],
                targetItems: [
                  { id: 'r0', name: 'lead', value: '"Sara"' },
                  { id: 'r1', name: '...members', value: '["Omid", "Raha"]', isRest: true, justBound: true },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Spread expands an iterable or object properties into individual elements/entries; Rest collects multiple remaining arguments or properties into a single array or object.',
        fa: 'عملگر `Spread` یه لیست یا آبجکت رو دونه دونه باز می‌کنه، ولی `Rest` برعکس، بقیه آیتم‌های اضافی رو جمع می‌کنه توی یه آرایه یا آبجکت جدید.',
      },
      howItWorks: [
        { en: 'Spread appears on the right-hand side or inside call arguments (`fn(...arr)`).', fa: 'از `Spread` موقع ساختن آرایه/آبجکت جدید یا پاس دادن آرگومان به تابع استفاده میشه.' },
        { en: 'Rest must ALWAYS be the last element in parameter lists or destructuring patterns.', fa: 'پارامتر `Rest` همیشه باید آخرین نفر توی لیست پارامترها یا الگو باشه.' },
      ],
      mistakes: [
        {
          title: { en: 'Assuming `{ ...obj }` does a deep clone', fa: 'فکر کردن به اینکه { ...obj } کپی عمیق می‌گیره' },
          problem: {
            en: 'Nested objects inside `{ ...obj }` still share the same heap references.',
            fa: 'تو `{ ...obj }` فقط لایه رویی کپی میشه و آبجکت‌های تو در تو هنوز آدرسشون مشترکه!',
          },
          fix: {
            en: 'Use `structuredClone(obj)` when you need deep immutability.',
            fa: 'برای کپی عمیق و کامل از `structuredClone(obj)` استفاده کن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'How do rest parameters improve over the legacy `arguments` object?', fa: 'مزیت `...rest` نسبت به `arguments` قدیمی چیه؟' },
          answer: {
            en: 'Rest parameters produce a real `Array` (with `.map`, `.reduce`) and work in arrow functions, whereas `arguments` is array-like and unavailable in arrows.',
            fa: 'چون `...rest` یه آرایه واقعی (`Array`) با متدهای `.map` و `.reduce` بهت میده و توی Arrow Functionها هم کار می‌کنه.',
          },
        },
      ],
      relatedSlugs: ['destructuring', 'reference-value'],
    },
  },
  {
    id: 'event-delegation',
    number: '16',
    slug: 'event-delegation',
    title: { en: 'Event Delegation', fa: 'تفویض رویداد (Event Delegation)' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'Instead of hiring 100 security guards for 100 buttons in a list, put ONE smart receptionist at the list entrance (<ul>). When any button gets clicked, the signal bubbles upward and the receptionist checks e.target to see which button fired.',
      fa: 'به جای اینکه برای ۱۰۰ تا دکمه توی یه لیست، ۱۰۰ تا نگهبان جدا بذاری، یه نگهبان باهوش میذاری دم درِ کل لیست (`<ul>`)! وقتی هر دکمه‌ای کلیک میشه، خبر کلیک مثل حباب میاد بالا و نگهبان والد از روی `e.target` می‌فهمه کدوم دکمه بوده.',
    },
    summary: {
      en: 'Visualize DOM event propagation across Capture, Target, and Bubble phases, stopPropagation, and single-parent Delegation.',
      fa: 'مسیر رفت‌وبرگشت کلیک در صفحه (`Capture`، `Target` و `Bubble`) و ترفند بهینه تفویض رویداد به والد رو ببین.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling',
    supportsSandbox: false,
    presets: [
      {
        id: 'dom-bubble-delegation',
        label: { en: 'Capture → Target → Bubble Delegation', fa: 'فازهای Capture، Target و Bubble' },
        badge: 'DOM flow',
        description: {
          en: 'Click <button> and watch the event travel down to target and bubble up to ul#list.',
          fa: 'با کلیک روی `<button>` مسیر رفت و برگشت رویداد تا شنونده والد `ul#list` را ببینید.',
        },
        code: `// One listener handles 100 buttons!
list.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) console.log("Clicked:", btn.textContent);
});
// User clicks <button>Delete</button>`,
        steps: [
          {
            activeLine: 6,
            consoleLogs: [],
            explanation: {
              en: '**Phase 1 (Capture)**: Click event travels top-down from `document` → `div#app` → `ul#list` → `li.item` toward `<button>`.',
              fa: '**فاز ۱ (Capture)**: رویداد از بالاترین گره (`document`) به سمت پایین و مقصد (`<button>`) حرکت می‌کند.',
            },
            visual: {
              kind: 'event-delegation',
              data: {
                phase: 'capture',
                eventType: 'click',
                targetId: 'btn',
                nodes: [
                  { id: 'doc', tag: 'document', label: 'Document Root', active: true },
                  { id: 'ul', tag: 'ul#list', label: 'Delegated Parent', hasBubbleListener: true, active: true },
                  { id: 'li', tag: 'li.item', label: 'List Row' },
                  { id: 'btn', tag: 'button', label: 'Target <button>Delete</button>' },
                ],
              },
            },
          },
          {
            activeLine: 6,
            consoleLogs: [],
            explanation: {
              en: '**Phase 2 (Target)**: Event arrives directly at `<button>` (`e.target` is `<button>`).',
              fa: '**فاز ۲ (Target)**: رویداد به خود هدف اصلی یعنی `<button>` می‌رسد (`e.target === <button>`).',
            },
            visual: {
              kind: 'event-delegation',
              data: {
                phase: 'target',
                eventType: 'click',
                targetId: 'btn',
                nodes: [
                  { id: 'doc', tag: 'document', label: 'Document Root' },
                  { id: 'ul', tag: 'ul#list', label: 'Delegated Parent', hasBubbleListener: true },
                  { id: 'li', tag: 'li.item', label: 'List Row' },
                  { id: 'btn', tag: 'button', label: 'Target <button>Delete</button>', active: true },
                ],
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: ['Clicked: Delete'],
            explanation: {
              en: '**Phase 3 (Bubble)**: Event bubbles up through `li.item` → hits `ul#list`’s single delegated listener, which inspects `e.target.closest("button")` and runs!',
              fa: '**فاز ۳ (Bubble)**: رویداد به بالا برمی‌گردد و به شنونده واحد روی `ul#list` می‌رسد؛ متد `closest("button")` دکمه را تشخیص داده و کالبک اجرا می‌شود!',
            },
            visual: {
              kind: 'event-delegation',
              data: {
                phase: 'bubble',
                eventType: 'click',
                targetId: 'btn',
                nodes: [
                  { id: 'doc', tag: 'document', label: 'Document Root' },
                  { id: 'ul', tag: 'ul#list', label: 'Delegated Parent', hasBubbleListener: true, active: true, fired: true },
                  { id: 'li', tag: 'li.item', label: 'List Row', active: true },
                  { id: 'btn', tag: 'button', label: 'Target <button>Delete</button>' },
                ],
              },
            },
          },
        ],
      },
      {
        id: 'dom-stop-propagation',
        label: { en: 'e.stopPropagation() Barrier', fa: 'توقف انتشار با stopPropagation' },
        badge: 'stop',
        description: {
          en: 'See how calling stopPropagation on li blocks the event from reaching parent listeners.',
          fa: 'ببینید فراخوانی `stopPropagation()` چطور جلوی رسیدن رویداد به عناصر والد را می‌گیرد.',
        },
        code: `li.addEventListener("click", (e) => {
  e.stopPropagation();
  console.log("Stopped at <li>");
});
ul.addEventListener("click", () => console.log("Never runs!"));`,
        steps: [
          {
            activeLine: 2,
            consoleLogs: ['Stopped at <li>'],
            explanation: {
              en: 'Event bubbles from `<button>` into `<li>`, hits `e.stopPropagation()`, and halts immediately — `<ul>` never receives it.',
              fa: 'رویداد پس از رسیدن به `<li>` با `e.stopPropagation()` متوقف می‌شود و هرگز به شنونده `<ul>` نمی‌رسد.',
            },
            visual: {
              kind: 'event-delegation',
              data: {
                phase: 'stopped',
                eventType: 'click',
                targetId: 'btn',
                stoppedAt: 'li',
                nodes: [
                  { id: 'doc', tag: 'document', label: 'Document Root' },
                  { id: 'ul', tag: 'ul#list', label: 'Parent Listener (Blocked)', hasBubbleListener: true },
                  { id: 'li', tag: 'li.item', label: 'stopPropagation()', hasBubbleListener: true, active: true, fired: true },
                  { id: 'btn', tag: 'button', label: 'Target <button>' },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Event Delegation leverages DOM Event Bubbling by attaching one single listener on a parent ancestor instead of hundreds of individual listeners on child elements.',
        fa: 'الگوی Event Delegation از بالا اومدن رویدادها (`Bubbling`) استفاده می‌کنه تا به جای گذاشتن صدتا شنونده روی تک‌تک دکمه‌ها، یه شنونده هوشمند بذاری روی والد مشترک.',
      },
      howItWorks: [
        { en: 'Events flow in 3 phases: Capture (root → target), Target, and Bubble (target → root).', fa: 'رویداد ۳ مرحله داره: `Capture` (از بالا به پایین)، `Target` (رسیدن به هدف) و `Bubble` (برگشتن به سمت بالا).' },
        { en: 'Use `e.target.closest(selector)` so nested icons inside buttons still match cleanly.', fa: 'با `e.target.closest(selector)` حتی اگه کاربر روی آیکون داخل دکمه کلیک کنه، خود دکمه رو درست پیدا می‌کنی.' },
      ],
      mistakes: [
        {
          title: { en: 'Checking e.target instead of e.target.closest() or confusing with e.currentTarget', fa: 'اشتباه گرفتن e.target با e.currentTarget' },
          problem: {
            en: '`e.target` is the deepest clicked child (like an `<span>` icon inside a button), not necessarily the element with the listener (`e.currentTarget`).',
            fa: 'مقدار `e.target` درونی‌ترین چیزیه که کلیک شده (مثلاً یه آیکون داخل دکمه)، نه همیشه خود دکمه!',
          },
          fix: {
            en: 'Match targets reliably via `e.target.closest("button")` and verify it stays inside `e.currentTarget`.',
            fa: 'همیشه با `e.target.closest(...)` المان اصلی رو پیدا کن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'What is the difference between `e.target` and `e.currentTarget`?', fa: 'تفاوت `e.target` و `e.currentTarget` چیه؟' },
          answer: {
            en: '`e.target` is the element that originally triggered the event; `e.currentTarget` is the element whose listener is currently executing.',
            fa: '`e.target` جاییه که روش کلیک شده، ولی `e.currentTarget` المانیه که شنونده رویداد رویش نصبه و داره اجرا میشه.',
          },
        },
      ],
      relatedSlugs: ['debounce-throttle', 'event-loop'],
    },
  },
  {
    id: 'modules-imports',
    number: '17',
    slug: 'modules-imports',
    title: { en: 'Modules & Imports', fa: 'ماژول‌های ES و Importها' },
    difficulty: 'intermediate',
    plainIntro: {
      en: 'Splitting a big app into module files works like workshops linked by live intercoms: when counter.js exports count, main.js does not get a frozen photocopy—it gets a live read-only window directly into counter.js.',
      fa: 'وقتی یه پروژه بزرگ رو به چند فایل تقسیم می‌کنی، فایل‌ها با خط زنده به هم وصل میشن: اگه `counter.js` متغیری رو `export` کنه، `main.js` یه عکس خشک و ثابت نمی‌گیره؛ یه پنجره زنده و فقط‌خواندنی به همون متغیر اصلی داره!',
    },
    summary: {
      en: 'Watch ES modules build the dependency graph, create live read-only bindings (NOT value copies), and resolve circular imports.',
      fa: 'ببین ماژول‌های ES چطور گراف وابستگی می‌سازن، اتصال زنده (`Live Binding`) برقرار می‌کنن و فایل‌ها رو به ترتیب اجرا می‌کنن.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules',
    supportsSandbox: false,
    presets: [
      {
        id: 'esm-live-bindings',
        label: { en: '3 Phases & Live Export Bindings', fa: '۳ فاز اجرا و Live Binding در ES Modules' },
        badge: 'ESM',
        description: {
          en: 'See why importing `count` reflects mutations done inside counter.js automatically.',
          fa: 'ببینید چرا تغییر `count` داخل `counter.js` خودکار در `main.js` دیده می‌شود.',
        },
        code: `// counter.js
export let count = 0;
export function inc() { count++; }

// main.js
import { count, inc } from './counter.js';
console.log(count); // 0
inc();
console.log(count); // 1 (live binding!)`,
        steps: [
          {
            activeLine: 6,
            consoleLogs: [],
            explanation: {
              en: '**Phase 1 (Construction / Parse)**: Browser resolves static `import` paths and builds the module dependency graph (`main.js → counter.js`).',
              fa: '**فاز ۱ (ساخت گراف)**: موتور ابتدا `import`های ایستا را پیدا کرده و گراف ماژول‌ها (`main.js ← counter.js`) را می‌سازد.',
            },
            visual: {
              kind: 'modules-imports',
              data: {
                phase: 'parse',
                activeEdge: { from: 'main.js', to: 'counter.js', label: 'static import' },
                modules: [
                  { id: 'main', filename: 'main.js', status: 'parsing', exports: [], imports: [{ name: 'count, inc', from: 'counter.js', resolvedValue: 'pending' }] },
                  { id: 'counter', filename: 'counter.js', status: 'parsing', exports: [{ name: 'count', value: 'uninitialized' }, { name: 'inc', value: 'uninitialized' }], imports: [] },
                ],
              },
            },
          },
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: '**Phase 2 (Instantiation)**: JS wires **live read-only bindings** in memory so `main.js`’s `count` points directly to `counter.js`’s `count` slot.',
              fa: '**فاز ۲ (نمونه‌سازی)**: اتصالات زنده (`Live Bindings`) در حافظه برقرار می‌شوند؛ `count` در `main.js` مستقیماً به همان خانه حافظه در `counter.js` وصل است.',
            },
            visual: {
              kind: 'modules-imports',
              data: {
                phase: 'instantiate',
                activeEdge: { from: 'counter.js', to: 'main.js', label: 'live binding' },
                modules: [
                  { id: 'main', filename: 'main.js', status: 'linked', exports: [], imports: [{ name: 'count', from: 'counter.js', resolvedValue: '-> slot(count)' }, { name: 'inc', from: 'counter.js', resolvedValue: '-> fn()' }] },
                  { id: 'counter', filename: 'counter.js', status: 'linked', exports: [{ name: 'count', value: '<TDZ>' }, { name: 'inc', value: 'fn()' }], imports: [] },
                ],
              },
            },
          },
          {
            activeLine: 9,
            consoleLogs: ['0', '1'],
            explanation: {
              en: '**Phase 3 (Evaluation)**: `counter.js` runs first (`count = 0`). Then `main.js` logs `0`, calls `inc()`, and sees `count === 1` through the live binding!',
              fa: '**فاز ۳ (ارزیابی)**: ابتدا `counter.js` اجرا می‌شود (`count = 0`). سپس `main.js` با صدا زدن `inc()` مقدار `1` را از طریق اتصال زنده می‌بیند!',
            },
            visual: {
              kind: 'modules-imports',
              data: {
                phase: 'evaluate',
                activeEdge: { from: 'counter.js', to: 'main.js', label: 'count = 1' },
                modules: [
                  { id: 'main', filename: 'main.js', status: 'evaluated', exports: [], imports: [{ name: 'count', from: 'counter.js', resolvedValue: '1 (live!)' }, { name: 'inc', from: 'counter.js', resolvedValue: 'fn()' }] },
                  { id: 'counter', filename: 'counter.js', status: 'evaluated', exports: [{ name: 'count', value: '1', updated: true }, { name: 'inc', value: 'fn()' }], imports: [] },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'ES Modules (`import`/`export`) are statically analyzable, strict-mode modules that evaluate once (cached as singletons) and share live read-only bindings instead of copied values.',
        fa: 'ماژول‌های مدرن ES (`import`/`export`) فایل‌های جداگانه و ایستا هستن که فقط یک‌بار اجرا و کش میشن و به جای کپی مقدار، یه خط ارتباطی زنده و فقط‌خواندنی (`Live Binding`) بین فایل‌ها برقرار می‌کنن.',
      },
      howItWorks: [
        { en: '1. Construction: fetch & parse all module files recursively.', fa: '۱. ساخت: پیدا کردن و پارس کردن همه فایل‌های وابسته به هم.' },
        { en: '2. Instantiation: allocate memory slots and wire live import/export pointers.', fa: '۲. اتصال: رزرو جا در حافظه و وصل کردن پنجره‌های زنده بین `export` و `import`.' },
        { en: '3. Evaluation: execute module bodies bottom-up (dependencies before importers).', fa: '۳. اجرا: اجرای کد فایل‌ها از پایین‌ترین وابستگی به سمت فایل اصلی.' },
      ],
      mistakes: [
        {
          title: { en: 'Trying to reassign an imported binding directly', fa: 'تلاش برای تغییر مستقیم متغیر importشده' },
          problem: {
            en: 'Writing `count = 5` inside `main.js` throws `TypeError: Assignment to constant variable` even though `count` was exported with `let`.',
            fa: 'اگه توی فایل واردکننده بنویسی `count = 5` خطا می‌گیری؛ چون متغیرهای `import`شده فقط‌خواندنی هستن!',
          },
          fix: {
            en: 'Export a setter or mutator function (like `inc()`) from the owning module.',
            fa: 'تغییرات رو با صدا زدن یه تابع مثل `inc()` که از همون فایل مبدأ `export` شده انجام بده.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'How do ES Modules differ from CommonJS (`require`)?', fa: 'تفاوت اصلی ES Modules با `require` (CommonJS) چیه؟' },
          answer: {
            en: 'ESM is static (enabling tree-shaking), asynchronous-ready, and provides live bindings; CommonJS is dynamic (`require` anywhere) and returns shallow value copies.',
            fa: 'ماژول‌های ESM ایستا هستن (باعث کم شدن حجم باندل یا Tree-shaking میشن) و Live Binding دارن؛ ولی `require` پویاست و کپی مقدار می‌گیره.',
          },
        },
      ],
      relatedSlugs: ['hoisting', 'scope-chain', 'closures'],
    },
  },
];
