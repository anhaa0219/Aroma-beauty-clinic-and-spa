import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { connectToDatabase } from '@/lib/mongodb';
import { GIFT_MAX_MONTHS } from '@/lib/gift';
import { GIFT_TAG } from '@/lib/giftStore';
import GiftSettings from '@/models/GiftSettings';

const fail = (status, error) => NextResponse.json({ success: false, error }, { status });

// PUT { enabled, months, terms: [line] } (login enforced in proxy.js). Cards already sold keep their own end date.
export async function PUT(req) {
  try {
    const { enabled, months, terms } = await req.json();
    if (typeof enabled !== 'boolean') return fail(400, 'Буруу хүсэлт');
    if (!Number.isInteger(months) || months < 0 || months > GIFT_MAX_MONTHS) return fail(400, `Хугацааг 0-${GIFT_MAX_MONTHS} сараар бичнэ үү`);
    if (!Array.isArray(terms) || terms.some((l) => typeof l !== 'string')) return fail(400, 'Нөхцөлөө зөв бичнэ үү');
    const lines = terms.map((l) => l.trim().slice(0, 300)).filter(Boolean).slice(0, 15);
    await connectToDatabase();
    const data = { enabled, months, terms: lines };
    await GiftSettings.findByIdAndUpdate('gift', { $set: data }, { upsert: true });
    revalidateTag(GIFT_TAG, { expire: 0 });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Gift settings error:', error);
    return fail(500, 'Хадгалж чадсангүй');
  }
}
