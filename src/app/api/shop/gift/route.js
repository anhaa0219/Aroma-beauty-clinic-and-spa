import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { ebarimtChoice } from '@/lib/ebarimt';
import { formatMoney } from '@/lib/formatters';
import { GIFT_ITEM_ID, isGiftAmount } from '@/lib/gift';
import { getGiftSettings } from '@/lib/giftStore';
import { normalizeEmail, normalizePhone } from '@/lib/loyalty';
import { publicBooking } from '@/lib/paymentService';
import { PAYMENT_HOLD_MINUTES } from '@/lib/schedule';
import { paymentToken } from '@/lib/session';
import { createProductOrder, tooManyUnpaid } from '@/lib/shopService';

const fail = (status, error) => NextResponse.json({ success: false, error }, { status });
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// POST { customerName, customerPhone, customerEmail, gift: { amount, to, message? }, ebarimt? } → { data: order, payToken }
export async function POST(req) {
  try {
    const body = await req.json();
    const customerName = text(body.customerName, 80);
    const customerPhone = normalizePhone(text(body.customerPhone, 20));
    const customerEmail = normalizeEmail(text(body.customerEmail, 254));
    const amount = body.gift?.amount;
    const to = text(body.gift?.to, 60);
    if (!isGiftAmount(amount)) return fail(400, 'Дүнгээ зөв сонгоно уу');
    if (!to) return fail(400, 'Хэнд бэлэглэхээ бичнэ үү');
    if (!customerName) return fail(400, 'Нэрээ бичнэ үү');
    if (!customerPhone) return fail(400, 'Утасны дугаар буруу байна (8 оронтой Монгол дугаар)');
    if (!customerEmail) return fail(400, 'Имэйл хаягаа зөв бичнэ үү');
    const ebarimt = ebarimtChoice(body.ebarimt);
    if (!ebarimt.ok) return fail(400, ebarimt.error);

    await connectToDatabase();
    const settings = await getGiftSettings();
    if (!settings.enabled) return fail(409, 'Бэлгийн картыг одоогоор онлайнаар зарахгүй байна');
    if (await tooManyUnpaid(customerPhone)) return fail(429, 'Төлөгдөөгүй захиалга олон байна. 15 минутын дараа дахин оролдоно уу.');

    const name = `Бэлгийн карт ${formatMoney(amount)}`;
    const order = await createProductOrder({
      customerName,
      customerPhone,
      customerEmail,
      items: [{ productId: GIFT_ITEM_ID, name, price: amount, quantity: 1 }],
      gift: { to, message: text(body.gift.message, 200), amount, balance: amount, months: settings.months },
      summary: name,
      price: amount,
      holdUntil: new Date(Date.now() + PAYMENT_HOLD_MINUTES * 60_000),
      payment: { method: 'qpay', status: 'unpaid' },
      ebarimt: ebarimt.value,
    });
    return NextResponse.json({ success: true, data: publicBooking(order.toObject()), payToken: paymentToken(order.orderId) }, { status: 201 });
  } catch (error) {
    console.error('Gift card order error:', error);
    return fail(500, 'Захиалга үүсгэж чадсангүй');
  }
}
