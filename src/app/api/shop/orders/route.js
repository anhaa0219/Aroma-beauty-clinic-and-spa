import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ebarimtChoice } from '@/lib/ebarimt';
import { normalizeEmail, normalizePhone } from '@/lib/loyalty';
import { publicBooking } from '@/lib/paymentService';
import { MAX_PRODUCT_QUANTITY } from '@/lib/products';
import { PAYMENT_HOLD_MINUTES } from '@/lib/schedule';
import { paymentToken } from '@/lib/session';
import { getProduct, getShopSettings, heldQuantities } from '@/lib/shopService';
import Product from '@/models/Product';
import ProductOrder from '@/models/ProductOrder';

const MAX_UNPAID_PER_PHONE = 5;
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });
const text = (v) => (typeof v === 'string' ? v.trim() : '');

// PRD-7K4M9X: easy to read out over the phone (no 0/O, 1/I/L). Uniqueness is enforced by the database.
const CODE_CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const newOrderCode = () => `PRD-${Array.from({ length: 6 }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join('')}`;

async function createWithUniqueCode(fields) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await ProductOrder.create({ ...fields, orderId: newOrderCode() });
    } catch (error) {
      if (error.code !== 11000 || attempt >= 5) throw error;
    }
  }
}

// POST { customerName, customerPhone, customerEmail, items: [{ productId, quantity }],
//        delivery?: { address }, ebarimt? }  (no delivery = picked up at the salon)
// → { data: order, payToken }. Names, prices and the delivery fee come from the database, never the browser.
export async function POST(req) {
  try {
    const body = await req.json();
    const customerName = text(body.customerName).slice(0, 80);
    const customerPhone = normalizePhone(text(body.customerPhone));
    const customerEmail = normalizeEmail(text(body.customerEmail));
    if (!customerName) return fail(400, 'Нэрээ бичнэ үү');
    if (!customerPhone) return fail(400, 'Утасны дугаар буруу байна (8 оронтой Монгол дугаар)');
    if (!customerEmail) return fail(400, 'Имэйл хаягаа зөв бичнэ үү');

    let delivery;
    if (body.delivery) {
      const settings = await getShopSettings();
      const address = text(body.delivery.address).slice(0, 300);
      if (!settings.deliveryEnabled) return fail(400, 'Одоогоор хүргэлт хийхгүй байна. Салон дээрээс авна уу.');
      if (address.length < 10) return fail(400, 'Хүргүүлэх хаягаа дэлгэрэнгүй бичнэ үү');
      delivery = { address, fee: settings.deliveryFee };
    }

    const items = [];
    for (const line of Array.isArray(body.items) ? body.items : []) {
      const quantity = line?.quantity;
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_PRODUCT_QUANTITY || items.length >= 20) {
        return fail(400, 'Бараа эсвэл тоо ширхэг буруу байна');
      }
      const product = await getProduct(line.productId);
      if (!product || items.some((i) => i.productId === product.id)) return fail(400, 'Бараа эсвэл тоо ширхэг буруу байна');
      if (product.available < quantity) return fail(409, stockMessage(product.name, product.available));
      items.push({ productId: product.id, name: product.name, price: product.price, quantity, image: product.image, taxCode: product.taxCode || undefined });
    }
    if (!items.length) return fail(400, 'Бараагаа сонгоно уу');

    const ebarimt = await ebarimtChoice(body.ebarimt);
    if (!ebarimt.ok) return fail(400, ebarimt.error);

    await connectToDatabase();
    const unpaid = await ProductOrder.countDocuments({
      customerPhone,
      status: 'AwaitingPayment',
      holdUntil: { $gt: new Date() },
    });
    if (unpaid >= MAX_UNPAID_PER_PHONE) {
      return fail(429, 'Төлөгдөөгүй захиалга олон байна. 15 минутын дараа дахин оролдоно уу.');
    }

    const order = await createWithUniqueCode({
      customerName,
      customerPhone,
      customerEmail,
      items,
      delivery,
      summary: items.map((i) => (i.quantity > 1 ? `${i.name} ×${i.quantity}` : i.name)).join(', '),
      price: items.reduce((sum, i) => sum + i.price * i.quantity, 0) + (delivery?.fee || 0),
      holdUntil: new Date(Date.now() + PAYMENT_HOLD_MINUTES * 60_000),
      payment: { method: 'qpay', status: 'unpaid' },
      ebarimt: ebarimt.value,
    });

    // Two people may have taken the last unit at the same moment: the later order steps back
    const [held, products] = await Promise.all([
      heldQuantities({ before: order }),
      Product.find({ _id: { $in: items.map((i) => i.productId) } }).select('stock').lean(),
    ]);
    const short = items.find((i) => {
      const stock = products.find((p) => String(p._id) === i.productId)?.stock ?? 0;
      return stock - (held[i.productId] || 0) < i.quantity;
    });
    if (short) {
      await ProductOrder.deleteOne({ orderId: order.orderId });
      return fail(409, stockMessage(short.name, 0));
    }

    return NextResponse.json(
      { success: true, data: publicBooking(order.toObject()), payToken: paymentToken(order.orderId) },
      { status: 201 }
    );
  } catch (error) {
    console.error('Shop order error:', error);
    return fail(500, 'Захиалга үүсгэж чадсангүй');
  }
}

const stockMessage = (name, left) =>
  left > 0 ? `${name}: үлдэгдэл ${left} ширхэг байна. Тоогоо багасгана уу.` : `Уучлаарай, ${name} дөнгөж дууслаа.`;
