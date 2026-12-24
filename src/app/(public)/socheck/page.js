import Image from 'next/image';
import { ChevronDown, Phone } from 'lucide-react';
import { BrandLogo } from '@/components/layout/BrandLogos';
import StickyAction from '@/components/layout/StickyAction';
import { salonInfo } from '@/lib/data';
import { getT } from '@/lib/getT';

export async function generateMetadata() {
  const t = await getT();
  return {
    title: t('SoCheck, эрдэс, витамины үнэлгээ'),
    description: t('Алганы арьсыг гэрлээр уншиж эрдэс, витамин, хүнд металл, исэлдэлтийн стрессийг хэдхэн минутад үнэлнэ. Зүүгүй, цусгүй. Утсаар цаг авна.'),
    openGraph: { images: ['/socheck/consultation.jpg'] },
  };
}

// Facts and photos: the maker's own pages (so-check.com, Physioquanta, France). It calls SoCheck a lifestyle product and
// not a medical one, so nothing here may promise a diagnosis or a treatment.
const FACTS = [
  { value: '3 минут', label: 'орчимд уншина' },
  { value: 'Зүүгүй', label: 'цус авахгүй, өвдөхгүй' },
  { value: 'Шууд', label: 'үр дүнгээ газар дээр нь үзнэ' },
];

const MEASURES = [
  { title: 'Эрдэс, бичил элемент', text: 'Кальци, магни, цайр, төмөр, селен, иод зэрэг 20 гаруй элементийн дутагдал, илүүдлийн хандлага.' },
  { title: 'Витамин', text: 'Эд эсэд хүрэлцээтэй байгаа витамины үнэлгээ.' },
  { title: 'Хүнд металл', text: 'Биед хуримтлагдсан байж болох хүнд металлын үнэлгээ.' },
  { title: 'Исэлдэлтийн стресс', text: 'Арьс, биеийн хөгшрөлттэй холбоотой чөлөөт радикалын ачаалал.' },
];

const STEPS = [
  { title: 'Мэдээллээ хэлнэ', text: 'Нас, хүйс, өндөр, жин, цусны бүлгээ хэлнэ. Эдгээрийг тооцоололд ашиглана.' },
  { title: 'Алгаа уншуулна', text: 'Мэргэжилтэн гар багажийг алганы хэд хэдэн цэгт хүргэж, гэрлээр уншина.' },
  { title: 'Тайлангаа авна', text: 'Үр дүн дэлгэц дээр гарна. Мэргэжилтэн ойлгомжтой тайлбарлаж, зөвлөгөө өгнө.' },
];

const REPORT = [
  'Эрдэс бүрийн түвшин ногоон, шар, улаан өнгөөр',
  'Эрдсүүдийн хоорондын харьцаа',
  'Арьсны уян хатан байдал, үсний төлөвийн үзүүлэлт',
  'Дутагдаж, илүүдэж буй элементийн товч жагсаалт',
];

const QUESTIONS = [
  { q: 'Өвдөх үү?', a: 'Үгүй. Багажийг алган дээр хүргэхэд л болно. Зүү, цус, рентген туяа ашиглахгүй.' },
  { q: 'Цусны шинжилгээг орлох уу?', a: 'Үгүй. Цусны шинжилгээ цусанд эргэлдэж буй хэмжээг харуулдаг бол SoCheck арьсны эдийг гэрлээр үнэлдэг. Тиймээс хоёрын үр дүн зөрж болно.' },
  { q: 'Энэ онош мөн үү?', a: 'Үгүй. SoCheck бол эрүүл амьдралын хэв маягт туслах үнэлгээ. Онош тогтоохгүй, эмчилгээ орлохгүй. Зовиур байвал эмчид хандаарай.' },
  { q: 'Үнэ хэд вэ, хэрхэн цаг авах вэ?', a: 'Цагийг зөвхөн утсаар авна. Залгахад үнэ, сул цаг, бэлтгэлийн талаар хэлж өгнө.' },
];

const phone = salonInfo.details.bookingPhone;
const phoneText = `${phone.slice(0, 4)}-${phone.slice(4)}`;

