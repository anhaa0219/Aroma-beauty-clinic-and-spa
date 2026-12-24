import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { GIFT_ITEM_ID, giftExpiry, isGiftAmount, isGiftExpired } from '@/lib/gift';
import { getGiftSettings } from '@/lib/giftStore';
import { isValidDate } from '@/lib/schedule';
import { normalizePhone } from '@/lib/loyalty';
import { createProductOrder } from '@/lib/shopService';
import { formatMoney } from '@/lib/formatters';
import ProductOrder from '@/models/ProductOrder';

// Paid gift cards (login enforced in proxy.js)
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });
const FIELDS = 'orderId customerName customerPhone gift payment.paidAt payment.simulated payment.method';

export async function GET() {
  try {
    await connectToDatabase();
    const cards = await ProductOrder.find({ gift: { $exists: true }, 'payment.status': 'paid' }).select(FIELDS).sort({ createdAt: -1 }).limit(1000).lean();
    return NextResponse.json({ success: true, data: cards, settings: await getGiftSettings() });
  } catch (error) {
    console.error('Admin gift cards error:', error);
    return fail(500, 'Бэлгийн карт ачаалж чадсангүй');
  }
}

// POST { amount, to, customerName, customerPhone, message? } — a card paid for at the salon
export async function POST(req) {
  try {
    const body = await req.json();
    const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
    const { amount } = body;
    const to = text(body.to, 60);
    const customerName = text(body.customerName, 80);
    const customerPhone = normalizePhone(text(body.customerPhone, 20));
    if (!isGiftAmount(amount)) return fail(400, 'Дүнгээ зөв бичнэ үү');
    if (!to) return fail(400, 'Хэнд бэлэглэхийг бичнэ үү');
    if (!customerName) return fail(400, 'Авсан хүний нэрийг бичнэ үү');
    if (!customerPhone) return fail(400, 'Утасны дугаар буруу байна');
    await connectToDatabase();
    const { months } = await getGiftSettings();
    const now = new Date();
    const name = `Бэлгийн карт ${formatMoney(amount)}`;
    const order = await createProductOrder({
      customerName,
      customerPhone,
      items: [{ productId: GIFT_ITEM_ID, name, price: amount, quantity: 1 }],
      gift: { to, message: text(body.message, 120), amount, balance: amount, months, expiresAt: giftExpiry(now, months) },
      summary: name,
      price: amount,
      status: 'Completed',
      completedAt: now,
      payment: { method: 'salon', status: 'paid', paidAmount: amount, paidAt: now },
    });
    return NextResponse.json({ success: true, data: await ProductOrder.findById(order._id).select(FIELDS).lean() }, { status: 201 });
  } catch (error) {
    console.error('Admin gift card create error:', error);
    return fail(500, 'Карт үүсгэж чадсангүй');
  }
}

// PATCH { orderId, expiresAt: 'YYYY-MM-DD' } gives the card another last day.
// PATCH { orderId, use: amount } takes money off the card; { orderId, undo: useId } gives it back.
// The balance is part of the filter, so two tills can't spend the same money.
export async function PATCH(req) {
  try {
    const { orderId, use, undo, expiresAt } = await req.json();
    if (typeof orderId !== 'string') return fail(400, 'Буруу хүсэлт');
    await connectToDatabase();
    const paid = { orderId, 'payment.status': 'paid' };
    let card = null;
    if (expiresAt !== undefined) {
      if (typeof expiresAt !== 'string' || !isValidDate(expiresAt)) return fail(400, 'Өдрөө зөв сонгоно уу');
      card = await ProductOrder.findOneAndUpdate({ ...paid, gift: { $exists: true } }, { $set: { 'gift.expiresAt': expiresAt } }, { returnDocument: 'after' }).select(FIELDS).lean();
    } else if (undo !== undefined) {
      if (typeof undo !== 'string' || !mongoose.isValidObjectId(undo)) return fail(400, 'Буруу хүсэлт');
      const amount = (await ProductOrder.findOne(paid).lean())?.gift?.uses.find((u) => String(u._id) === undo)?.amount;
      if (!amount) return fail(404, 'Бичилт олдсонгүй');
      card = await ProductOrder.findOneAndUpdate(
        { ...paid, 'gift.uses._id': undo },
        { $pull: { 'gift.uses': { _id: undo } }, $inc: { 'gift.balance': amount } },
        { returnDocument: 'after' }
      ).select(FIELDS).lean();
    } else {
      if (!Number.isInteger(use) || use < 1) return fail(400, 'Дүнгээ зөв бичнэ үү');
      const found = await ProductOrder.findOne(paid).select('gift').lean();
      if (found?.gift && isGiftExpired(found.gift)) return fail(409, 'Картын хугацаа дууссан. Хэрэв зөвшөөрвөл хугацааг нь сунгана уу.');
      card = await ProductOrder.findOneAndUpdate(
        { ...paid, 'gift.balance': { $gte: use } },
        { $inc: { 'gift.balance': -use }, $push: { 'gift.uses': { amount: use, at: new Date() } } },
        { returnDocument: 'after' }
      ).select(FIELDS).lean();
      if (!card) return fail(409, 'Үлдэгдэл хүрэлцэхгүй байна');
    }
    return card ? NextResponse.json({ success: true, data: card }) : fail(404, 'Карт олдсонгүй');
  } catch (error) {
    console.error('Admin gift card update error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}
