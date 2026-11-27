import type { JsTopicDefinition } from './types';

export const MEMORY_AND_PROTO_TOPICS: JsTopicDefinition[] = [
  {
    id: 'prototypal-inheritance',
    number: '11',
    slug: 'prototypal-inheritance',
    title: { en: 'Prototypal Inheritance', fa: 'وراثت پروتوتایپی (Prototype Chain)' },
    difficulty: 'advanced',
    plainIntro: {
      en: 'Suppose you need a wrench: first check your own toolbox; if missing, check your parent’s garage (__proto__), then your grandparent’s workshop. Objects share methods along this fallback chain instead of duplicating everything.',
      fa: 'فرض کن دنبال آچار می‌گردی: اول جعبه ابزار خودت رو چک می‌کنی؛ اگه توش نبود میری سراغ گاراژ پدرت (`__proto__`)، اگه نبود کارگاه پدربزرگ! آبجکت‌های JS هم به جای کپی کردن همه چیز، از همین زنجیره خانوادگی قرض می‌گیرن.',
    },
    summary: {
      en: 'Trace prototype chain property lookups, __proto__ delegation, Object.create, class/constructor links, and property shadowing step by step.',
      fa: 'ببین وقتی یه ویژگی رو می‌خونی، JS چطور توی زنجیره پروتوتایپ بالا میره و سایه‌اندازی (`Shadowing`) چطور کار می‌کنه.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Inheritance_and_the_prototype_chain',
    supportsSandbox: false,
    presets: [
      {
        id: 'proto-object-create',
        label: { en: 'Object.create & Delegation', fa: 'Object.create و زنجیره تفویض' },
        badge: 'Object.create',
        description: {
          en: 'See how rabbit delegates .eats and .walk() up to animal while keeping .jumps as an own property.',
          fa: 'ببینید `rabbit` چطور ویژگی‌های `eats` و `walk` را از `animal` به ارث می‌برد.',
        },
        code: `const animal = {
  eats: true,
  walk() { console.log("walking"); }
};

const rabbit = Object.create(animal);
rabbit.jumps = true;

console.log(rabbit.jumps);
console.log(rabbit.eats);
rabbit.walk();`,
        steps: [
          {
            activeLine: 6,
            consoleLogs: [],
            explanation: {
              en: '`Object.create(animal)` creates an empty object `rabbit` whose internal `[[Prototype]]` (`__proto__`) points to `animal`.',
              fa: 'متد `Object.create(animal)` یک آبجکت خالی به نام `rabbit` می‌سازد که لینک `__proto__` آن به `animal` اشاره دارد.',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                chain: [
                  { id: 'rabbit', name: 'rabbit', props: [], checking: true },
                  {
                    id: 'animal',
                    name: 'animal',
                    props: [
                      { key: 'eats', value: 'true' },
                      { key: 'walk', value: 'fn()' },
                    ],
                  },
                  {
                    id: 'obj-proto',
                    name: 'Object.prototype',
                    props: [
                      { key: 'toString', value: 'fn()' },
                      { key: 'hasOwnProperty', value: 'fn()' },
                    ],
                  },
                ],
              },
            },
          },
          {
            activeLine: 7,
            consoleLogs: [],
            explanation: {
              en: '`rabbit.jumps = true` adds an **own property** directly on `rabbit`. This does not mutate `animal` at all.',
              fa: 'دستور `rabbit.jumps = true` یک ویژگی اختصاصی (own property) مستقیم روی خود `rabbit` اضافه می‌کند و تغییری در `animal` نمی‌دهد.',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                chain: [
                  {
                    id: 'rabbit',
                    name: 'rabbit',
                    props: [{ key: 'jumps', value: 'true', isActive: true }],
                    checking: true,
                    foundProp: true,
                  },
                  {
                    id: 'animal',
                    name: 'animal',
                    props: [
                      { key: 'eats', value: 'true' },
                      { key: 'walk', value: 'fn()' },
                    ],
                  },
                  {
                    id: 'obj-proto',
                    name: 'Object.prototype',
                    props: [{ key: 'toString', value: 'fn()' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 9,
            consoleLogs: ['true'],
            explanation: {
              en: 'Reading `rabbit.jumps` finds `jumps` directly on `rabbit` on the first lookup → logs `true`.',
              fa: 'خواندن `rabbit.jumps` در همان گام اول روی خود `rabbit` پیدا می‌شود و `true` چاپ می‌گردد.',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                lookupProp: 'jumps',
                chain: [
                  {
                    id: 'rabbit',
                    name: 'rabbit',
                    props: [{ key: 'jumps', value: 'true', isActive: true }],
                    foundProp: true,
                  },
                  {
                    id: 'animal',
                    name: 'animal',
                    props: [
                      { key: 'eats', value: 'true' },
                      { key: 'walk', value: 'fn()' },
                    ],
                  },
                  {
                    id: 'obj-proto',
                    name: 'Object.prototype',
                    props: [{ key: 'toString', value: 'fn()' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 10,
            consoleLogs: ['true', 'true'],
            explanation: {
              en: 'Reading `rabbit.eats`: not on `rabbit` → JS walks `__proto__` to `animal` → finds `eats: true`!',
              fa: 'خواندن `rabbit.eats`: روی `rabbit` نیست ← موتور از `__proto__` به `animal` می‌رود و `eats: true` را پیدا می‌کند!',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                lookupProp: 'eats',
                chain: [
                  {
                    id: 'rabbit',
                    name: 'rabbit',
                    props: [{ key: 'jumps', value: 'true' }],
                    checking: true,
                  },
                  {
                    id: 'animal',
                    name: 'animal',
                    props: [
                      { key: 'eats', value: 'true', isActive: true },
                      { key: 'walk', value: 'fn()' },
                    ],
                    foundProp: true,
                  },
                  {
                    id: 'obj-proto',
                    name: 'Object.prototype',
                    props: [{ key: 'toString', value: 'fn()' }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 11,
            consoleLogs: ['true', 'true', 'walking'],
            explanation: {
              en: '`rabbit.walk()` walks `__proto__` to `animal.walk`, invokes it with `this = rabbit`, and prints `"walking"`.',
              fa: 'متد `rabbit.walk()` از روی `animal` پیدا و با `this = rabbit` اجرا شده و `"walking"` را چاپ می‌کند.',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                lookupProp: 'walk',
                chain: [
                  {
                    id: 'rabbit',
                    name: 'rabbit',
                    props: [{ key: 'jumps', value: 'true' }],
                    checking: true,
                  },
                  {
                    id: 'animal',
                    name: 'animal',
                    props: [
                      { key: 'eats', value: 'true' },
                      { key: 'walk', value: 'fn()', isActive: true },
                    ],
                    foundProp: true,
                  },
                  {
                    id: 'obj-proto',
                    name: 'Object.prototype',
                    props: [{ key: 'toString', value: 'fn()' }],
                  },
                ],
              },
            },
          },
        ],
      },
      {
        id: 'proto-shadowing',
        label: { en: 'Property Shadowing', fa: 'سایه‌اندازی ویژگی (Shadowing)' },
        badge: 'shadowing',
        description: {
          en: 'Assigning rabbit.eats = false shadows animal.eats without mutating the prototype.',
          fa: 'انتساب `rabbit.eats = false` یک ویژگی جدید روی خود `rabbit` می‌سازد بدون اینکه `animal` تغییر کند.',
        },
        code: `const animal = { eats: true };
const rabbit = Object.create(animal);
rabbit.eats = false;
console.log(rabbit.eats, animal.eats);`,
        steps: [
          {
            activeLine: 3,
            consoleLogs: [],
            explanation: {
              en: 'Writes always go to the target object (`rabbit`): `rabbit.eats = false` creates an own property shadowing `animal.eats`.',
              fa: 'عملیات نوشتن همیشه روی خود شیء هدف انجام می‌شود: `rabbit.eats = false` روی `rabbit` ساخته می‌شود و مقدار `animal.eats` را پنهان (Shadow) می‌کند.',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                lookupProp: 'eats',
                chain: [
                  {
                    id: 'rabbit',
                    name: 'rabbit',
                    props: [{ key: 'eats', value: 'false (own)', isActive: true }],
                    foundProp: true,
                  },
                  {
                    id: 'animal',
                    name: 'animal',
                    props: [{ key: 'eats', value: 'true (shadowed)', isShadowed: true }],
                  },
                ],
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: ['false true'],
            explanation: {
              en: '`rabbit.eats` resolves on `rabbit` (`false`), while `animal.eats` remains untouched (`true`).',
              fa: 'مقدار `rabbit.eats` برابر `false` خوانده می‌شود، در حالی که `animal.eats` دست‌نخورده و `true` مانده است.',
            },
            visual: {
              kind: 'prototypal-inheritance',
              data: {
                chain: [
                  { id: 'rabbit', name: 'rabbit', props: [{ key: 'eats', value: 'false', isActive: true }], foundProp: true },
                  { id: 'animal', name: 'animal', props: [{ key: 'eats', value: 'true', isShadowed: true }] },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Every JavaScript object has an internal [[Prototype]] link pointing to another object (or null). Property lookups traverse this Prototype Chain until a match is found or null is reached.',
        fa: 'هر آبجکت توی جاوااسکریپت یه پل مخفی (`[[Prototype]]`) داره که وصلش می‌کنه به آبجکت والدش. اگه یه ویژگی رو روی خودش پیدا نکنی، JS از روی این پل می‌ره بالا تا پیداش کنه یا به `null` برسه.',
      },
      howItWorks: [
        { en: 'Reads follow [[Prototype]] upward until the key is found or Object.prototype → null ends.', fa: 'موقع خوندن، موتور دونه دونه توی زنجیره بالا میره تا اولین کلید همنام رو پیدا کنه.' },
        { en: 'Writes create or update an own property directly on the target object (never mutating prototype objects).', fa: 'موقع نوشتن یا تغییر دادن، همیشه روی خود آبجکت فعلی نوشته میشه و به پروتوتایپ والد دست نمی‌زنه.' },
      ],
      mistakes: [
        {
          title: { en: 'Mutating shared prototype arrays/objects', fa: 'دستکاری آرایه مشترک روی Prototype' },
          problem: {
            en: 'Calling user1.tags.push("x") when tags lives on the prototype mutates the shared array for all instances.',
            fa: 'اگه یه آرایه روی پروتوتایپ باشه و با `user1.tags.push(...)` تغییرش بدی، برای همه‌ی نمونه‌های دیگه هم عوض میشه!',
          },
          fix: {
            en: 'Initialize mutable reference fields inside the constructor (`this.tags = []`).',
            fa: 'آرایه‌ها و آبجکت‌های هر نمونه رو داخل `constructor` با `this.tags = []` بساز تا مستقل بمونن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'What does the `instanceof` operator check?', fa: 'عملگر `instanceof` دقیقاً چیکار می‌کنه؟' },
          answer: {
            en: '`obj instanceof Ctor` walks `obj`’s prototype chain and checks whether `Ctor.prototype` appears anywhere in it.',
            fa: 'توی زنجیره پروتوتایپ `obj` می‌گرده ببینه آیا `Ctor.prototype` یه جایی توی این زنجیره هست یا نه.',
          },
        },
      ],
      relatedSlugs: ['this-keyword', 'heap-stack', 'reference-value'],
    },
  },
  {
    id: 'reference-value',
    number: '12',
    slug: 'reference-value',
    title: { en: 'Reference vs Value', fa: 'انتقال با مقدار در برابر ارجاع' },
    difficulty: 'beginner',
    plainIntro: {
      en: 'Copying a number writes it onto a brand-new sticky note—changing one leaves the other untouched. Copying an object shares a spare key to the SAME warehouse, so changing what is inside updates both views!',
      fa: 'کپی کردن یه عدد مثل اینه که روی دو تا کاغذ جدا بنویسیش؛ یکی رو عوض کنی اون یکی دست‌نخورده میمونه. اما کپی کردن آبجکت مثل دادن کلید یدک همون انباره—هر تغییری بدی هر دو نفر می‌بینن!',
    },
    summary: {
      en: 'Compare how primitives copy by value while objects share references, plus shallow copy vs deep copy with structuredClone.',
      fa: 'تفاوت کپی ساده مقادیر اولیه با ارجاع مشترک آبجکت‌ها و فرق کپی سطحی با `structuredClone` رو ببین.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone',
    supportsSandbox: false,
    presets: [
      {
        id: 'rv-shared-ref',
        label: { en: 'Primitive Copy vs Object Reference', fa: 'کپی مقدار اولیه vs ارجاع آبجکت' },
        badge: 'ref',
        description: {
          en: 'See why changing b leaves a untouched while changing obj2.score mutates obj1.score.',
          fa: 'ببینید چرا تغییر `b` اثری روی `a` ندارد ولی تغییر `obj2.score` باعث تغییر `obj1.score` می‌شود.',
        },
        code: `let a = 10;
let b = a;
b = 99;

const obj1 = { score: 10 };
const obj2 = obj1;
obj2.score = 99;
console.log(a, obj1.score);`,
        steps: [
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: 'Primitives (`10`) live directly on the Stack: `let b = a` copies the value `10` into a separate slot.',
              fa: 'مقادیر اولیه مثل `10` مستقیم روی `Stack` ذخیره می‌شوند؛ `let b = a` یک کپی مستقل می‌سازد.',
            },
            visual: {
              kind: 'reference-value',
              data: {
                mode: 'reference-value',
                stackFrames: [
                  {
                    id: 'glb',
                    frameName: 'Global Stack',
                    active: true,
                    slots: [
                      { name: 'a', value: '10' },
                      { name: 'b', value: '10', changed: true },
                    ],
                  },
                ],
                heapObjects: [],
              },
            },
          },
          {
            activeLine: 3,
            consoleLogs: [],
            explanation: {
              en: '`b = 99` updates ONLY `b`. Variable `a` still holds `10`.',
              fa: 'دستور `b = 99` فقط خانه `b` را تغییر می‌دهد و `a` همچنان `10` باقی می‌ماند.',
            },
            visual: {
              kind: 'reference-value',
              data: {
                mode: 'reference-value',
                stackFrames: [
                  {
                    id: 'glb',
                    frameName: 'Global Stack',
                    active: true,
                    slots: [
                      { name: 'a', value: '10' },
                      { name: 'b', value: '99', changed: true },
                    ],
                  },
                ],
                heapObjects: [],
              },
            },
          },
          {
            activeLine: 6,
            consoleLogs: [],
            explanation: {
              en: '`obj1` allocates `OBJ#1` in Heap and stores pointer `-> OBJ#1`. `const obj2 = obj1` copies ONLY the pointer!',
              fa: 'آبجکت `obj1` در Heap ساخته شده و هر دو متغیر `obj1` و `obj2` به یک آدرس مشترک (`-> OBJ#1`) اشاره می‌کنند!',
            },
            visual: {
              kind: 'reference-value',
              data: {
                mode: 'reference-value',
                stackFrames: [
                  {
                    id: 'glb',
                    frameName: 'Global Stack',
                    active: true,
                    slots: [
                      { name: 'a', value: '10' },
                      { name: 'b', value: '99' },
                      { name: 'obj1', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                      { name: 'obj2', value: '-> OBJ#1', pointsTo: 'OBJ#1', changed: true },
                    ],
                  },
                ],
                heapObjects: [
                  { id: 'OBJ#1', label: 'OBJ#1 (Heap)', entries: [{ key: 'score', value: '10' }], highlighted: true },
                ],
              },
            },
          },
          {
            activeLine: 8,
            consoleLogs: ['10 99'],
            explanation: {
              en: '`obj2.score = 99` mutates `OBJ#1` in Heap, so reading `obj1.score` sees `99` too!',
              fa: 'تغییر `obj2.score = 99` همان شیء `OBJ#1` در Heap را تغییر می‌دهد؛ پس `obj1.score` هم `99` می‌شود!',
            },
            visual: {
              kind: 'reference-value',
              data: {
                mode: 'reference-value',
                stackFrames: [
                  {
                    id: 'glb',
                    frameName: 'Global Stack',
                    active: true,
                    slots: [
                      { name: 'a', value: '10' },
                      { name: 'b', value: '99' },
                      { name: 'obj1', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                      { name: 'obj2', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                    ],
                  },
                ],
                heapObjects: [
                  {
                    id: 'OBJ#1',
                    label: 'OBJ#1 (Heap)',
                    entries: [{ key: 'score', value: '99', changed: true }],
                    highlighted: true,
                  },
                ],
              },
            },
          },
        ],
      },
      {
        id: 'rv-shallow-vs-deep',
        label: { en: 'Shallow Copy vs structuredClone', fa: 'کپی سطحی در برابر structuredClone' },
        badge: 'clone',
        description: {
          en: 'Spread {...orig} clones top-level keys only; structuredClone creates fully independent nested objects.',
          fa: 'عملگر Spread فقط لایه اول را کپی می‌کند؛ اما `structuredClone` یک کپی عمیق و کاملاً مستقل می‌سازد.',
        },
        code: `const orig = { user: { name: "Ali" } };
const shallow = { ...orig };
const deep = structuredClone(orig);
shallow.user.name = "Reza";
console.log(orig.user.name, deep.user.name);`,
        steps: [
          {
            activeLine: 3,
            consoleLogs: [],
            explanation: {
              en: '`shallow` is a new outer object (`OBJ#2`) that still shares nested `OBJ#nested`! `deep` gets its own `OBJ#nested_clone`.',
              fa: 'آبجکت `shallow` هنوز به همان `OBJ#nested` مشترک اشاره دارد، اما `structuredClone` یک کپی مجزا برای `deep` ساخته است.',
            },
            visual: {
              kind: 'reference-value',
              data: {
                mode: 'reference-value',
                stackFrames: [
                  {
                    id: 'glb',
                    frameName: 'Global Stack',
                    active: true,
                    slots: [
                      { name: 'orig', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                      { name: 'shallow', value: '-> OBJ#2', pointsTo: 'OBJ#2' },
                      { name: 'deep', value: '-> OBJ#3', pointsTo: 'OBJ#3' },
                    ],
                  },
                ],
                heapObjects: [
                  { id: 'OBJ#1', label: 'OBJ#1 (orig)', entries: [{ key: 'user', value: '-> OBJ#nested' }] },
                  { id: 'OBJ#2', label: 'OBJ#2 (shallow)', entries: [{ key: 'user', value: '-> OBJ#nested (shared!)' }] },
                  { id: 'OBJ#nested', label: 'OBJ#nested', entries: [{ key: 'name', value: '"Ali"' }], highlighted: true },
                  { id: 'OBJ#3', label: 'OBJ#3 (deep)', entries: [{ key: 'user', value: '-> OBJ#clone' }] },
                  { id: 'OBJ#clone', label: 'OBJ#clone', entries: [{ key: 'name', value: '"Ali"' }] },
                ],
              },
            },
          },
          {
            activeLine: 5,
            consoleLogs: ['Reza Ali'],
            explanation: {
              en: 'Mutating `shallow.user.name = "Reza"` changes `orig.user.name` too (`"Reza"`), while `deep` stays `"Ali"`.',
              fa: 'تغییر `shallow.user.name` مقدار `orig` را هم `"Reza"` می‌کند، اما `deep` مستقل و برابر `"Ali"` می‌ماند.',
            },
            visual: {
              kind: 'reference-value',
              data: {
                mode: 'reference-value',
                stackFrames: [
                  {
                    id: 'glb',
                    frameName: 'Global Stack',
                    active: true,
                    slots: [
                      { name: 'orig', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                      { name: 'shallow', value: '-> OBJ#2', pointsTo: 'OBJ#2' },
                      { name: 'deep', value: '-> OBJ#3', pointsTo: 'OBJ#3' },
                    ],
                  },
                ],
                heapObjects: [
                  { id: 'OBJ#nested', label: 'OBJ#nested (shared)', entries: [{ key: 'name', value: '"Reza"', changed: true }], highlighted: true },
                  { id: 'OBJ#clone', label: 'OBJ#clone (isolated)', entries: [{ key: 'name', value: '"Ali"' }] },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Primitives (number, string, boolean, undefined, null, symbol, bigint) are copied by value, whereas objects, arrays, and functions hold references to heap-allocated structures.',
        fa: 'انواع ساده (مثل عدد و متن) موقع کپی شدن واقعاً یه نسخه جدید می‌سازن، ولی آبجکت‌ها و آرایه‌ها فقط آدرسِ یه جای مشترک توی حافظه `Heap` رو کپی می‌کنن.',
      },
      howItWorks: [
        { en: 'Assigning an object copies the memory pointer, not the object contents.', fa: 'وقتی می‌نویسی `obj2 = obj1` فقط آدرسش کپی میشه، نه محتوای داخلش!' },
        { en: 'Shallow copies ({ ...x } / [...arr]) duplicate top-level references only.', fa: 'کپی سطحی فقط لایه اول رو جدا می‌کنه؛ آبجکت‌های تو در تو هنوز مشترکن.' },
        { en: 'structuredClone(x) safely deep-clones nested structures, circular refs, Maps, Sets, and Dates.', fa: 'برای یه کپی عمیق و بی‌دردسر از کل آبجکت تودرتو، از تابع آماده `structuredClone(x)` استفاده کن.' },
      ],
      mistakes: [
        {
          title: { en: 'Mutating React/Redux state arrays with .sort() or .push()', fa: 'تغییر مستقیم آرایه State با sort() یا push()' },
          problem: {
            en: 'arr.sort() mutates the existing array in-place while keeping the same reference, so React skips re-rendering.',
            fa: 'متد `arr.sort()` یا `push()` همون آرایه قبلی رو دستکاری می‌کنه؛ چون آدرسش عوض نشده React فکر می‌کنه تغییری رخ نداده!',
          },
          fix: {
            en: 'Create a fresh array first: [...arr].sort() or arr.toSorted().',
            fa: 'اول یه آرایه تازه بساز: `[...arr].sort()` یا `arr.toSorted()`.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'Why does `const user = { a: 1 }; user.a = 2;` work even though `user` is `const`?', fa: 'چرا با اینکه `user` رو با `const` ساختیم، باز هم میشه نوشت `user.a = 2`؟' },
          answer: {
            en: '`const` locks the stack binding (the pointer address), not the contents inside the Heap object it points to.',
            fa: 'چون `const` فقط خود آدرس روی `Stack` رو قفل می‌کنه که عوض نشه، ولی داخل اون خونه در `Heap` هنوز قابل تغییره!',
          },
        },
      ],
      relatedSlugs: ['heap-stack', 'spread-rest', 'garbage-collection'],
    },
  },
  {
    id: 'heap-stack',
    number: '13',
    slug: 'heap-stack',
    title: { en: 'Heap & Stack', fa: 'حافظه Stack و Heap' },
    difficulty: 'advanced',
    plainIntro: {
      en: 'The Stack is a fast, neatly stacked pile of trays for active calls and simple values that clear immediately when done. The Heap is a large open warehouse where dynamic objects live as long as something holds their address.',
      fa: 'حافظه `Stack` مثل یه ستون سینی مرتب و سریع برای کارهای فوری و عددهای ساده‌ست که کارشون تموم شه زود پاک میشن. اما `Heap` یه انبار بزرگ و آزاده که آبجکت‌ها تا وقتی آدرسشون دست کسی هست توش زنده می‌مونن.',
    },
    summary: {
      en: 'Watch primitives live inside Call Stack frames, objects get allocated in the Heap, and frames destroy while referenced Heap objects survive.',
      fa: 'ببین متغیرهای ساده چطور توی فریم `Stack` و آبجکت‌ها توی `Heap` ساخته میشن و بعد از اتمام تابع کدومشون زنده می‌مونه.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management',
    supportsSandbox: false,
    presets: [
      {
        id: 'hs-objects-heap',
        label: { en: 'Objects on the Heap', fa: 'تخصیص آبجکت در Heap' },
        badge: 'heap',
        description: {
          en: 'See createUser() pop off Stack while OBJ#1 stays alive because global.result still points to it.',
          fa: 'خروج `createUser()` از پشته در حالی که `OBJ#1` به دلیل ارجاع از `result` در Heap زنده می‌ماند.',
        },
        code: `function createUser(name) {
  const user = { name, active: true };
  return user;
}

const result = createUser("Alice");
console.log(result.name);`,
        steps: [
          {
            activeLine: 6,
            consoleLogs: [],
            explanation: {
              en: '`createUser("Alice")` pushes a new stack frame containing primitive local `name = "Alice"`.',
              fa: 'با فراخوانی `createUser("Alice")` یک فریم جدید روی `Stack` با متغیر محلی `name: "Alice"` ایجاد می‌شود.',
            },
            visual: {
              kind: 'heap-stack',
              data: {
                mode: 'heap-stack',
                stackFrames: [
                  { id: 'f-create', frameName: 'createUser()', active: true, slots: [{ name: 'name', value: '"Alice"' }] },
                  { id: 'f-global', frameName: 'global', slots: [{ name: 'result', value: '<uninitialized>' }] },
                ],
                heapObjects: [],
              },
            },
          },
          {
            activeLine: 2,
            consoleLogs: [],
            explanation: {
              en: '`const user = { name, active: true }` allocates `OBJ#1` in the **Heap** and stores pointer `-> OBJ#1` in `createUser()`’s stack frame.',
              fa: 'ساخت آبجکت `user` باعث تخصیص `OBJ#1` در **Heap** شده و آدرس آن درون فریم `createUser()` ذخیره می‌شود.',
            },
            visual: {
              kind: 'heap-stack',
              data: {
                mode: 'heap-stack',
                stackFrames: [
                  {
                    id: 'f-create',
                    frameName: 'createUser()',
                    active: true,
                    slots: [
                      { name: 'name', value: '"Alice"' },
                      { name: 'user', value: '-> OBJ#1', pointsTo: 'OBJ#1', changed: true },
                    ],
                  },
                  { id: 'f-global', frameName: 'global', slots: [{ name: 'result', value: '<uninitialized>' }] },
                ],
                heapObjects: [
                  {
                    id: 'OBJ#1',
                    label: 'OBJ#1',
                    entries: [
                      { key: 'name', value: '"Alice"' },
                      { key: 'active', value: 'true' },
                    ],
                    highlighted: true,
                  },
                ],
              },
            },
          },
          {
            activeLine: 6,
            consoleLogs: ['Alice'],
            explanation: {
              en: '`createUser()` returns pointer `-> OBJ#1` and its stack frame is destroyed! `OBJ#1` persists in the Heap because `global.result` holds its reference.',
              fa: 'فریم `createUser()` از Stack حذف می‌شود؛ اما `OBJ#1` در Heap باقی می‌ماند چون `global.result` به آن اشاره دارد!',
            },
            visual: {
              kind: 'heap-stack',
              data: {
                mode: 'heap-stack',
                stackFrames: [
                  {
                    id: 'f-global',
                    frameName: 'global',
                    active: true,
                    slots: [{ name: 'result', value: '-> OBJ#1', pointsTo: 'OBJ#1', changed: true }],
                  },
                ],
                heapObjects: [
                  {
                    id: 'OBJ#1',
                    label: 'OBJ#1 (survives!)',
                    entries: [
                      { key: 'name', value: '"Alice"' },
                      { key: 'active', value: 'true' },
                    ],
                    highlighted: true,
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
        en: 'JavaScript uses two memory regions: a fast, fixed-order Stack for execution frames and primitive slots, and a dynamic Heap for objects, arrays, functions, and closures.',
        fa: 'جاوااسکریپت دو تا انبار حافظه داره: `Stack` که سریع و مرتبه (برای فریم تابع‌ها و مقادیر ساده)، و `Heap` که بزرگ و منعطفه (برای آبجکت‌ها، آرایه‌ها و Closureها).',
      },
      howItWorks: [
        { en: 'Stack memory is automatically reclaimed the instant a function returns.', fa: 'حافظه `Stack` به محض تموم شدن تابع خودش سریع خالی میشه.' },
        { en: 'Heap memory persists across calls until no references remain and the Garbage Collector sweeps it.', fa: 'چیزهایی که توی `Heap` هستن تا وقتی دست‌کم یک آدرس بهشون اشاره کنه باقی می‌مونن.' },
      ],
      mistakes: [
        {
          title: { en: 'Stack Overflow via unbounded recursion', fa: 'پر شدن پشته (Stack Overflow) توابع بازگشتی' },
          problem: {
            en: 'Each nested call adds a frame to the fixed-size Stack; missing a base case crashes with RangeError: Maximum call stack size exceeded.',
            fa: 'اگه یه تابع بازگشتی شرط توقف نداشته باشه، انقدر فریم میره روی `Stack` تا جا تموم بشه و کرش کنه!',
          },
          fix: {
            en: 'Always enforce a clear base case or convert deep recursion to an explicit loop.',
            fa: 'همیشه شرط پایان مطمئن بذار یا بازگشت‌های خیلی عمیق رو با حلقه `while` / `for` بنویس.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'Why are objects stored in the Heap instead of the Stack?', fa: 'چرا آبجکت‌ها به جای Stack توی Heap ذخیره میشن؟' },
          answer: {
            en: 'Objects have dynamic, resizable size and can outlive the function frame that created them, whereas Stack frames require static LIFO allocation.',
            fa: 'چون سایز آبجکت‌ها ثابته نیست و ممکنه بعد از تموم شدن تابعِ سازنده‌شون هم هنوز لازم باشن.',
          },
        },
      ],
      relatedSlugs: ['reference-value', 'garbage-collection', 'closures'],
    },
  },
  {
    id: 'garbage-collection',
    number: '14',
    slug: 'garbage-collection',
    title: { en: 'Garbage Collection', fa: 'زباله‌روب حافظه (Garbage Collection)' },
    difficulty: 'advanced',
    plainIntro: {
      en: 'You never manually delete old data in JS. Periodically, an automatic inspector walks out from active roots marking everything still connected, and sweeps away any unreachable island—even circular loops left floating alone.',
      fa: 'تو جاوااسکریپت لازم نیست دستی حافظه رو خالی کنی! یه پاک‌بان هوشمند هر چند وقت یک‌بار از ریشه‌های فعال (`GC Roots`) راه میفته و هر چی بهش وصله رو علامت میزنه؛ جزیره‌های رهاشده (حتی اگه به هم گره خورده باشن) پاک میشن.',
    },
    summary: {
      en: 'Watch the Mark-and-Sweep reachability algorithm from GC roots, explore memory leak patterns, and see how WeakRef/WeakMap behave.',
      fa: 'الگوریتم `Mark-and-Sweep` از ریشه‌های حافظه، دلایل نشت حافظه (Memory Leak) و رفتار `WeakMap` رو ببین.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Memory_management',
    supportsSandbox: false,
    presets: [
      {
        id: 'gc-mark-sweep',
        label: { en: 'Mark-and-Sweep Reachability', fa: 'الگوریتم Mark-and-Sweep' },
        badge: 'GC',
        description: {
          en: 'Trace GC roots marking reachable nodes and sweeping unreachable circular islands.',
          fa: 'ببینید چطور گره‌های غیرقابل دسترس حتی با وجود ارجاع حلقوی بین خودشان پاکسازی می‌شوند.',
        },
        code: `let root = { child: { id: 1 } };
let islandA = {};
let islandB = {};
islandA.ref = islandB;
islandB.ref = islandA;

islandA = null;
islandB = null; // Circular, yet unreachable!`,
        steps: [
          {
            activeLine: 5,
            consoleLogs: [],
            explanation: {
              en: 'Before clearing: `root`, `islandA`, and `islandB` are all directly reachable from Global GC Roots.',
              fa: 'پیش از پاک کردن ارجاعات: هر سه شیء `root`، `islandA` و `islandB` از ریشه سراسری قابل دسترس هستند.',
            },
            visual: {
              kind: 'garbage-collection',
              data: {
                mode: 'garbage-collection',
                stackFrames: [
                  {
                    id: 'roots',
                    frameName: 'GC Roots (Global)',
                    active: true,
                    slots: [
                      { name: 'root', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                      { name: 'islandA', value: '-> OBJ#2', pointsTo: 'OBJ#2' },
                      { name: 'islandB', value: '-> OBJ#3', pointsTo: 'OBJ#3' },
                    ],
                  },
                ],
                heapObjects: [
                  { id: 'OBJ#1', label: 'OBJ#1 (root)', entries: [{ key: 'child', value: '{ id: 1 }' }], gcStatus: 'root' },
                  { id: 'OBJ#2', label: 'OBJ#2 (islandA)', entries: [{ key: 'ref', value: '-> OBJ#3' }], gcStatus: 'reachable' },
                  { id: 'OBJ#3', label: 'OBJ#3 (islandB)', entries: [{ key: 'ref', value: '-> OBJ#2' }], gcStatus: 'reachable' },
                ],
              },
            },
          },
          {
            activeLine: 8,
            consoleLogs: [],
            explanation: {
              en: '**Mark Phase**: `islandA = null; islandB = null;` cuts root links. Even though `OBJ#2 ↔ OBJ#3` reference each other, neither is reachable from `GC Roots`!',
              fa: '**فاز Mark**: با `null` شدن `islandA` و `islandB`، گرچه `OBJ#2` و `OBJ#3` به هم اشاره دارند، از `GC Roots` غیرقابل دسترس می‌شوند.',
            },
            visual: {
              kind: 'garbage-collection',
              data: {
                mode: 'garbage-collection',
                stackFrames: [
                  {
                    id: 'roots',
                    frameName: 'GC Roots (Global)',
                    active: true,
                    slots: [
                      { name: 'root', value: '-> OBJ#1', pointsTo: 'OBJ#1' },
                      { name: 'islandA', value: 'null', changed: true },
                      { name: 'islandB', value: 'null', changed: true },
                    ],
                  },
                ],
                heapObjects: [
                  { id: 'OBJ#1', label: 'OBJ#1 (Marked)', entries: [{ key: 'child', value: '{ id: 1 }' }], gcStatus: 'root' },
                  { id: 'OBJ#2', label: 'OBJ#2 (Unreachable)', entries: [{ key: 'ref', value: '-> OBJ#3' }], gcStatus: 'unreachable' },
                  { id: 'OBJ#3', label: 'OBJ#3 (Unreachable)', entries: [{ key: 'ref', value: '-> OBJ#2' }], gcStatus: 'unreachable' },
                ],
              },
            },
          },
          {
            activeLine: 8,
            consoleLogs: ['GC swept 2 unreachable heap objects (OBJ#2, OBJ#3)'],
            explanation: {
              en: '**Sweep Phase**: The Garbage Collector reclaims `OBJ#2` and `OBJ#3` safely, leaving only reachable `OBJ#1`!',
              fa: '**فاز Sweep**: زباله‌روب هر دو جزیره `OBJ#2` و `OBJ#3` را آزاد می‌کند و فقط `OBJ#1` باقی می‌ماند.',
            },
            visual: {
              kind: 'garbage-collection',
              data: {
                mode: 'garbage-collection',
                stackFrames: [
                  {
                    id: 'roots',
                    frameName: 'GC Roots (Global)',
                    active: true,
                    slots: [{ name: 'root', value: '-> OBJ#1', pointsTo: 'OBJ#1' }],
                  },
                ],
                heapObjects: [
                  { id: 'OBJ#1', label: 'OBJ#1 (Alive)', entries: [{ key: 'child', value: '{ id: 1 }' }], gcStatus: 'root' },
                  { id: 'OBJ#2', label: 'OBJ#2 (Freed)', entries: [{ key: 'status', value: 'Swept' }], gcStatus: 'swept' },
                  { id: 'OBJ#3', label: 'OBJ#3 (Freed)', entries: [{ key: 'status', value: 'Swept' }], gcStatus: 'swept' },
                ],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'JavaScript automatically frees Heap memory using tracing Garbage Collection (Mark-and-Sweep) based on reachability from GC roots like global objects and active stack frames.',
        fa: 'جاوااسکریپت خودش با الگوریتم `Mark-and-Sweep` حافظه `Heap` رو تمیز می‌کنه؛ هر چی از ریشه‌های فعال (`GC Roots`) قابل دسترسی باشه می‌مونه و بقیه پاک میشن.',
      },
      howItWorks: [
        { en: 'Mark: Traverse every reference starting from GC Roots and mark all reachable objects.', fa: 'مرحله Mark: از ریشه‌ها شروع به گشتن می‌کنه و روی هر چی دستش برسه تیک میزنه.' },
        { en: 'Sweep: Deallocate any object not marked as reachable—even circularly linked islands.', fa: 'مرحله Sweep: هر آبجکتی تیک نخورده باشه رو پاک می‌کنه، حتی اگه دو تا آبجکت به هم اشاره کنن!' },
      ],
      mistakes: [
        {
          title: { en: 'Forgetting to clear intervals, event listeners, or detached DOM refs', fa: 'فراموش کردن پاک کردن تایمرها و شنونده‌ها' },
          problem: {
            en: 'An un-cleared setInterval or global cache holding DOM nodes keeps entire subtrees reachable and leaking memory.',
            fa: 'اگه یه `setInterval` رو پاک نکنی یا آبجکت‌های قدیمی رو توی یه کش عمومی نگه داری، پاک‌بان فکر می‌کنه هنوز لازمشون داری و حافظه پر میشه!',
          },
          fix: {
            en: 'Clean up timers/listeners on unmount and prefer WeakMap / WeakSet for object metadata caches.',
            fa: 'تایمرها و شنونده‌ها رو موقع Unmount پاک کن و برای کش آبجکت‌ها از `WeakMap` استفاده کن.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'Can circular references cause a memory leak in modern JS?', fa: 'آیا ارجاع حلقوی (دو تا آبجکت که به هم اشاره کنن) باعث نشت حافظه میشه؟' },
          answer: {
            en: 'No! Modern engines use Mark-and-Sweep reachability rather than naive reference counting, so disconnected circular islands are collected cleanly.',
            fa: 'نه! موتورهای جدید بر اساس دسترس‌پذیری از ریشه کار می‌کنن؛ پس اگه جزیره‌ای از ریشه قطع بشه کامل پاک میشه.',
          },
        },
      ],
      relatedSlugs: ['heap-stack', 'closures', 'reference-value'],
    },
  },
  {
    id: 'generators',
    number: '15',
    slug: 'generators',
    title: { en: 'Generators & Iterators', fa: 'ژنراتورها و تکرارگرها (Generators)' },
    difficulty: 'advanced',
    plainIntro: {
      en: 'Normal functions run from top to bottom in one breath. A generator (function*) plays like a turn-based game: it can pause mid-flight at yield, hand out a value, and pick up right where it froze on the next .next() call.',
      fa: 'تابع‌های معمولی یه نفس تا آخر میرن و تموم میشن. ولی ژنراتور (`function*`) مثل یه بازی نوبتیه: می‌تونه وسط کار روی `yield` مکث کنه، یه مقدار بده بیرون و هر وقت صداش زدی `.next()` دقیقاً از همونجا ادامه بده!',
    },
    summary: {
      en: 'Watch generator functions pause at yield, resume with .next(value), exchange two-way data, and implement the iterator protocol.',
      fa: 'ببین توابع `function*` چطور با `yield` مکث می‌کنن، با `.next(value)` ادامه میدن و داده دوطرفه ردوبدل می‌کنن.',
    },
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Generator',
    supportsSandbox: false,
    presets: [
      {
        id: 'gen-two-way',
        label: { en: 'Pause, Yield & Two-Way .next(val)', fa: 'توقف در yield و ارسال مقدار با next(val)' },
        badge: 'generator',
        description: {
          en: 'Trace suspendedStart → suspendedYield → closed states and two-way value passing.',
          fa: 'تغییر وضعیت‌های درونی ژنراتور و انتقال دوطرفه داده بین caller و بدنه ژنراتور.',
        },
        code: `function* calc() {
  const x = yield "Ask X";
  const y = yield "Ask Y (got " + x + ")";
  return x + y;
}

const it = calc();
console.log(it.next());      // { value: "Ask X", done: false }
console.log(it.next(10));    // { value: "Ask Y (got 10)", done: false }
console.log(it.next(5));     // { value: 15, done: true }`,
        steps: [
          {
            activeLine: 7,
            consoleLogs: [],
            explanation: {
              en: 'Calling `calc()` does NOT run the body yet! It returns a generator iterator in `suspendedStart` state.',
              fa: 'فراخوانی `calc()` بدنه تابع را اجرا نمی‌کند! فقط یک شیء تکرارگر در وضعیت `suspendedStart` برمی‌گرداند.',
            },
            visual: {
              kind: 'generators',
              data: {
                generatorName: 'calc()',
                status: 'suspendedStart',
                callerCall: 'const it = calc()',
                yieldedValue: '—',
                lastReturn: 'Generator { suspendedStart }',
                localState: [{ name: 'x', value: '<not reached>' }, { name: 'y', value: '<not reached>' }],
              },
            },
          },
          {
            activeLine: 2,
            consoleLogs: ['{ value: "Ask X", done: false }'],
            explanation: {
              en: '`it.next()` runs until the first `yield "Ask X"`, pauses in `suspendedYield`, and returns `{ value: "Ask X", done: false }`.',
              fa: 'اولین `it.next()` تا اولین `yield "Ask X"` اجرا شده، متوقف می‌شود و `{ value: "Ask X", done: false }` برمی‌گرداند.',
            },
            visual: {
              kind: 'generators',
              data: {
                generatorName: 'calc()',
                status: 'suspendedYield',
                callerCall: 'it.next()',
                yieldedValue: '"Ask X"',
                lastReturn: '{ value: "Ask X", done: false }',
                localState: [{ name: 'x', value: '<waiting for next(arg)>' }, { name: 'y', value: '<not reached>' }],
              },
            },
          },
          {
            activeLine: 3,
            consoleLogs: ['{ value: "Ask X", done: false }', '{ value: "Ask Y (got 10)", done: false }'],
            explanation: {
              en: '`it.next(10)` injects `10` as the result of the paused `yield` → `x = 10`, then pauses at second `yield`!',
              fa: 'فراخوانی `it.next(10)` مقدار `10` را جایگزین `yield` اول می‌کند (`x = 10`) و روی `yield` دوم می‌ایستد!',
            },
            visual: {
              kind: 'generators',
              data: {
                generatorName: 'calc()',
                status: 'suspendedYield',
                callerCall: 'it.next(10)',
                yieldedValue: '"Ask Y (got 10)"',
                injectedArg: '10 → x',
                lastReturn: '{ value: "Ask Y (got 10)", done: false }',
                localState: [{ name: 'x', value: '10' }, { name: 'y', value: '<waiting for next(arg)>' }],
              },
            },
          },
          {
            activeLine: 4,
            consoleLogs: [
              '{ value: "Ask X", done: false }',
              '{ value: "Ask Y (got 10)", done: false }',
              '{ value: 15, done: true }',
            ],
            explanation: {
              en: '`it.next(5)` injects `y = 5`, reaches `return x + y` (`15`), transitions to `closed`, and yields `{ value: 15, done: true }`.',
              fa: 'با `it.next(5)` متغیر `y = 5` شده و با `return 15` ژنراتور برای همیشه `closed` می‌شود (`done: true`).',
            },
            visual: {
              kind: 'generators',
              data: {
                generatorName: 'calc()',
                status: 'closed',
                callerCall: 'it.next(5)',
                yieldedValue: '15 (return)',
                injectedArg: '5 → y',
                lastReturn: '{ value: 15, done: true }',
                localState: [{ name: 'x', value: '10' }, { name: 'y', value: '5' }],
              },
            },
          },
        ],
      },
    ],
    theory: {
      whatIs: {
        en: 'Generators (`function*`) are pausable coroutines implementing the Iterator protocol. Unlike normal functions that run to completion, generators yield control back to callers and preserve local state across `.next()` calls.',
        fa: 'ژنراتورها (`function*`) توابع توقف‌پذیری هستن که می‌تونن بین هر `.next()` حالت متغیرهای داخلیشون رو نگه دارن و هر وقت صداشون بزنی از ادامه کارشون بیان بیرون.',
      },
      howItWorks: [
        { en: 'Calling `gen()` returns an iterator without running the function body.', fa: 'اولین باری که `gen()` رو صدا می‌زنی، هنوز بدنه رو اجرا نمی‌کنه؛ فقط یه کنترل‌گر تکرار برمی‌گردونه.' },
        { en: '`.next(val)` resumes execution, supplying `val` to the previously paused `yield` expression.', fa: 'با هر `.next(val)` تا `yield` بعدی میره جلو و حتی می‌تونه یه مقدار جدید به جای `yield` قبلی تزریق کنه!' },
      ],
      mistakes: [
        {
          title: { en: 'Forgetting generators are single-pass iterators', fa: 'تلاش برای استفاده دوباره از یه ژنراتور تموم‌شده' },
          problem: {
            en: 'Once a generator returns (`done: true`), reusing the same iterator in another `for...of` yields nothing.',
            fa: 'وقتی یه ژنراتور تموم بشه (`done: true`)، یه بار مصرفه و حلقه بعدی روش هیچ مقداری نمیده!',
          },
          fix: {
            en: 'Invoke the generator function again to obtain a fresh iterator instance.',
            fa: 'برای یه دور جدید، خود تابع `gen()` رو دوباره صدا بزن تا یه نمونه تازه بسازه.',
          },
        },
      ],
      interviewQuestions: [
        {
          question: { en: 'How do generators relate to `async / await`?', fa: 'ژنراتورها چه ربطی به `async / await` دارن؟' },
          answer: {
            en: 'Under the hood, `async / await` behaves like a generator automatically driven by a Promise runner that feeds resolved values back via `.next(val)` and rejections via `.throw(err)`.',
            fa: 'پشت صحنه، `async / await` دقیقاً شبیه یه ژنراتوره که یه موتور خودکار هر وقت `Promise` آماده شد با `.next(val)` بیدارش می‌کنه.',
          },
        },
      ],
      relatedSlugs: ['async-await', 'promises', 'closures'],
    },
  },
];
