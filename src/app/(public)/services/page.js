import ServiceMenu from '@/components/services/ServiceMenu';
import { getT } from '@/lib/getT';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Үйлчилгээ, үнэ'), description: t('Биеийн спа, массаж, нүүрний арчилгаа, хуйхны эмчилгээний үнэ, хугацаа. Онлайнаар цагаа захиалаарай.') };
}

export default async function ServicesPage({ searchParams }) {
  const t = await getT();
  return <ServiceMenu page="spa" type={(await searchParams).type} title={t('Үйлчилгээ')} intro={t('Биеийн спа, нүүрний арчилгаа, үсний эмчилгээ. Төрлөө сонгоод цагаа захиалаарай.')} />;
}
