// Server-only: the salon's treatments
import { unstable_cache } from 'next/cache';
import { connectToDatabase } from '@/lib/mongodb';
import { initialServices } from '@/lib/initialServices';
import Service from '@/models/Service';

export const SERVICES_TAG = 'services';

// The first time there are no treatments in the database, copy the original list into it.
// Removed treatments are only archived, so an emptied list is never filled again.
async function seedIfEmpty() {
  if (await Service.estimatedDocumentCount()) return;
  await Service.bulkWrite(
    initialServices.map(({ id, ...fields }, order) => ({
      updateOne: { filter: { key: id }, update: { $setOnInsert: { ...fields, order, archived: false } }, upsert: true },
    })),
    { ordered: false }
  ).catch((error) => {
    if (error.code !== 11000) throw error; // another request is copying the same list right now
  });
}

// Always current: used for availability and prices when booking, and by the admin
export async function listServices() {
  await connectToDatabase();
  await seedIfEmpty();
  const services = await Service.find({ archived: { $ne: true } }).sort({ order: 1, createdAt: 1 }).lean();
  return services.map((s) => ({
    id: s.key,
    category: s.category,
    name: s.name,
    price: s.price,
    durationMinutes: s.durationMinutes,
    description: s.description || '',
    featured: !!s.featured,
  }));
}

// For showing pages quickly; the admin API refreshes it on every change
export const getCachedServices = unstable_cache(listServices, ['services', 'v2'], { tags: [SERVICES_TAG], revalidate: 300 });
