import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/mongodb';
import ProductImage from '@/models/ProductImage';

// GET: a product photo. An image never changes under its id (a new upload gets a new id).
export async function GET(req, { params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response(null, { status: 404 });
  await connectToDatabase();
  const image = await ProductImage.findById(id);
  if (!image) return new Response(null, { status: 404 });
  return new Response(image.data, {
    headers: {
      'Content-Type': image.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
