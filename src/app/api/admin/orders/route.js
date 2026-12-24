import { NextResponse, after } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { expireStaleHolds, retryEbarimts } from '@/lib/paymentService';
import { cancelFields } from '@/lib/refunds';
import { returnToStock } from '@/lib/shopService';
import ProductOrder from '@/models/ProductOrder';

// Shop orders for the admin (login enforced in proxy.js). Only paid ones: nothing to do for the rest.
export async function GET() {
  try {
    await connectToDatabase();
    await expireStaleHolds().catch((e) => console.error('Expire holds error:', e));
    after(() => retryEbarimts().catch((e) => console.error('eBarimt retry error:', e)));
    const orders = await ProductOrder.find({ 'payment.status': 'paid', gift: { $exists: false } })
      .select('-payment.qrText -payment.urls -ebarimt.qrData')
      .sort({ createdAt: -1 })
      .limit(300)
      .lean();
    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error('Admin orders error:', error);
    return NextResponse.json({ success: false, error: 'Захиалга ачаалж чадсангүй' }, { status: 500 });
  }
}

// PATCH { orderId, status: 'Pending' | 'Completed' } — handed over to the customer, or undo
// PATCH { orderId, status: 'Cancelled', giveBack, restock } — only while it is not handed over
export async function PATCH(req) {
  try {
    const { orderId, status, giveBack, restock } = await req.json();
    if (typeof orderId !== 'string' || !['Pending', 'Completed', 'Cancelled'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Буруу хүсэлт' }, { status: 400 });
    }
    await connectToDatabase();
    if (status === 'Cancelled') {
      if (typeof giveBack !== 'boolean') return NextResponse.json({ success: false, error: 'Мөнгийг буцаах эсэхээ сонгоно уу' }, { status: 400 });
      const waiting = { orderId, status: 'Pending', 'payment.status': 'paid', gift: { $exists: false } };
      const current = await ProductOrder.findOne(waiting).lean();
      // `waiting` again, so that two taps can't return the goods to the shelf twice
      const cancelled = current && (await ProductOrder.findOneAndUpdate(waiting, { $set: cancelFields(current, giveBack) }, { returnDocument: 'after' }).lean());
      if (!cancelled) return NextResponse.json({ success: false, error: 'Энэ захиалгыг цуцлах боломжгүй' }, { status: 409 });
      if (restock === true) await returnToStock(cancelled);
      return NextResponse.json({ success: true, data: cancelled });
    }
    const order = await ProductOrder.findOneAndUpdate(
      { orderId, 'payment.status': 'paid', status: { $ne: 'Cancelled' } },
      status === 'Completed' ? { $set: { status, completedAt: new Date() } } : { $set: { status }, $unset: { completedAt: 1 } },
      { returnDocument: 'after' }
    ).lean();
    if (!order) return NextResponse.json({ success: false, error: 'Захиалга олдсонгүй' }, { status: 404 });
    return NextResponse.json({ success: true, data: order });
  } catch (error) {
    console.error('Admin order update error:', error);
    return NextResponse.json({ success: false, error: 'Хадгалж чадсангүй' }, { status: 500 });
  }
}
