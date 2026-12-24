import mongoose from 'mongoose';

// One document (_id 'gift'), edited at /admin/gifts. Until then lib/giftStore.js uses the defaults of lib/gift.js.
const GiftSettingsSchema = new mongoose.Schema({
  _id: { type: String, default: 'gift' },
  enabled: { type: Boolean }, // sold on the site?
  months: { type: Number }, // how long a card sold from now on is valid; 0 = no end
  terms: { type: [String], default: undefined }, // one condition per line
});

export default mongoose.models.GiftSettings || mongoose.model('GiftSettings', GiftSettingsSchema);
