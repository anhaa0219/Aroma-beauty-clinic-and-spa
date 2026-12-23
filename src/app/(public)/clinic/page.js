import ComingSoon from '@/components/layout/ComingSoon';
import { getT } from '@/lib/getT';

export const generateMetadata = async () => ({ title: (await getT())('Клиник') });

export default async function ClinicPage() {
  const t = await getT();
  return <ComingSoon title={t('Клиник')} />;
}
