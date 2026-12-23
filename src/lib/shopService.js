// Server-only: products, stock and delivery settings of the online shop
import { cache } from 'react';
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
  featured: !!p.featured,
  available: Math.max(0, p.stock - (held[String(p._id)] || 0)),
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
export async function takeFromStock(order) {
  await Product.bulkWrite(
    order.items.map((l) => ({ updateOne: { filter: { _id: l.productId }, update: { $inc: { stock: -l.quantity } } } }))
  );
}

export async function getShopSettings() {
  await connectToDatabase();
  const s = await ShopSettings.findById('shop').lean();
  return { deliveryEnabled: !!s?.deliveryEnabled, deliveryFee: s?.deliveryFee || 0 };
}
