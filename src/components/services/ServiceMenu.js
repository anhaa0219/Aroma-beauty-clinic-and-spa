import BookButton from '@/components/services/BookButton';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import { getCachedServices } from '@/lib/serviceStore';

/** Treatment cards of one menu page ('spa' | 'clinic'), grouped by category. */
export default async function ServiceMenu({ page }) {
  const services = await getCachedServices();
  const groups = SERVICE_CATEGORIES.filter((c) => c.page === page)
    .map((c) => ({ ...c, services: services.filter((s) => s.category === c.key) }))
    .filter((c) => c.services.length);

  return (
    <div className="w-full">
      {groups.map((group) => (
        <div key={group.key} className="mb-16 w-full">
          <div className="border-b-2 border-border pb-3 mb-8">
            <h2 className="text-2xl font-bold text-primary">{group.title}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
            {group.services.map((service) => (
              <div
                key={service.id}
                className="border border-border bg-card text-card-foreground rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full"
              >
                <div className="flex-grow">
                  <h3 className="text-xl font-bold mb-3 text-primary">{service.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">⏱ {service.durationMinutes} мин</p>
                  <p className="text-sm text-foreground opacity-90 mb-6">{service.description}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                  <span className="text-2xl font-bold text-primary">
                    {service.price ? `₮${service.price.toLocaleString()}` : 'Үнэ лавлах'}
                  </span>
                  <BookButton service={service} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
