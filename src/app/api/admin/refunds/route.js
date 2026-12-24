import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Booking from '@/models/Booking';
import ProductOrder from '@/models/ProductOrder';

// Money to give back for cancelled orders (login enforced in proxy.js)
const FIELDS = 'orderId customerName customerPhone serviceName summary date time price refund cancelledAt payment.paidAt payment.paymentId payment.simulated ebarimt.status';
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

export async function GET() {
  try {
    await connectToDatabase();
    const find = (Model, status, limit) => Model.find({ 'refund.status': status }).select(FIELDS).sort({ cancelledAt: -1 }).limit(limit).lean();
    const lists = await Promise.all([Booking, ProductOrder].flatMap((Model) => [find(Model, 'due', 500), find(Model, 'done', 100)]));
    return NextResponse.json({ success: true, data: lists.flat().sort((a, b) => new Date(b.cancelledAt) - new Date(a.cancelledAt)) });
  } catch (error) {
    console.error('Admin refunds error:', error);
    return fail(500, 'Буцаалт ачаалж чадсангүй');
  }
}

// PATCH { orderId, done } — the staff gave the money back, or undo that mark
export async function PATCH(req) {
  try {
    const { orderId, done } = await req.json();
    if (typeof orderId !== 'string' || typeof done !== 'boolean') return fail(400, 'Буруу хүсэлт');
    await connectToDatabase();
    const order = await (orderId.startsWith('PRD-') ? ProductOrder : Booking)
      .findOneAndUpdate(
        { orderId, 'refund.status': done ? 'due' : 'done' },
        done ? { $set: { 'refund.status': 'done', 'refund.doneAt': new Date() } } : { $set: { 'refund.status': 'due' }, $unset: { 'refund.doneAt': 1 } },
        { returnDocument: 'after' }
      )
      .select(FIELDS)
      .lean();
    return order ? NextResponse.json({ success: true, data: order }) : fail(409, 'Энэ буцаалт аль хэдийн өөрчлөгдсөн байна. Хуудсаа дахин ачаална уу.');
  } catch (error) {
    console.error('Admin refund update error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}
