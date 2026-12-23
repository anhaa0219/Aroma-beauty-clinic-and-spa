import { NextResponse, after } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { expireStaleHolds, retryEbarimts } from '@/lib/paymentService';
import ProductOrder from '@/models/ProductOrder';

// Shop orders for the admin (login enforced in proxy.js). Only paid ones: nothing to do for the rest.
export async function GET() {
  try {
    await connectToDatabase();
    await expireStaleHolds().catch((e) => console.error('Expire holds error:', e));
    after(() => retryEbarimts().catch((e) => console.error('eBarimt retry error:', e)));
    const orders = await ProductOrder.find({ 'payment.status': 'paid' })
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
export async function PATCH(req) {
  try {
    const { orderId, status } = await req.json();
    if (typeof orderId !== 'string' || !['Pending', 'Completed'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Буруу хүсэлт' }, { status: 400 });
    }
    await connectToDatabase();
    const order = await ProductOrder.findOneAndUpdate(
      { orderId, 'payment.status': 'paid' },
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
