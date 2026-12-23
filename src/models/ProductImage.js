import mongoose from 'mongoose';

// Product photos (already shrunk in the browser). Vercel has no disk to keep uploads on.
const ProductImageSchema = new mongoose.Schema(
  { data: { type: Buffer, required: true }, contentType: { type: String, required: true } },
  { timestamps: true }
);

export default mongoose.models.ProductImage || mongoose.model('ProductImage', ProductImageSchema);
