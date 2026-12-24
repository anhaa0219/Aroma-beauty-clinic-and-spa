import FinderLink from '@/components/finder/FinderLink';
import ServiceTabs from '@/components/services/ServiceTabs';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { safeRatings } from '@/lib/reviewStore';
import { getCachedServices } from '@/lib/serviceStore';

/** A treatments page ('spa' | 'clinic'): title, then one category at a time. */
export default async function ServiceMenu({ page, type, title, intro }) {
  const [services, ratings] = await Promise.all([getCachedServices(), safeRatings()]);
  const groups = SERVICE_CATEGORIES.filter((c) => c.page === page)
    .map((c) => ({ key: c.key, label: c.label, services: services.filter((s) => s.category === c.key).map((s) => ({ ...s, rating: ratings[`service:${s.id}`] })) }))
    .filter((c) => c.services.length);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-8 md:pt-24 md:pb-28">
      <h1 className="font-display text-4xl text-balance md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-pretty text-muted-foreground">{intro}</p>
      {page === 'spa' && <FinderLink className="mt-8 max-w-2xl" />}
      <ServiceTabs key={type} groups={groups} type={type} />
    </div>
  );
}
