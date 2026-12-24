import mongoose from 'mongoose';

// A customer's stars and comment on a product or a treatment. Shown on the site once the staff approve it.
const ReviewSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['product', 'service'], required: true },
    targetId: { type: String, required: true }, // product _id or service key
    targetName: { type: String, required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true }, // only the staff see it
    text: { type: String, trim: true },
    verified: { type: Boolean, default: false }, // the phone has a paid order for exactly this
    status: { type: String, enum: ['new', 'shown', 'hidden'], default: 'new' },
    reply: { type: String, trim: true }, // the salon's answer
  },
  { timestamps: true }
);

ReviewSchema.index({ kind: 1, targetId: 1, status: 1, createdAt: -1 });
ReviewSchema.index({ status: 1, createdAt: -1 });

if (mongoose.models.Review) mongoose.deleteModel('Review');

export default mongoose.model('Review', ReviewSchema);
