import type { Language } from '../data/uiStrings';
import type { SimulationError } from './types';

/**
 * Translates deterministic AST engine explanations into warm, approachable Persian
 * when FA is active, keeping inline JS identifiers wrapped in backticks (always LTR).
 */
export function localizeEngineExplanation(explanation: string, lang: Language): string {
  if (lang === 'en') return explanation;

  if (explanation.startsWith('Script execution started: <global>')) {
    return 'برنامه استارت خورد! فضای اصلی `<global>` رفت روی میز کار (`Call Stack`) تا خط‌به‌خط کدها رو بخونه.';
  }
  if (explanation.startsWith('Synchronous script finished: <global>')) {
    return 'کدهای همگام (خط به خط) تموم شدن؛ پس فریم `<global>` از روی `Call Stack` برداشته شد.';
  }
  if (explanation.startsWith('Event Loop is idle:')) {
    return 'همه‌چیز آروم و تمومه (`idle`)! نه روی میز کار کدی مونده، نه توی صف‌های انتظار و `Web APIs` چیزی هست.';
  }

  let match = explanation.match(/^Executing statement at line (\d+)\.$/);
  if (match) {
    return `الان‌ داریم دستور خط \`${match[1]}\` رو اجرا می‌کنیم.`;
  }

  match = explanation.match(/^Entered (.+?) — pushed frame onto the Call Stack\.$/);
  if (match) {
    return `وارد تابع \`${match[1]}\` شدیم — یه فریم تازه براش رفت بالای \`Call Stack\`.`;
  }

  match = explanation.match(/^Finished (.+?) — popped frame off the Call Stack\.$/);
  if (match) {
    return `کار تابع \`${match[1]}\` تموم شد — پس از روی \`Call Stack\` اومد پایین.`;
  }

  match = explanation.match(/^Called async (.+?) — pushed frame onto the Call Stack\.$/);
  if (match) {
    return `تابع ناهمگام \`async ${match[1]}\` صدا زده شد و رفت بالای \`Call Stack\`.`;
  }

  match = explanation.match(
    /^async (.+?) completed — popped frame off the Call Stack and settled its Promise\.$/
  );
  if (match) {
    return `تابع \`async ${match[1]}\` کامل تموم شد — از پشته خارج شد و \`Promise\` خروجیش نهایی (settled) شد.`;
  }

  match = explanation.match(
    /^async (.+?) threw an uncaught error — popped frame and rejected its Promise\.$/
  );
  if (match) {
    return `توی \`async ${match[1]}\` خطا رخ داد — از پشته اومد بیرون و \`Promise\` اون \`rejected\` شد.`;
  }

  match = explanation.match(
    /^await paused (.+?) — popped frame off the Call Stack and queued its continuation in the Microtask Queue\.$/
  );
  if (match) {
    return `اینجا \`await\` گفت یه لحظه صبر کن! اجرای \`${match[1]}\` موقتاً متوقف شد، از پشته کنار رفت و ادامه کارش رفت توی صف فوری \`Microtask Queue\`.`;
  }

  match = explanation.match(
    /^await paused (.+?) — popped frame off the Call Stack until the awaited Promise settles\.$/
  );
  if (match) {
    return `کلیدواژه \`await\` اجرای \`${match[1]}\` رو معلق کرد و از پشته کنارش گذاشت تا وقتی \`Promise\` جواب بده.`;
  }

  match = explanation.match(/^console\.(\w+)\(\) printed "([\s\S]*)" to the Console\.$/);
  if (match) {
    return `دستور \`console.${match[1]}()\` عبارت \`${match[2]}\` رو توی کنسول چاپ کرد.`;
  }

  match = explanation.match(
    /^setTimeout\(\.\.\., (\d+)ms\) handed callback to Web APIs \(scheduled for t=(\d+)ms\)\.$/
  );
  if (match) {
    return `تایمر \`setTimeout(..., ${match[1]}ms)\` کارش رو سپرد به دستیار مرورگر (\`Web APIs\`) که سر زمان \`t=${match[2]}ms\` خبرش کنه.`;
  }

  match = explanation.match(/^clearTimeout\((\d+)\) cancelled pending timer "(.+?)" in Web APIs\.$/);
  if (match) {
    return `دستور \`clearTimeout(${match[1]})\` تایمر در حال انتظار \`${match[2]}\` رو توی \`Web APIs\` لغو کرد.`;
  }

  match = explanation.match(
    /^clearTimeout\((\d+)\) cancelled queued timer "(.+?)" in the Macrotask Queue\.$/
  );
  if (match) {
    return `دستور \`clearTimeout(${match[1]})\` تایمر \`${match[2]}\` رو که توی صف \`Macrotask Queue\` منتظر نوبت بود پاک کرد.`;
  }

  if (explanation.startsWith('queueMicrotask() added callback')) {
    return 'تابع `queueMicrotask()` کالبک رو مستقیم فرستاد توی صف فوری `Microtask Queue`.';
  }

  match = explanation.match(
    /^Promise is already (\w+); "(.+?)" is enqueued directly in the Microtask Queue\.$/
  );
  if (match) {
    return `این \`Promise\` از قبل \`${match[1]}\` شده؛ پس واکنش \`${match[2]}\` معطل نموند و مستقیم رفت توی \`Microtask Queue\`.`;
  }

  match = explanation.match(
    /^Registered "(.+?)" reaction on pending Promise \(will enter Microtask Queue once settled\)\.$/
  );
  if (match) {
    return `واکنش \`${match[1]}\` روی یه \`Promise\` در حال انتظار ثبت شد؛ به محض اینکه جواب بیاد میره توی \`Microtask Queue\`.`;
  }

  match = explanation.match(
    /^Call Stack is empty\. Event Loop prioritizes draining the Microtask Queue \((\d+) pending\)\.$/
  );
  if (match) {
    return `میز کار (\`Call Stack\`) خالی شد! حالا Event Loop قبل از هر چیز باید همه کارهای صف VIP (\`Microtask Queue\` · ${match[1]} مورد) رو خالی کنه.`;
  }

  match = explanation.match(
    /^Event Loop dequeued "(.+?)" from (.+?) onto the Call Stack\.$/
  );
  if (match) {
    return `نوبتش رسید! Event Loop تسک \`${match[1]}\` رو از \`${match[2]}\` برداشت و گذاشت روی \`Call Stack\`.`;
  }

  match = explanation.match(/^Completed "(.+?)" — popped frame off the Call Stack\.$/);
  if (match) {
    return `کار تسک \`${match[1]}\` هم تموم شد و از \`Call Stack\` اومد پایین.`;
  }

  match = explanation.match(
    /^(.+?): Web API timer "(.+?)" reached t=(\d+)ms and moved into the Macrotask Queue\.$/
  );
  if (match) {
    return `زمان‌سنج تایمر \`${match[2]}\` به \`t=${match[3]}ms\` رسید؛ پس از \`Web APIs\` منتقل شد به صف عادی \`Macrotask Queue\`.`;
  }

  return explanation;
}

