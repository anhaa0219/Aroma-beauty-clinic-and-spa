// Server-only: news and promotions
import { unstable_cache } from 'next/cache';
import { connectToDatabase } from '@/lib/mongodb';
import { discountPercent } from '@/lib/products';
import { formatMoney } from '@/lib/formatters';
import { LOYALTY_RULES } from '@/lib/loyalty';
import { salonNow } from '@/lib/schedule';
import { salonInfo } from '@/lib/data';
import News from '@/models/News';

export const NEWS_TAG = 'news';

const MAX_ITEMS = 5;
const MIN_ITEMS = 3;

const ACTIONS = {
  booking: { href: '/booking', label: 'Цаг захиалах' },
  shop: { href: '/shop', label: 'Бүтээгдэхүүн үзэх' },
  call: { href: `tel:${salonInfo.details.bookingPhone}`, label: 'Залгах' },
};

const current = () => ({ archived: { $ne: true }, $or: [{ endsAt: { $in: [null, ''] } }, { endsAt: { $gte: salonNow().date } }] });

/** The line above the menu: the newest promotion, or null. */
export const getPromoLine = unstable_cache(
  async () => {
    await connectToDatabase();
    const promo = await News.findOne({ ...current(), promo: true }).sort({ createdAt: -1 }).select('title').lean();
    return promo && { title: promo.title };
  },
  ['promo-line', 'v1'],
  { tags: [NEWS_TAG], revalidate: 300 }
);

/**
 * What the home page shows: the staff's own items (promotions first, ended ones left out). When there are
 * few, products on sale and the loyalty programme fill the section, so it is never empty.
 */
export async function homeNews(products) {
  await connectToDatabase();
  const written = await News.find(current())
    .sort({ promo: -1, createdAt: -1 })
    .limit(MAX_ITEMS)
    .lean();
  const items = written.map((n) => ({
    id: String(n._id),
    title: n.title,
    text: n.text || '',
    promo: !!n.promo,
    image: n.image || '',
    endsAt: n.endsAt || '',
    action: ACTIONS[n.action] || null,
  }));

  // A shop with one product already shows it large on the page
  const onSale = (products.length > 1 ? products : []).filter((p) => p.available && discountPercent(p) > 0).sort((a, b) => discountPercent(b) - discountPercent(a));
  for (const p of onSale.slice(0, Math.max(0, MIN_ITEMS - 1 - items.length))) {
    items.push({
      id: `sale-${p.id}`,
      title: `${p.name} ${discountPercent(p)}% хямдарлаа`,
      text: `${formatMoney(p.oldPrice)} байсан, одоо ${formatMoney(p.price)}.`,
      promo: true,
      image: p.image,
      imageCutout: p.imageCutout,
      endsAt: '',
      action: { href: `/shop/${p.id}`, label: 'Худалдан авах' },
    });
  }
  if (items.length < MIN_ITEMS) {
    const { minSpend, months } = LOYALTY_RULES[0];
    items.push({
      id: 'loyalty',
      title: 'Loyalty Member болоорой',
      text: `Нийт ${formatMoney(minSpend)}-ийн үйлчилгээ авахад ${months} сарын гишүүнчлэл автоматаар нээгдэнэ.`,
      promo: false,
      image: '',
      endsAt: '',
      action: { href: '/account', label: 'Дэлгэрэнгүй' },
    });
  }
  return items;
}
