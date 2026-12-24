// Server-only: the salon's gift card conditions
import { unstable_cache } from 'next/cache';
import { connectToDatabase } from '@/lib/mongodb';
import { GIFT_DEFAULTS } from '@/lib/gift';
import GiftSettings from '@/models/GiftSettings';

export const GIFT_TAG = 'gift-settings';

export async function getGiftSettings() {
  await connectToDatabase();
  const s = await GiftSettings.findById('gift').lean();
  return {
    enabled: s?.enabled ?? GIFT_DEFAULTS.enabled,
    months: s?.months ?? GIFT_DEFAULTS.months,
    terms: s?.terms ?? GIFT_DEFAULTS.terms,
  };
}
export const getCachedGiftSettings = unstable_cache(getGiftSettings, ['gift-settings', 'v1'], { tags: [GIFT_TAG], revalidate: 60 });
