import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { REVIEWS_TAG } from '@/lib/reviewStore';
import Review from '@/models/Review';

// Login is enforced for /api/admin/* in proxy.js
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({ success: true, data: await Review.find().sort({ createdAt: -1 }).limit(500).lean() });
  } catch (error) {
    console.error('Admin reviews error:', error);
    return fail(500, 'Сэтгэгдэл ачаалж чадсангүй');
  }
}

// PATCH { id, status?: 'shown' | 'hidden', reply? }
export async function PATCH(req) {
  try {
    const { id, status, reply } = await req.json();
    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) return fail(400, 'Буруу хүсэлт');
    const fields = {};
    if (['shown', 'hidden'].includes(status)) fields.status = status;
    if (typeof reply === 'string') fields.reply = reply.trim().slice(0, 1000);
    await connectToDatabase();
    const review = await Review.findByIdAndUpdate(id, { $set: fields }, { returnDocument: 'after' }).lean();
    if (!review) return fail(404, 'Сэтгэгдэл олдсонгүй');
    revalidateTag(REVIEWS_TAG, { expire: 0 });
    return NextResponse.json({ success: true, data: review });
  } catch (error) {
    console.error('Admin review update error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}
