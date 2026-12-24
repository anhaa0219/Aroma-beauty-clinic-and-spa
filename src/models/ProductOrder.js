import mongoose from 'mongoose';
import { BookingEbarimtSchema, BookingPaymentSchema, RefundSchema } from '@/models/Booking';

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
    // A gift card instead of goods. The code is made with the order but shown only once it is paid;
    // the staff take money off the balance at the salon.
    gift: {
      type: new mongoose.Schema(
        {
          code: { type: String, required: true },
          to: { type: String, required: true },
          message: { type: String },
          amount: { type: Number, required: true },
          balance: { type: Number, required: true },
          months: { type: Number }, // validity promised when it was ordered; expiresAt is set once paid
          expiresAt: { type: String }, // YYYY-MM-DD, the last day it can be used; empty = no end
          uses: [new mongoose.Schema({ amount: { type: Number, required: true }, at: { type: Date, required: true } }, { _id: true })],
        },
        { _id: false }
      ),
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
    cancelledAt: { type: Date },
    refund: { type: RefundSchema, default: undefined },
  },
  { timestamps: true }
);

ProductOrderSchema.index({ status: 1, holdUntil: 1 });
// No two cards can ever have the same code
ProductOrderSchema.index({ 'gift.code': 1 }, { unique: true, partialFilterExpression: { 'gift.code': { $exists: true } } });
ProductOrderSchema.index({ customerPhone: 1, status: 1 });

if (mongoose.models.ProductOrder) mongoose.deleteModel('ProductOrder');

export default mongoose.model('ProductOrder', ProductOrderSchema);