function CallButton({ t, className = '' }) {
  return (
    <a href={`tel:${phone}`} className={`inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full bg-primary px-4 py-2 text-base font-bold whitespace-nowrap sm:px-7 sm:text-lg text-primary-foreground hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}>
      <Phone className="h-5 w-5 shrink-0" />
      <span>{t('Утсаар цаг авах')} <span className="tabular-nums">{phoneText}</span></span>
    </a>
  );
}

const WIDE = 'mx-auto max-w-7xl px-4 sm:px-8';
const H2 = 'font-display text-3xl text-balance md:text-[2.75rem] md:leading-tight';

export default async function SocheckPage() {
  const t = await getT();
  return (
    <>
      <section className="overflow-hidden bg-lilac-soft">
        <div className={`${WIDE} grid items-center gap-10 pt-10 pb-14 md:py-16 lg:grid-cols-2 lg:gap-16`}>
          <div>
            <BrandLogo brand="socheck" priority className="h-18 sm:h-22" />
            <h1 className="mt-7 font-display text-[2.5rem] leading-[1.14] text-balance sm:text-6xl">{t('Биедээ юу дутагдаж байгааг мэдээрэй')}</h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">{t('Алганы арьсыг гэрлээр уншиж, эрдэс, витамин, хүнд металлын түвшнийг үнэлдэг Франц технологи.')}</p>
            <div className="mt-8">
              <StickyAction bar={<CallButton t={t} className="w-full" />}><CallButton t={t} className="max-sm:w-full" /></StickyAction>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-violet/20 pt-6 sm:gap-8">
              {FACTS.map((f) => (
                <div key={f.value} className="flex flex-col-reverse justify-end">
                  <dt className="mt-1 text-sm leading-snug text-muted-foreground sm:text-base">{t(f.label)}</dt>
                  <dd className="font-display text-xl whitespace-nowrap text-violet sm:text-3xl">{t(f.value)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] sm:aspect-[4/3] lg:aspect-[5/6]">
            <Image src="/socheck/consultation.jpg" alt={t('Мэргэжилтэн үйлчлүүлэгчийн алгыг SoCheck багажаар уншиж байна')} fill preload sizes="(min-width: 1280px) 590px, (min-width: 1024px) 50vw, 100vw" className="object-cover object-[70%_50%]" />
          </div>
        </div>
      </section>

      <section className={`${WIDE} grid items-center gap-12 pt-16 md:pt-24 lg:grid-cols-[0.85fr_1fr] lg:gap-20`}>
        <Image src="/socheck/platform.webp" alt={t('SoCheck гар багаж, үр дүнгийн дэлгэц')} width={1095} height={1098} sizes="(min-width: 1024px) 520px, 90vw" className="mx-auto w-full max-w-md lg:max-w-none" />
        <div>
          <h2 className={H2}>{t('Юуг үнэлдэг вэ?')}</h2>
          <dl className="mt-6 divide-y divide-border">
            {MEASURES.map((m) => (
              <div key={m.title} className="py-5">
                <dt className="text-xl font-bold">{t(m.title)}</dt>
                <dd className="mt-1 text-base leading-relaxed text-pretty text-muted-foreground">{t(m.text)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className={`${WIDE} grid items-center gap-10 pt-16 md:pt-24 lg:grid-cols-[1fr_0.85fr] lg:gap-20`}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] lg:order-last lg:aspect-[5/6]">
          <Image src="/socheck/scan.jpg" alt={t('SoCheck багажийг алган дээр хүргэж байна')} fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover object-[22%_50%]" />
        </div>
        <div>
          <h2 className={H2}>{t('Хэрхэн явагддаг вэ?')}</h2>
          <ol className="mt-8 space-y-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-x-3 sm:grid-cols-[4rem_1fr]">
                <span aria-hidden className="font-display text-4xl leading-none text-violet sm:text-5xl">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-bold">{t(s.title)}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-pretty text-muted-foreground">{t(s.text)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative mt-16 overflow-hidden bg-[#24262c] text-white md:mt-24">
        <Image src="/socheck/light.jpg" alt="" fill sizes="100vw" className="object-cover object-[35%_50%] opacity-45 md:opacity-90" />
        <div className="absolute inset-0 bg-linear-to-l from-[#24262c]/95 via-[#24262c]/70 to-transparent" />
        <div className={`relative ${WIDE} py-20 md:py-32`}>
          <div className="max-w-xl md:ml-auto">
            <h2 className={H2}>{t('Гэрлээр уншдаг технологи')}</h2>
            <p className="mt-5 text-lg leading-relaxed text-pretty text-white/90">{t('Бодис бүр гэрлийг өөр өөрөөр шингээдэг. Багаж алган дээр гэрэл тусгаж, буцаж ирсэн гэрлийн өөрчлөлтийг хэмжинэ. Энэ аргыг спектрофотометр гэдэг бөгөөд хими, эм зүй, хүнсний салбарт өргөн ашигладаг.')}</p>
          </div>
        </div>
      </section>

      <section className="bg-lilac-soft">
        <div className={`${WIDE} grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 className={H2}>{t('Ойлгомжтой тайлан')}</h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">{t('Аль нь хэвийн, алинд нь анхаарах хэрэгтэйг өнгөөр нь шууд харна.')}</p>
            <ul className="mt-6 max-w-lg divide-y divide-violet/15">
              {REPORT.map((r) => <li key={r} className="py-3.5 text-lg font-semibold text-pretty">{t(r)}</li>)}
            </ul>
          </div>
          <figure>
            <Image src="/socheck/report.webp" alt={t('SoCheck тайлангийн жишээ')} width={1500} height={1553} sizes="(min-width: 1024px) 560px, 90vw" className="mx-auto w-full max-w-xl" />
            <figcaption className="text-center text-sm text-muted-foreground">{t('Үйлдвэрлэгчийн жишээ тайлан')}</figcaption>
          </figure>
        </div>
      </section>

      <section className={`${WIDE} grid items-center gap-8 pt-16 md:pt-24 lg:grid-cols-2 lg:gap-20`}>
        <div className="relative aspect-[2/1] overflow-hidden rounded-3xl">
          <Image src="/socheck/cardi.jpg" alt={t('Хуруунд зүүдэг Cardi/Check мэдрэгч')} fill sizes="(min-width: 1024px) 590px, 100vw" className="object-cover" />
        </div>
        <div>
          <h2 className={H2}>{t('Стрессийн үнэлгээ')}</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-pretty text-muted-foreground">{t('Cardi/Check мэдрэгчийг хуруундаа зүүхэд зүрхний хэмнэлээр тань стрессийн ачаалал, тайвшрах чадварыг үнэлнэ. Мөн л өвдөхгүй, зүүгүй.')}</p>
        </div>
      </section>

      <section className={`${WIDE} grid gap-8 pt-16 md:pt-24 lg:grid-cols-[0.7fr_1fr] lg:gap-20`}>
        <h2 className={H2}>{t('Түгээмэл асуулт')}</h2>
        <div className="divide-y divide-border border-y border-border">
          {QUESTIONS.map((x) => (
            <details key={x.q} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {t(x.q)}
                <ChevronDown className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <p className="max-w-2xl pb-6 text-base leading-relaxed text-pretty text-muted-foreground">{t(x.a)}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`${WIDE} py-16 md:py-24`}>
        <div className="flex flex-col items-center rounded-[2rem] bg-lilac px-5 py-12 text-center sm:px-10 md:py-16">
          <h2 className={H2}>{t('SoCheck цагаа утсаар аваарай')}</h2>
          <p className="mt-3 text-lg text-muted-foreground">{t('Өдөр бүр {0}', salonInfo.details.workingHours)}</p>
          <CallButton t={t} className="mt-7 max-sm:w-full" />
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-pretty text-muted-foreground">{t('SoCheck нь эмнэлгийн хэрэгсэл биш, эрүүл амьдралын хэв маягт туслах үнэлгээ. Үр дүн нь онош биш бөгөөд эмчийн зөвлөгөө, шинжилгээ, эмчилгээг орлохгүй.')}</p>
      </section>
    </>
  );
}
