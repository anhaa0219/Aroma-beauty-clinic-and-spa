import mongoose from 'mongoose';

// One document (_id 'shop'), edited at /admin/products
const ShopSettingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'shop' },
  deliveryEnabled: { type: Boolean, default: false },
  deliveryFee: { type: Number, default: 0 },
});

export default mongoose.models.ShopSettings || mongoose.model('ShopSettings', ShopSettingsSchema);
