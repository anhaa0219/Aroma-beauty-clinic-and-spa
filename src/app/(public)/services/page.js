import ServiceMenu from '@/components/services/ServiceMenu';

export const dynamic = 'force-dynamic';

export default function ServicesPage() {
  return (
    <div className="flex flex-col items-center py-12 px-4 max-w-6xl mx-auto text-foreground">
      <h1 className="text-4xl font-extrabold tracking-tight mb-4 text-primary">
        Our Treatments
      </h1>
      <p className="text-lg text-muted-foreground mb-10 text-center max-w-2xl">
        Discover our range of premium treatments designed to help you relax, rejuvenate, and feel your absolute best.
      </p>
      <ServiceMenu page="spa" />
    </div>
  );
}
