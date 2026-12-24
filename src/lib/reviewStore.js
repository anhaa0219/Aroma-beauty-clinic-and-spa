// Server-only: approved reviews and the average stars of products and treatments
import { unstable_cache } from 'next/cache';
import { connectToDatabase } from '@/lib/mongodb';
import Review from '@/models/Review';

export const REVIEWS_TAG = 'reviews';

const toPublic = (r) => ({
  id: String(r._id),
  kind: r.kind,
  targetId: r.targetId,
  targetName: r.targetName,
  stars: r.stars,
  name: r.name,
  text: r.text || '',
  verified: !!r.verified,
  reply: r.reply || '',
  date: r.createdAt.toISOString().slice(0, 10),
});

/** { 'product:<id>': { average, count, stars: [n1, n2, n3, n4, n5] } }; the admin refreshes it on every change */
export const getRatings = unstable_cache(
  async () => {
    await connectToDatabase();
    const rows = await Review.aggregate([
      { $match: { status: 'shown' } },
      { $group: { _id: { kind: '$kind', id: '$targetId', stars: '$stars' }, count: { $sum: 1 } } },
    ]);
    const ratings = {};
    for (const { _id, count } of rows) {
      const r = (ratings[`${_id.kind}:${_id.id}`] ??= { average: 0, count: 0, stars: [0, 0, 0, 0, 0] });
      r.stars[_id.stars - 1] = count;
      r.average = (r.average * r.count + _id.stars * count) / (r.count + count);
      r.count += count;
    }
    return ratings;
  },
  ['ratings', 'v1'],
  { tags: [REVIEWS_TAG], revalidate: 300 }
);

// A page must still open when the ratings can't be read
export const safeRatings = () =>
  getRatings().catch((error) => {
    console.error('Ratings error:', error);
    return {};
  });

export const listReviews = unstable_cache(
  async (kind, targetId) => {
    await connectToDatabase();
    return (await Review.find({ kind, targetId, status: 'shown' }).sort({ createdAt: -1 }).limit(50).lean()).map(toPublic);
  },
  ['reviews', 'v1'],
  { tags: [REVIEWS_TAG], revalidate: 300 }
);

/** For the home page: the newest ones that say something. */
export async function latestReviews(limit) {
  await connectToDatabase();
  return (await Review.find({ status: 'shown', text: { $nin: [null, ''] } }).sort({ createdAt: -1 }).limit(limit).lean()).map(toPublic);
}
