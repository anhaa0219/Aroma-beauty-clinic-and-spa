// Server-only: products, stock and delivery settings of the online shop
import { randomInt } from 'node:crypto';
import { cache } from 'react';
import { revalidateTag, unstable_cache } from 'next/cache';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductOrder from '@/models/ProductOrder';
import ShopSettings from '@/models/ShopSettings';

/**
 * Units being paid for right now: { productId: quantity }. Stock itself only goes down when an order is
 * paid, so an abandoned checkout frees its units by itself when the hold runs out.
 * before: count only orders created before this one (settles two people taking the last unit at once)
 */
export async function heldQuantities({ before } = {}) {
  const rows = await ProductOrder.aggregate([
    {
      $match: {
        status: 'AwaitingPayment',
        holdUntil: { $gt: new Date() },
        ...(before && {
          $or: [{ createdAt: { $lt: before.createdAt } }, { createdAt: before.createdAt, orderId: { $lt: before.orderId } }],
        }),
      },
    },
    { $unwind: '$items' },
    { $group: { _id: '$items.productId', quantity: { $sum: '$items.quantity' } } },
  ]);
  return Object.fromEntries(rows.map((r) => [r._id, r.quantity]));
}

const toPublic = (p, held) => ({
  id: String(p._id),
  name: p.name,
  brand: p.brand || '',
  price: p.price,
  oldPrice: p.oldPrice || 0,
  image: p.image || '',
  imageCutout: !!p.imageCutout,
  tagline: p.tagline || '',
  description: p.description || '',
  size: p.size || '',
  usage: p.usage || '',
  notice: p.notice || '',
  taxCode: p.taxCode || '',
  available: p.price ? Math.max(0, p.stock - (held[String(p._id)] || 0)) : 0, // without a price it isn't for sale online
});

// Products for the public shop: newest first, sold-out ones last
export async function listProducts() {
  await connectToDatabase();
  const [products, held] = await Promise.all([
    Product.find({ archived: { $ne: true } }).sort({ createdAt: -1 }).lean(),
    heldQuantities(),
  ]);
  const list = products.map((p) => toPublic(p, held));
  return [...list.filter((p) => p.available), ...list.filter((p) => !p.available)];
}

// For showing pages quickly. The admin and every sale refresh it; an order always checks the live stock and price.
export const SHOP_TAG = 'shop';
const cached = (load, key) => unstable_cache(load, ['shop', key, 'v1'], { tags: [SHOP_TAG], revalidate: 30 });
export const getCachedProducts = cached(listProducts, 'products');
export const getCachedShopSettings = cached(() => getShopSettings(), 'settings');
export const getCachedProduct = async (id) => (await getCachedProducts()).find((p) => p.id === id) || null;
export const refreshShop = () => revalidateTag(SHOP_TAG, { expire: 0 });

export const getProduct = cache(async (id) => {
  if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) return null;
  await connectToDatabase();
  const [product, held] = await Promise.all([
    Product.findOne({ _id: id, archived: { $ne: true } }).lean(),
    heldQuantities(),
  ]);
  return product ? toPublic(product, held) : null;
});

// Called once per order, right after it was marked paid
const changeStock = async (order, sign) => {
  if (order.gift) return; // nothing leaves the shelf
  await Product.bulkWrite(
    order.items.map((l) => ({ updateOne: { filter: { _id: l.productId }, update: { $inc: { stock: sign * l.quantity } } } }))
  );
  refreshShop();
};
export const takeFromStock = (order) => changeStock(order, -1);
export const returnToStock = (order) => changeStock(order, 1); // cancelled before it was handed over

const MAX_UNPAID_PER_PHONE = 5;
export const tooManyUnpaid = async (customerPhone) =>
  (await ProductOrder.countDocuments({ customerPhone, status: 'AwaitingPayment', holdUntil: { $gt: new Date() } })) >= MAX_UNPAID_PER_PHONE;

// PRD-7K4M9X: easy to read out over the phone (no 0/O, 1/I/L). Uniqueness is enforced by the database.
const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const randomCode = (length) => Array.from({ length }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('');

// fields.gift (without a code) makes a gift card: each gets its own code, like AROMA-7K4M-9XQ2
export async function createProductOrder(fields) {
  for (let attempt = 1; ; attempt++) {
    try {
      const gift = fields.gift && { ...fields.gift, code: `AROMA-${randomCode(4)}-${randomCode(4)}` };
      return await ProductOrder.create({ ...fields, ...(gift && { gift }), orderId: `PRD-${randomCode(6)}` });
    } catch (error) {
      if (error.code !== 11000 || attempt >= 5) throw error;
    }
  }
}

// Used until the staff save another amount at /admin/products (0 there turns it off)
const FREE_DELIVERY_FROM = 200_000;

export async function getShopSettings() {
  await connectToDatabase();
  const s = await ShopSettings.findById('shop').lean();
  return { deliveryEnabled: !!s?.deliveryEnabled, deliveryFee: s?.deliveryFee || 0, freeDeliveryFrom: s?.freeDeliveryFrom ?? FREE_DELIVERY_FROM };
}
