import Finder from '@/components/finder/Finder';
import { getT } from '@/lib/getT';
import { safeRatings } from '@/lib/reviewStore';
import { isBookedOnline } from '@/lib/serviceCategories';
import { getCachedServices } from '@/lib/serviceStore';
import { getCachedProducts } from '@/lib/shopService';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Танд юу тохирох вэ?'), description: t('3 асуултад хариулаад өөрт тохирох үйлчилгээ, бүтээгдэхүүнээ олоорой.') };
}

export default async function FindPage() {
  const [services, products, ratings] = await Promise.all([getCachedServices(), getCachedProducts().catch(() => []), safeRatings()]);
  return (
    <Finder
      services={services.filter(isBookedOnline).map((s) => ({ ...s, rating: ratings[`service:${s.id}`] }))}
      products={products.map(({ id, name, brand, tagline, price, oldPrice, image, imageCutout, available }) => ({ id, name, brand, tagline, price, oldPrice, image, imageCutout, available, rating: ratings[`product:${id}`] }))}
    />
  );
}
