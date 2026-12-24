import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import { getShopSettings, heldQuantities, refreshShop } from '@/lib/shopService';
import Product from '@/models/Product';

// Login is enforced for /api/admin/* in proxy.js
const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

const TEXT_LIMITS = { name: 120, brand: 60, tagline: 160, description: 3000, size: 60, usage: 1000, notice: 1000 };
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

// Checks the submitted fields; only those present are returned
function readFields(body) {
  const set = {};
  for (const [key, max] of Object.entries(TEXT_LIMITS)) {
    if (key in body) set[key] = typeof body[key] === 'string' ? body[key].trim().slice(0, max) : '';
  }
  if ('name' in set && !set.name) return { error: 'Барааны нэрээ бичнэ үү' };
  if ('price' in body) {
    if (!isInt(body.price, 100, 100_000_000)) return { error: 'Үнээ зөв бичнэ үү' };
    set.price = body.price;
    if (body.oldPrice && !isInt(body.oldPrice, body.price + 1, 100_000_000)) {
      return { error: 'Хуучин үнэ одоогийн үнээс их байх ёстой' };
    }
    set.oldPrice = body.oldPrice || 0;
  }
  if ('stock' in body) {
    if (!isInt(body.stock, 0, 100_000)) return { error: 'Үлдэгдлээ зөв бичнэ үү' };
    set.stock = body.stock;
  }
  if ('taxCode' in body) {
    const code = String(body.taxCode).trim();
    if (code && !/^\d{7}$/.test(code)) return { error: 'Татварын ангиллын код 7 оронтой тоо байна' };
    set.taxCode = code;
  }
  if ('featured' in body) set.featured = body.featured === true;
  if ('image' in body) {
    if (typeof body.image !== 'string' || !/^\/api\/shop\/images\/[a-f\d]{24}$/.test(body.image)) return { error: 'Зургаа оруулна уу' };
    set.image = body.image;
    set.imageCutout = body.imageCutout === true;
  }
  return { set };
}

export async function GET() {
  try {
    await connectToDatabase();
    const [products, held, settings] = await Promise.all([
      Product.find({ archived: { $ne: true } }).sort({ createdAt: -1 }).lean(),
      heldQuantities(),
      getShopSettings(),
    ]);
    return NextResponse.json({
      success: true,
      data: products.map((p) => ({ ...p, held: held[String(p._id)] || 0 })),
      settings,
    });
  } catch (error) {
    console.error('Admin products error:', error);
    return fail(500, 'Бараа ачаалж чадсангүй');
  }
}

export async function POST(req) {
  try {
    const { set, error } = readFields(await req.json());
    if (error) return fail(400, error);
    if (!set.name || !set.price || set.stock === undefined || !set.image) return fail(400, 'Зураг, нэр, үнэ, үлдэгдлээ бөглөнө үү');
    await connectToDatabase();
    const product = await Product.create(set);
    refreshShop();
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (error) {
    console.error('Admin product create error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}

// body: { id, ...changed fields }. The form leaves stock out unless the staff changed it,
// so saving a new description can't undo a sale made in the meantime.
export async function PATCH(req) {
  try {
    const body = await req.json();
    if (typeof body.id !== 'string' || !mongoose.isValidObjectId(body.id)) return fail(400, 'Буруу хүсэлт');
    const { set, error } = readFields(body);
    if (error) return fail(400, error);
    await connectToDatabase();
    const product = await Product.findOneAndUpdate({ _id: body.id, archived: { $ne: true } }, { $set: set }, { returnDocument: 'after' }).lean();
    if (!product) return fail(404, 'Бараа олдсонгүй');
    refreshShop();
    return NextResponse.json({ success: true, data: product });
  } catch (error) {
    console.error('Admin product update error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}

// DELETE ?id=... → taken off the shop (past orders keep their details)
export async function DELETE(req) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!mongoose.isValidObjectId(id)) return fail(400, 'Буруу хүсэлт');
    await connectToDatabase();
    const product = await Product.findByIdAndUpdate(id, { $set: { archived: true } });
    refreshShop();
    return product ? NextResponse.json({ success: true }) : fail(404, 'Бараа олдсонгүй');
  } catch (error) {
    console.error('Admin product delete error:', error);
    return fail(500, 'Устгаж чадсангүй');
  }
}
