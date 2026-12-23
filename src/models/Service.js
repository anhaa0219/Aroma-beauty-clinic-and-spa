import mongoose from 'mongoose';

// A bookable treatment, managed by the staff at /admin/services
const ServiceSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // the serviceId in bookings and links; never changes
    category: { type: String, required: true }, // lib/serviceCategories.js
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, default: 0 }, // 0 = "ask for the price": can't be booked online
    durationMinutes: { type: Number, required: true },
    description: { type: String, trim: true },
    order: { type: Number, default: 0 },
    featured: { type: Boolean, default: false }, // shown on the home page
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

if (mongoose.models.Service) mongoose.deleteModel('Service');

export default mongoose.model('Service', ServiceSchema);
