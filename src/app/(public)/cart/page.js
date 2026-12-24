import { notFound } from 'next/navigation';
import { CART_ON } from '@/lib/features';
import CartView from '@/components/shop/CartView';
import { getT } from '@/lib/getT';
import { getCachedShopSettings, getCachedProducts } from '@/lib/shopService';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Сагс'), robots: { index: false } };
}

const forCart = ({ id, name, brand, price, oldPrice, image, imageCutout, available }) => ({ id, name, brand, price, oldPrice, image, imageCutout, available });

export default async function CartPage() {
  if (!CART_ON) notFound();
  const t = await getT();
  const [products, settings] = await Promise.all([getCachedProducts(), getCachedShopSettings()]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-8 md:pt-16">
      <h1 className="font-display text-4xl md:text-5xl">{t('Сагс')}</h1>
      <CartView products={products.map(forCart)} settings={settings} />
    </div>
  );
}
