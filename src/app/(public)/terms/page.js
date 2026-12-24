import { getCachedGiftSettings } from '@/lib/giftStore';
import { salonInfo } from '@/lib/data';
import { getT } from '@/lib/getT';
import { PAYMENT_HOLD_MINUTES } from '@/lib/schedule';

const { bookingPhone, email } = salonInfo.details;

const SECTIONS = [
  {
    title: 'Цаг захиалга',
    lines: [
      ['Онлайн захиалга төлбөр төлөгдсөнөөр баталгаажна. Сонгосон цагийг {0} минут хадгална.', PAYMENT_HOLD_MINUTES],
      ['Клиникийн үйлчилгээг зөвхөн утсаар захиална: {0}.', bookingPhone],
    ],
  },
  {
    title: 'Цаг өөрчлөх, цуцлах',
    lines: [
      ['Цагаасаа 24 цагийн өмнө {0} дугаарт мэдэгдвэл цагийг тань үнэгүй солих эсвэл төлбөрийг бүтэн буцаана.', bookingPhone],
      ['24 цагаас бага хугацаа үлдсэн бол салонтой утсаар ярьж тохирно уу.'],
    ],
  },
  {
    title: 'Бараа, хүргэлт',
    lines: [
      ['Барааг салон дээрээс захиалгын дугаараа хэлж авна. Хүргэлтийн үнэ захиалах үед харагдана.'],
      ['Гэмтэлтэй эсвэл буруу бараа ирсэн бол солих эсвэл төлбөрийг буцаана.'],
      ['Лац, савлагааг нь нээсэн гоо сайхны бүтээгдэхүүнийг эрүүл ахуйн шалтгаанаар буцааж авахгүй.'],
    ],
  },
  {
    title: 'Бэлгийн карт',
    gift: true, // the staff write these at /admin/gifts
    lines: [],
  },
  {
    title: 'Хувийн мэдээлэл',
    lines: [
      ['Таны нэр, утас, имэйл, хүргэлтийн хаягийг зөвхөн захиалга, төлбөр, и-баримт, үйлчилгээнд ашиглана.'],
      ['Төлбөр QPay-ээр хийгддэг. Картын болон банкны нэвтрэх мэдээлэл манайд ирдэггүй.'],
      ['Мэдээллээ устгуулах бол {0} хаягаар бичнэ үү.', email],
    ],
  },
];

export async function generateMetadata() {
  const t = await getT();
  return { title: t('Үйлчилгээний нөхцөл') };
}

export default async function TermsPage() {
  const t = await getT();
  const { months, terms } = await getCachedGiftSettings();
  const giftLines = [...(months ? [['Карт авсан өдрөөс {0} сарын хугацаанд хүчинтэй.', months]] : []), ...terms.map((line) => [line])];
  return (
    <div className="mx-auto max-w-3xl px-4 pt-12 pb-20 sm:px-8 md:pt-16">
      <h1 className="font-display text-4xl text-balance md:text-5xl">{t('Үйлчилгээний нөхцөл')}</h1>
      {SECTIONS.map(({ title, lines, gift }) => (
        <section key={title} className="mt-10">
          <h2 className="font-display text-2xl">{t(title)}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-lg leading-relaxed text-pretty text-muted-foreground marker:text-violet">
            {(gift ? giftLines : lines).map(([text, ...args]) => <li key={text}>{t(text, ...args)}</li>)}
          </ul>
        </section>
      ))}
    </div>
  );
}
