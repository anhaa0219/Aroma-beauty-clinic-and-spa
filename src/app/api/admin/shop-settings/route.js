import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { refreshShop } from '@/lib/shopService';
import ShopSettings from '@/models/ShopSettings';

// PUT { deliveryEnabled, deliveryFee, freeDeliveryFrom } (login enforced in proxy.js)
export async function PUT(req) {
  try {
    const { deliveryEnabled, deliveryFee, freeDeliveryFrom = 0 } = await req.json();
    const amount = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
    if (typeof deliveryEnabled !== 'boolean' || !amount(deliveryFee, 1_000_000) || !amount(freeDeliveryFrom, 100_000_000)) {
      return NextResponse.json({ success: false, error: 'Хүргэлтийн үнээ зөв бичнэ үү' }, { status: 400 });
    }
    await connectToDatabase();
    await ShopSettings.findByIdAndUpdate('shop', { $set: { deliveryEnabled, deliveryFee, freeDeliveryFrom } }, { upsert: true });
    refreshShop();
    return NextResponse.json({ success: true, data: { deliveryEnabled, deliveryFee, freeDeliveryFrom } });
  } catch (error) {
    console.error('Shop settings error:', error);
    return NextResponse.json({ success: false, error: 'Хадгалж чадсангүй' }, { status: 500 });
  }
}
