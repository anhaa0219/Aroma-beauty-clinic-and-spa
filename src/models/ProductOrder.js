import mongoose from 'mongoose';
import { BookingEbarimtSchema, BookingPaymentSchema } from '@/models/Booking';

// An online shop order, paid with QPay, then delivered or picked up at the salon.
// Payment fields and statuses match Booking, so lib/paymentService.js handles both.
const ProductOrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true }, // PRD-...
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, lowercase: true },
    items: [
      {
        _id: false,
        productId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        image: { type: String },
        taxCode: { type: String },
      },
    ],
    // Set when the customer wants it delivered; otherwise it is picked up at the salon
    delivery: {
      type: new mongoose.Schema({ address: { type: String, required: true }, fee: { type: Number, required: true } }, { _id: false }),
      default: undefined,
    },
    summary: { type: String, required: true }, // e.g. "Serum ×2"
    price: { type: Number, required: true }, // Order total, delivery included
    // AwaitingPayment → Pending (paid, to be delivered or picked up) → Completed (handed over)
    status: {
      type: String,
      enum: ['AwaitingPayment', 'Pending', 'Completed', 'Cancelled', 'Expired'],
      default: 'AwaitingPayment',
    },
    holdUntil: { type: Date },
    completedAt: { type: Date },
    payment: { type: BookingPaymentSchema, default: undefined },
    ebarimt: { type: BookingEbarimtSchema, default: undefined },
  },
  { timestamps: true }
);

ProductOrderSchema.index({ status: 1, holdUntil: 1 });
ProductOrderSchema.index({ customerPhone: 1, status: 1 });

if (mongoose.models.ProductOrder) mongoose.deleteModel('ProductOrder');

export default mongoose.model('ProductOrder', ProductOrderSchema);
