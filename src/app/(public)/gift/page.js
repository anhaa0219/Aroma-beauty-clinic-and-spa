import GiftForm from '@/components/gift/GiftForm';
import { getCachedGiftSettings } from '@/lib/giftStore';
import { salonInfo } from '@/lib/data';
import { getT } from '@/lib/getT';

const STEPS = ['Дүнгээ сонгоод QPay-ээр төлнө.', 'Картын код тэр дороо гарна. Зургийг нь хайртай хүндээ илгээнэ.', 'Салон дээр кодоо хэлж, үйлчилгээ эсвэл бараанд ашиглана.'];

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Бэлгийн карт'), description: t('Aroma Spa-ийн бэлгийн картыг онлайнаар аваад тэр дороо илгээгээрэй.') };
}

export default async function GiftPage() {
  const t = await getT();
  const { enabled, months, terms } = await getCachedGiftSettings();
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-8 md:pt-16 md:pb-28">
      <h1 className="font-display text-4xl text-balance md:text-5xl">{t('Амралт бэлэглээрэй')}</h1>
      <p className="mt-3 mb-10 max-w-2xl text-lg text-pretty text-muted-foreground md:mb-12">{t('Aroma Spa-ийн бэлгийн картыг онлайнаар аваад тэр дороо илгээгээрэй.')}</p>
      {enabled ? <GiftForm /> : (
        <p className="rounded-3xl bg-lilac-soft p-8 text-lg">{t('Бэлгийн картыг одоогоор салон дээрээс авна.')}{' '}<a href={`tel:${salonInfo.details.bookingPhone}`} className="font-bold text-primary">{salonInfo.details.bookingPhone}</a></p>
      )}
      <ol className="mt-16 grid gap-6 border-t border-border pt-10 md:mt-24 md:grid-cols-3 md:gap-10">
        {STEPS.map((s, i) => (
          <li key={s} className="flex gap-4 text-base leading-relaxed"><span className="font-display text-3xl leading-none text-violet">{i + 1}</span>{t(s)}</li>
        ))}
      </ol>
      <section className="mt-12 rounded-3xl bg-lilac-soft p-6 md:mt-16 md:p-10">
        <h2 className="font-display text-2xl">{t('Картын нөхцөл')}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-lg leading-relaxed text-pretty marker:text-violet">
          {months > 0 && <li><b>{t('Карт авсан өдрөөс {0} сарын хугацаанд хүчинтэй.', months)}</b></li>}
          {terms.map((line) => <li key={line}>{t(line)}</li>)}
        </ul>
      </section>
    </div>
  );
}
