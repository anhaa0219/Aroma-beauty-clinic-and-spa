import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { normalizePhone } from '@/lib/loyalty';
import { hit, visitorKey } from '@/lib/rateLimit';
import { listServices } from '@/lib/serviceStore';
import { getProduct } from '@/lib/shopService';
import Booking from '@/models/Booking';
import ProductOrder from '@/models/ProductOrder';
import Review from '@/models/Review';

const fail = (status, error) => NextResponse.json({ success: false, error }, { status });
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// POST { kind, id, stars, name, phone, text } — waits for the staff before it is shown
export async function POST(req) {
  try {
    const body = await req.json();
    const { kind, id, stars } = body;
    const name = text(body.name, 60);
    const phone = normalizePhone(text(body.phone, 20));
    if (!['product', 'service'].includes(kind) || typeof id !== 'string') return fail(400, 'Буруу хүсэлт');
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return fail(400, 'Одоо сонгоно уу');
    if (!name) return fail(400, 'Нэрээ бичнэ үү');
    if (!phone) return fail(400, '8 оронтой утасны дугаараа бичнэ үү');

    await connectToDatabase();
    const target = kind === 'product' ? await getProduct(id) : (await listServices()).find((s) => s.id === id);
    if (!target) return fail(404, 'Буруу хүсэлт');

    const limit = await hit([{ key: `review:${await visitorKey()}`, limit: 8, windowSeconds: 86_400 }]);
    if (!limit.ok) return fail(429, 'Өнөөдөр олон сэтгэгдэл бичсэн байна. Маргааш дахин оролдоно уу.');

    const verified = kind === 'product'
      ? await ProductOrder.exists({ customerPhone: phone, 'payment.status': 'paid', 'items.productId': id })
      : await Booking.exists({ customerPhone: phone, status: 'Completed', $or: [{ 'items.serviceId': id }, { serviceId: id }] });

    await Review.create({ kind, targetId: id, targetName: target.name, stars, name, phone, text: text(body.text, 1000), verified: !!verified });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Review error:', error);
    return fail(500, 'Илгээж чадсангүй. Дахин оролдоно уу.');
  }
}
