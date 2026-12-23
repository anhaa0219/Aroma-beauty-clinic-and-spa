import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import ShopSettings from '@/models/ShopSettings';

// PUT { deliveryEnabled, deliveryFee } (login enforced in proxy.js)
export async function PUT(req) {
  try {
    const { deliveryEnabled, deliveryFee } = await req.json();
    if (typeof deliveryEnabled !== 'boolean' || !Number.isInteger(deliveryFee) || deliveryFee < 0 || deliveryFee > 1_000_000) {
      return NextResponse.json({ success: false, error: 'Хүргэлтийн үнээ зөв бичнэ үү' }, { status: 400 });
    }
    await connectToDatabase();
    await ShopSettings.findByIdAndUpdate('shop', { $set: { deliveryEnabled, deliveryFee } }, { upsert: true });
    return NextResponse.json({ success: true, data: { deliveryEnabled, deliveryFee } });
  } catch (error) {
    console.error('Shop settings error:', error);
    return NextResponse.json({ success: false, error: 'Хадгалж чадсангүй' }, { status: 500 });
  }
}
