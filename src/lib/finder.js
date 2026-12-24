// "What suits you?": three answers → a treatment and a product. Works on whatever the staff have in the
// lists now, by the words in their names, so nothing has to be set up for a new treatment.
export const GOALS = [
  { key: 'relax', label: 'Биеэ амраах', hint: 'Массаж, спа багц' },
  { key: 'moisture', label: 'Арьсаа чийгшүүлэх', hint: 'Хуурай, хөндүүрлэсэн арьсанд' },
  { key: 'clear', label: 'Арьсаа гүн цэвэрлэх', hint: 'Тослог, батгатай, бүдэг арьсанд' },
  { key: 'young', label: 'Арьсаа чангалах', hint: 'Залуужуулах арчилгаа' },
  { key: 'hair', label: 'Үс, хуйхаа арчлах', hint: 'Гүн цэвэрлэгээ, чийгшүүлэлт' },
];
export const TIMES = [
  { key: 60, label: '1 цаг хүртэл' },
  { key: 90, label: '1 цаг хагас хүртэл' },
  { key: Infinity, label: 'Хугацаа хамаагүй' },
];
export const BUDGETS = [
  { key: 130_000, label: '₮130,000 хүртэл' },
  { key: 200_000, label: '₮200,000 хүртэл' },
  { key: Infinity, label: 'Үнэ хамаагүй' },
];

const RULES = {
  // Massages for pregnant women and children are for them only
  relax: { service: (s) => s.category === 'Body Spa' && /багц|массаж|иллэг/i.test(s.name) && !/жирэмсэн|хүүхд/i.test(s.name), product: /лаа$|candle|биеийн/i },
  moisture: { service: (s) => s.category === 'Facial' && /чийгшүүл/i.test(s.name), product: /чийгшүүл|hydra/i },
  clear: { service: (s) => s.category === 'Facial' && /тослог|гуужуул|карбокси|цэвэрл/i.test(s.name), product: /гэрэлтүүл|radiance|тослог/i },
  young: { service: (s) => s.category === 'Facial' && /залуужуул|өргөх|коллаген/i.test(s.name), product: /залуужуул|чангал|дүүргэх/i },
  hair: { service: (s) => s.category === 'Hair', product: /(^|[\s,])үс[\s,]/i },
};

const stars = (item) => item.rating?.average || 0;
const forOneAge = (s) => /\d+\+/.test(s.name); // "40+": offered, but never as the first choice
const over = (value, limit) => (limit === Infinity ? 0 : Math.max(0, value / limit - 1));

/** { services: best first (up to 3), exact: false when nothing fits the time and budget, product } */
export function findFor({ goal, minutes, budget }, services, products) {
  const rule = RULES[goal];
  const excess = (s) => over(s.durationMinutes, minutes) + over(s.price, budget);
  // Someone who said how long they have gets a treatment that uses that time
  const longer = (a, b) => b.durationMinutes - a.durationMinutes;
  const ranked = services
    .filter(rule.service)
    .sort((a, b) => excess(a) - excess(b) || forOneAge(a) - forOneAge(b) || (minutes !== Infinity && longer(a, b)) || stars(b) - stars(a) || longer(a, b) || a.price - b.price);
  const fitting = ranked.filter((s) => excess(s) === 0);
  const [product] = products
    .filter((p) => p.available && rule.product.test(`${p.name}, ${p.tagline}`))
    .sort((a, b) => stars(b) - stars(a) || a.price - b.price);
  return { services: (fitting.length ? fitting : ranked.slice(0, 1)).slice(0, 3), exact: fitting.length > 0, product };
}
