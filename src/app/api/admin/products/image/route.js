import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { MAX_IMAGE_BYTES } from '@/lib/products';
import ProductImage from '@/models/ProductImage';

// POST: a JPEG (the admin page shrinks and converts any photo first) → { url }
export async function POST(req) {
  try {
    const data = Buffer.from(await req.arrayBuffer());
    if (data.length > MAX_IMAGE_BYTES) {
      return NextResponse.json({ success: false, error: 'Зураг хэт том байна' }, { status: 413 });
    }
    if (data.length < 100 || data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) {
      return NextResponse.json({ success: false, error: 'Зургийн файл буруу байна' }, { status: 400 });
    }
    await connectToDatabase();
    const image = await ProductImage.create({ data, contentType: 'image/jpeg' });
    return NextResponse.json({ success: true, url: `/api/shop/images/${image._id}` }, { status: 201 });
  } catch (error) {
    console.error('Product image error:', error);
    return NextResponse.json({ success: false, error: 'Зураг хадгалж чадсангүй' }, { status: 500 });
  }
}
