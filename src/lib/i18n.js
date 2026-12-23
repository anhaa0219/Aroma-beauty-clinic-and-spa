// The site is written in Mongolian; English is looked up by the Mongolian text. A text without a
// translation (for example a product the staff just added) simply stays Mongolian.
import { EN, EN_PATTERNS } from '@/lib/en';

export const LANG_COOKIE = 'aroma-lang';

export function rememberLang(lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

const fill = (text, args) => text.replace(/\{(\d)\}/g, (_, i) => args[i] ?? '');

function toEnglish(text) {
  if (typeof text !== 'string') return text;
  const exact = EN[text];
  if (exact !== undefined) return exact;
  for (const [pattern, english] of EN_PATTERNS) {
    const match = text.match(pattern);
    if (match) return fill(english, match.slice(1).map((part) => toEnglish(part)));
  }
  return text;
}

const mn = (text, ...args) => (args.length ? fill(text, args) : text);
mn.lang = 'mn';
const en = (text, ...args) => (args.length ? fill(toEnglish(text), args) : toEnglish(text));
en.lang = 'en';

/** The same function every time, so it is safe in React dependency lists. */
export const translator = (lang) => (lang === 'en' ? en : mn);

/** "Massage ×2, Facial" */
export const itemsText = (order, t) =>
  order.items?.length
    ? order.items.map((i) => `${t(i.serviceName)}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')
    : t(order.serviceName);

export const EN_METADATA = {
  title: { absolute: 'Aroma Beauty Clinic & Spa | Ulaanbaatar', template: '%s | Aroma Spa' },
  description: 'Aroma Beauty Clinic & Spa in Ulaanbaatar: Thalgo marine spa, facial and body care, massage. Book online.',
};
