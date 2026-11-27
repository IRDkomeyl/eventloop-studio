import type { Language } from '../data/uiStrings';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/**
 * Converts ASCII digits to Persian numerals when lang === 'fa'.
 */
export function toPersianDigits(input: number | string): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats numbers or zero-padded indices cleanly for LTR English and RTL Persian.
 */
export function formatIndex(value: number | string, lang: Language): string {
  const str = String(value);
  return lang === 'fa' ? toPersianDigits(str) : str;
}
