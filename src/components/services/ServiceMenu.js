import ServiceTabs from '@/components/services/ServiceTabs';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { getCachedServices } from '@/lib/serviceStore';

/** A treatments page ('spa' | 'clinic'): title, then one category at a time. */
export default async function ServiceMenu({ page, title, intro }) {
  const services = await getCachedServices();
  const groups = SERVICE_CATEGORIES.filter((c) => c.page === page)
    .map((c) => ({ key: c.key, label: c.label, services: services.filter((s) => s.category === c.key) }))
    .filter((c) => c.services.length);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-16 pb-20 sm:px-8 md:pt-24 md:pb-28">
      <h1 className="text-4xl font-extrabold tracking-tight text-balance md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-pretty text-muted-foreground">{intro}</p>
      <ServiceTabs groups={groups} />
    </div>
  );
}
