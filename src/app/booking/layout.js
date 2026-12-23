import { LangProvider } from '@/components/LangProvider';
import { getLang } from '@/lib/getT';
import { EN_METADATA } from '@/lib/i18n';

export const generateMetadata = async () => ((await getLang()) === 'en' ? EN_METADATA : {});

export default async function BookingLayout({ children }) {
  const lang = await getLang();
  return (
    <LangProvider lang={lang}>
      <div lang={lang}>{children}</div>
    </LangProvider>
  );
}
