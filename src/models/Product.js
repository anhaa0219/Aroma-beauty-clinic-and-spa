import mongoose from 'mongoose';

// A shop product, managed by the staff at /admin/products
const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },
    price: { type: Number, required: true }, // what QPay charges (₮); 0 = "ask for the price": can't be bought online
    oldPrice: { type: Number }, // crossed out, when on sale
    stock: { type: Number, required: true, default: 0 }, // lowered when an order is paid
    image: { type: String }, // /api/shop/images/<id>
    imageCutout: { type: Boolean }, // photo on a white background: blended into the backdrop
    tagline: { type: String, trim: true },
    description: { type: String, trim: true },
    size: { type: String, trim: true },
    usage: { type: String, trim: true },
    notice: { type: String, trim: true },
    taxCode: { type: String, trim: true }, // БҮТК classification code for the eBarimt, from the accountant
    archived: { type: Boolean, default: false }, // removed by the staff; kept because old orders refer to it
  },
  { timestamps: true }
);

if (mongoose.models.Product) mongoose.deleteModel('Product');

export default mongoose.model('Product', ProductSchema);
