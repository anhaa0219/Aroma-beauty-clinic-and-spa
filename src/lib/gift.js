// Gift card rules, safe for both browser and server
export const GIFT_AMOUNTS = [100_000, 200_000, 300_000, 500_000];
export const GIFT_MIN = 50_000;
export const GIFT_MAX = 3_000_000;
export const GIFT_ITEM_ID = 'gift-card';

export const isGiftAmount = (v) => Number.isInteger(v) && v >= GIFT_MIN && v <= GIFT_MAX && v % 1000 === 0;

export const GIFT_MAX_MONTHS = 60;
export const GIFT_DEFAULTS = {
  enabled: true,
  months: 3,
  terms: [
    'Салон дээр кодоо хэлж, үйлчилгээ эсвэл бараанд ашиглана.',
    'Дүнг хэсэгчлэн ашиглаж болно. Үлдэгдэл хугацаа дуустал картанд хадгалагдана.',
    'Бэлэн мөнгөөр солихгүй.',
    'Кодоо бусдад бүү харуулаарай. Код мэдсэн хүн картыг ашиглах боломжтой.',
  ],
};

/** Today in Ulaanbaatar (always UTC+8), YYYY-MM-DD */
const localDate = (at) => new Date(new Date(at).getTime() + 8 * 3_600_000).toISOString().slice(0, 10);

/** The last day a card bought at `at` can be used, YYYY-MM-DD; '' = no end. 30 November + 3 months = 28 February. */
export function giftExpiry(at, months) {
  if (!months) return '';
  const [y, m, d] = localDate(at).split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay))).toISOString().slice(0, 10);
}
export const isGiftExpired = (gift, now = Date.now()) => !!gift.expiresAt && gift.expiresAt < localDate(now);
