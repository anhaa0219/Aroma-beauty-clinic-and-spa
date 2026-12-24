// Shop helpers safe for both browser and server (products themselves live in the database)
export const discountPercent = (p) => (p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

export const MAX_PRODUCT_QUANTITY = 10;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** settings: { deliveryFee, freeDeliveryFrom }. Free from a certain amount on, when the staff set one. */
export const deliveryFeeFor = (settings, subtotal) =>
  settings.freeDeliveryFrom > 0 && subtotal >= settings.freeDeliveryFrom ? 0 : settings.deliveryFee;

/** How the shop is divided: the two brands, and everything else (accessories, other brands, no brand). */
export const SHOP_GROUPS = [
  { key: 'thalgo', brand: 'THALGO', label: 'Thalgo' },
  { key: 'eve-taylor', brand: 'EVE TAYLOR', label: 'Eve Taylor' },
  { key: 'other', brand: '', label: 'Аксессуар, бусад' },
];
const plain = (brand) => String(brand || '').toUpperCase().replace(/[^A-ZА-ЯӨҮЁ0-9]/g, '');
export const shopGroupOf = (brand) => (SHOP_GROUPS.find((g) => g.brand && plain(g.brand) === plain(brand)) || SHOP_GROUPS.at(-1)).key;

/** The groups that have products, each with its own: [{ key, label, products }] */
export const groupProducts = (products) =>
  SHOP_GROUPS.map((g) => ({ ...g, products: products.filter((p) => shopGroupOf(p.brand) === g.key) })).filter((g) => g.products.length);

function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Random products, one from each group in turn, so that no brand fills the row. Different on every call. */
export function mixProducts(products, count) {
  const piles = shuffle(groupProducts(products).map((g) => shuffle(g.products)));
  const picked = [];
  for (let i = 0; picked.length < count && piles.some((pile) => pile.length); i++) {
    const next = piles[i % piles.length].pop();
    if (next) picked.push(next);
  }
  return picked;
}
