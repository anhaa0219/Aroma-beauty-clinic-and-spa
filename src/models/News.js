import mongoose from 'mongoose';

// News and promotions on the home page, written by the staff at /admin/news
const NewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    text: { type: String, trim: true },
    promo: { type: Boolean, default: false }, // a promotion: shown before ordinary news
    image: { type: String }, // /api/shop/images/<id>
    action: { type: String, enum: ['', 'booking', 'shop', 'call'], default: '' }, // the button under the text
    endsAt: { type: String }, // YYYY-MM-DD, the last day it is shown; empty = until removed
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

if (mongoose.models.News) mongoose.deleteModel('News');

export default mongoose.model('News', NewsSchema);
