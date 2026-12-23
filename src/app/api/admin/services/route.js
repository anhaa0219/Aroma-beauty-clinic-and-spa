import { randomBytes } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { SERVICES_TAG, listServices } from '@/lib/serviceStore';
import Service from '@/models/Service';

// Login is enforced for /api/admin/* in proxy.js
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

function readFields(body) {
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
  if (!name) return { error: 'Үйлчилгээний нэрээ бичнэ үү' };
  if (!SERVICE_CATEGORIES.some((c) => c.key === body.category)) return { error: 'Төрлөө сонгоно уу' };
  if (!isInt(body.price, 0, 100_000_000)) return { error: 'Үнээ зөв бичнэ үү' };
  if (!isInt(body.durationMinutes, 5, 600)) return { error: 'Хугацаагаа минутаар бичнэ үү (5–600)' };
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 1000) : '';
  return { fields: { name, category: body.category, price: body.price, durationMinutes: body.durationMinutes, description, featured: body.featured === true } };
}

const done = (body = {}, status = 200) => {
  revalidateTag(SERVICES_TAG, { expire: 0 });
  return NextResponse.json({ success: true, ...body }, { status });
};

export async function GET() {
  try {
    return NextResponse.json({ success: true, data: await listServices() });
  } catch (error) {
    console.error('Admin services error:', error);
    return fail(500, 'Үйлчилгээ ачаалж чадсангүй');
  }
}

export async function POST(req) {
  try {
    const { fields, error } = readFields(await req.json());
    if (error) return fail(400, error);
    await connectToDatabase();
    const last = await Service.findOne().sort({ order: -1 }).select('order').lean();
    const service = await Service.create({ ...fields, key: `svc-${randomBytes(5).toString('hex')}`, order: (last?.order ?? 0) + 1 });
    return done({ id: service.key }, 201);
  } catch (error) {
    console.error('Admin service create error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}

// Bookings already made keep the name, price and duration they were made with
export async function PATCH(req) {
  try {
    const body = await req.json();
    const { fields, error } = readFields(body);
    if (error) return fail(400, error);
    await connectToDatabase();
    const service = await Service.findOneAndUpdate({ key: String(body.id), archived: { $ne: true } }, { $set: fields });
    return service ? done() : fail(404, 'Үйлчилгээ олдсонгүй');
  } catch (error) {
    console.error('Admin service update error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}

export async function DELETE(req) {
  try {
    await connectToDatabase();
    const key = new URL(req.url).searchParams.get('id') || '';
    const service = await Service.findOneAndUpdate({ key, archived: { $ne: true } }, { $set: { archived: true } });
    return service ? done() : fail(404, 'Үйлчилгээ олдсонгүй');
  } catch (error) {
    console.error('Admin service delete error:', error);
    return fail(500, 'Устгаж чадсангүй');
  }
}
