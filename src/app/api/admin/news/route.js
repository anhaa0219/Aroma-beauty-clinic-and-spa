import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { NEWS_TAG } from '@/lib/newsStore';
import News from '@/models/News';

// Login is enforced for /api/admin/* in proxy.js
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

function readFields(body) {
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
  if (!title) return { error: 'Гарчгаа бичнэ үү' };
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 500) : '';
  const endsAt = body.endsAt || '';
  if (endsAt && (!/^\d{4}-\d{2}-\d{2}$/.test(endsAt) || Number.isNaN(Date.parse(endsAt)))) return { error: 'Дуусах өдрөө зөв сонгоно уу' };
  const image = body.image || '';
  if (image && !/^\/api\/shop\/images\/[a-f\d]{24}$/.test(image)) return { error: 'Зургаа дахин оруулна уу' };
  const action = ['booking', 'shop', 'call'].includes(body.action) ? body.action : '';
  return { fields: { title, text, endsAt, image, action, promo: body.promo === true } };
}

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({ success: true, data: await News.find({ archived: { $ne: true } }).sort({ promo: -1, createdAt: -1 }).lean() });
  } catch (error) {
    console.error('Admin news error:', error);
    return fail(500, 'Мэдээ ачаалж чадсангүй');
  }
}

export async function POST(req) {
  try {
    const { fields, error } = readFields(await req.json());
    if (error) return fail(400, error);
    await connectToDatabase();
    await News.create(fields);
    revalidateTag(NEWS_TAG, { expire: 0 });
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Admin news create error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    if (typeof body.id !== 'string' || !mongoose.isValidObjectId(body.id)) return fail(400, 'Буруу хүсэлт');
    const { fields, error } = readFields(body);
    if (error) return fail(400, error);
    await connectToDatabase();
    const item = await News.findOneAndUpdate({ _id: body.id, archived: { $ne: true } }, { $set: fields });
    revalidateTag(NEWS_TAG, { expire: 0 });
    return item ? NextResponse.json({ success: true }) : fail(404, 'Мэдээ олдсонгүй');
  } catch (error) {
    console.error('Admin news update error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}

export async function DELETE(req) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!mongoose.isValidObjectId(id)) return fail(400, 'Буруу хүсэлт');
    await connectToDatabase();
    const item = await News.findByIdAndUpdate(id, { $set: { archived: true } });
    revalidateTag(NEWS_TAG, { expire: 0 });
    return item ? NextResponse.json({ success: true }) : fail(404, 'Мэдээ олдсонгүй');
  } catch (error) {
    console.error('Admin news delete error:', error);
    return fail(500, 'Устгаж чадсангүй');
  }
}
