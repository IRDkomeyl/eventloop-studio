import type { Language } from './uiStrings';
import type { ChallengeDTO } from '../services/api';

interface ChallengeLocaleCopy {
  title: string;
  description: string;
}

const SEEDED_CHALLENGE_FA: Record<string, ChallengeLocaleCopy> = {
  '11111111-1111-4111-8111-111111111101': {
    title: 'اجرای همگام در برابر setTimeout(0)',
    description:
      'حتی با تاخیر صفر میلی‌ثانیه، setTimeout کالبک را به Web APIs می‌سپارد و وارد صف Macrotask می‌کند—که فقط بعد از خالی شدن کامل Call Stack اجرا می‌شود.',
  },
  '11111111-1111-4111-8111-111111111102': {
    title: 'اولویت صف Microtask بر Macrotask',
    description:
      'واکنش‌های Promise (مثل .then) وارد صف فوری Microtask می‌شوند در حالی که setTimeout به Macrotask می‌رود. Event Loop همیشه قبل از برداشتن حتی یک Macrotask، تمام Microtaskها را خالی می‌کند.',
  },
  '11111111-1111-4111-8111-111111111103': {
    title: 'تلهٔ اجرای همگام Executor داخل Promise',
    description:
      'تابعی که به new Promise((resolve) => ...) می‌دهید همان لحظه و به‌صورت همگام اجرا می‌شود! فقط ادامهٔ .then() به صف Microtask منتقل می‌شود.',
  },
  '11111111-1111-4111-8111-111111111104': {
    title: 'تداخل زنجیره Promiseها و queueMicrotask',
    description:
      'کالبک‌های زنجیره‌شدهٔ .then() همه با هم زمان‌بندی نمی‌شوند—هر حلقه فقط پس از تمام شدن حلقه قبلی وارد صف Microtask می‌شود و با بقیه میکروتسک‌ها نوبت می‌گیرد.',
  },
  '11111111-1111-4111-8111-111111111105': {
    title: 'ترتیب کلاسیک تعلیق در async / await',
    description:
      'کد قبل از await به‌صورت همگام اجرا می‌شود. روی await، تابع async متوقف شده و ادامه بدنه‌اش را به‌عنوان واکنش Promise در صف Microtask می‌گذارد.',
  },
  '11111111-1111-4111-8111-111111111106': {
    title: 'کلوژر حلقه: تفاوت var و let با setTimeout',
    description:
      'متغیر var یک جایگاه مشترک بین همه دورهای حلقه دارد، اما let در هر تکرار یک متغیر مستقل می‌سازد تا هنگام اجرای Macrotaskها مقدار درست را نگه دارد.',
  },
  '11111111-1111-4111-8111-111111111107': {
    title: 'تایمرهای تودرتو و تخلیه Microtask بین هر Macrotask',
    description:
      'پس از پایان هر تک Macrotask، Event Loop دوباره کل صف Microtask را خالی می‌کند و بعد سراغ تایمر آماده بعدی در Web APIs می‌رود.',
  },
  '11111111-1111-4111-8111-111111111108': {
    title: 'خطای Promise، بازیابی با .catch() و عبور .finally()',
    description:
      'متد .catch() یک ردشدگی را به مقدار موفق تبدیل می‌کند، در حالی که .finally() بدون دریافت آرگومان اجرا شده و مقدار بالادستی را دست‌نخورده عبور می‌دهد.',
  },
  '11111111-1111-4111-8111-111111111109': {
    title: 'پینگ‌پنگ دوتایی await بین دو تابع async',
    description:
      'چند تابع async هم‌زمان روی هر مرز await نوبت را به صف Microtask می‌سپارند و قدم‌به‌قدم در کنار زنجیره‌های Promise به ترتیب FIFO اجرا می‌شوند.',
  },
  '11111111-1111-4111-8111-111111111110': {
    title: 'برگرداندن Promise داخل .then() (قانون ۲ تیک)',
    description:
      'برگرداندن یک Promise آماده‌شده داخل .then() فوری باز نمی‌شود—موتور طبق استاندارد یک PromiseResolveThenableJob در صف می‌گذارد که باعث تاخیر میکروتسکی اضافه می‌شود.',
  },
};

export function localizeChallenge(
  challenge: ChallengeDTO,
  lang: Language
): { title: string; description: string } {
  if (lang === 'fa') {
    const localized = SEEDED_CHALLENGE_FA[challenge.id];
    if (localized) return localized;
  }
  return {
    title: challenge.title,
    description: challenge.description,
  };
}