/**
 * Localizes AST parser, security policy, safety guard, and runtime errors for EN/FA.
 */
export function localizeSimulationError(
  error: SimulationError,
  lang: Language
): { title: string; message: string } {
  if (lang === 'en') {
    const titleBase =
      error.type === 'guard'
        ? 'Safety Guard Halted Execution'
        : error.type === 'syntax'
          ? 'JavaScript Syntax Error'
          : error.type === 'security'
            ? 'Sandbox Security Policy'
            : 'Runtime Error';
    return {
      title: `${titleBase}${error.line ? ` (Line ${error.line})` : ''}`,
      message: error.message,
    };
  }

  const titleBaseFa =
    error.type === 'guard'
      ? 'توقف خودکار توسط محافظ ایمنی'
      : error.type === 'syntax'
        ? 'خطای نگارشی جاوااسکریپت'
        : error.type === 'security'
          ? 'محدودیت امنیتی سندباکس'
          : 'خطای زمان اجرا';
  const title = `${titleBaseFa}${error.line ? ` (خط ${error.line})` : ''}`;

  const msg = error.message;
  if (msg === 'Editor is empty. Write some JavaScript to simulate.') {
    return {
      title,
      message: 'ادیتور خالیه! یه تکه کد جاوااسکریپت بنویس تا بتونیم شبیه‌سازیش کنیم.',
    };
  }
  if (msg === 'Syntax error while parsing JavaScript.') {
    return { title, message: 'توی نوشتن ساختار کد جاوااسکریپت خطای نگارشی هست.' };
  }
  if (msg === 'The "with" statement is disallowed in strict sandbox mode.') {
    return { title, message: 'دستور `with` در حالت ایزوله و Strict سندباکس مجاز نیست.' };
  }
  if (msg === 'Dynamic import() expressions are blocked inside the sandbox.') {
    return { title, message: 'بارگذاری پویا با `import()` داخل سندباکس بسته شده است.' };
  }
  if (msg === 'Async generator functions (async function*) are not supported in the simulator.') {
    return { title, message: 'توابع `async function*` فعلاً توی شبیه‌ساز پشتیبانی نمیشن.' };
  }
  if (msg === 'Dynamic constructor code-generation escapes are disabled in the sandbox.') {
    return { title, message: 'ساخت کد پویا از طریق `.constructor` توی سندباکس مسدود شده است.' };
  }
  if (msg === 'Simulation aborted by safety guard.') {
    return { title, message: 'اجرای کد توسط محافظ ایمنی سندباکس متوقف شد.' };
  }

  let match = msg.match(/^Reserved runtime prefix "(.+?)" is not permitted in user code\.$/);
  if (match) {
    return { title, message: `پیشوند رزرو‌شده موتور (\`${match[1]}\`) توی کد کاربر مجاز نیست.` };
  }

  match = msg.match(/^Shadowing or binding "(.+?)" is disabled in the sandbox\.$/);
  if (match) {
    return { title, message: `تعریف یا بازنویسی \`${match[1]}\` توی سندباکس مجاز نیست.` };
  }

  match = msg.match(/^Access to "(.+?)" is disabled in the sandbox\.$/);
  if (match) {
    return { title, message: `دسترسی به \`${match[1]}\` به دلایل امنیتی توی سندباکس بسته شده است.` };
  }

  match = msg.match(/^Infinite Loop Guard triggered at line (\d+): loop exceeded (\d+) iterations\.$/);
  if (match) {
    return {
      title,
      message: `محافظ حلقه بی‌نهایت در خط ${match[1]} فعال شد: حلقه از ${match[2]} دور بیشتر چرخید و متوقف شد.`,
    };
  }

  match = msg.match(
    /^Maximum call stack depth \((\d+)\) exceeded (?:while calling|in async) (.+?) at line (\d+)\.$/
  );
  if (match) {
    return {
      title,
      message: `سقف مجاز پشته (${match[1]} فریم) هنگام اجرای \`${match[2]}\` در خط ${match[3]} پر شد (احتمال بازگشت بی‌نهایت).`,
    };
  }

  match = msg.match(/^Execution halted: simulation exceeded (\d+) steps.*$/);
  if (match) {
    return {
      title,
      message: `اجرا متوقف شد: شبیه‌سازی از سقف ${match[1]} مرحله گذشت (احتمال حلقه بی‌نهایت میکروتسک یا بازگشت).`,
    };
  }

  match = msg.match(/^(AST instrumentation failed|Compilation error): ([\s\S]+)$/);
  if (match) {
    return { title, message: `خطای آماده‌سازی کد: ${match[2]}` };
  }

  if (error.type === 'syntax') {
    return { title, message: `خطای نحوی (Syntax): ${msg}` };
  }

  return { title, message: msg };
}
