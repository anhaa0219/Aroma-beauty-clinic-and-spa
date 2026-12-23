import ServiceMenu from '@/components/services/ServiceMenu';

export const dynamic = 'force-dynamic';

export default function ClinicPage() {
  return (
    <div className="flex flex-col items-center py-12 px-4 max-w-6xl mx-auto text-foreground">
      <h1 className="text-4xl font-extrabold tracking-tight mb-4 text-primary">
        Clinic Menu
      </h1>
      <p className="text-lg text-muted-foreground mb-10 text-center max-w-2xl">
        Эмчилгээний гоо сайхан, арьс арчилгаа болон дэвшилтэт тарилгын үйлчилгээнүүд.
      </p>
      <ServiceMenu page="clinic" />
    </div>
  );
}
