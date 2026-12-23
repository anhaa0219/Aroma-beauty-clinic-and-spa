import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { LangProvider } from '@/components/LangProvider';
import { getLang } from '@/lib/getT';
import { EN_METADATA } from '@/lib/i18n';

export const generateMetadata = async () => ((await getLang()) === 'en' ? EN_METADATA : {});

export default async function PublicLayout({ children }) {
  const lang = await getLang();
  return (
    <LangProvider lang={lang}>
      <div lang={lang} className="flex flex-col min-h-screen">
        <Navbar />
        <main className="grow">{children}</main>
        <Footer />
      </div>
    </LangProvider>
  );
}
