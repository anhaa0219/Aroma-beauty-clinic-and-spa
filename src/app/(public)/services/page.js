import ServiceMenu from '@/components/services/ServiceMenu';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  const t = await getT();
  return <ServiceMenu page="spa" title={t('Үйлчилгээ')} intro={t('Биеийн спа, нүүрний арчилгаа, үсний эмчилгээ. Төрлөө сонгоод цагаа захиалаарай.')} />;
}
