import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, Phone, ShieldCheck, Sparkles } from 'lucide-react';
import { salonInfo } from '@/lib/data';
import Logo from '@/components/layout/Logo';
import { getT } from '@/lib/getT';

const QUICK_LINKS = [
  { name: 'Нүүр', path: '/' },
  { name: 'Үйлчилгээ', path: '/services' },
  { name: 'SoCheck', path: '/socheck' },
  { name: 'Клиник', path: '/clinic' },
  { name: 'Бүтээгдэхүүн', path: '/shop' },
  { name: 'Бэлгийн карт', path: '/gift' },
  { name: 'Бидний тухай', path: '/about' },
  { name: 'Холбоо барих', path: '/contact' },
];

const ACCOUNT_LINKS = [
  { name: 'Цаг захиалах', path: '/booking' },
  { name: 'Миний бүртгэл', path: '/account' },
  { name: 'Loyalty Member', path: '/account' },
  { name: 'Үйлчилгээний нөхцөл', path: '/terms' },
];

function ColumnTitle({ children }) {
  return (
    <h4 className="flex items-center gap-2 text-base font-bold text-amber-300 mb-3">
      {children}
    </h4>
  );
}

function FooterLink({ href, children }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-1 text-base text-white/80 md:min-h-8 hover:text-white transition-colors"
    >
      {children}
      <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
    </Link>
  );
}

export default async function Footer() {
  const t = await getT();
  const { details } = salonInfo;
  const telHref = `tel:${details.bookingPhone.replace(/\D/g, '')}`;

  return (
    <footer className="relative mt-auto overflow-hidden bg-linear-to-b from-[#004a58] to-[#00303a] text-white">
      {/* Decorative glows + watermark */}
      <div className="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-teal-300/10 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-amber-300/10 blur-3xl" />
      <p
        aria-hidden
        className="pointer-events-none select-none absolute -bottom-6 md:-bottom-12 left-1/2 -translate-x-1/2 text-[22vw] md:text-[16rem] font-extrabold leading-none tracking-tighter text-white/[0.03] whitespace-nowrap"
      >
        AROMA
      </p>

      <div className="relative max-w-7xl mx-auto px-4 md:px-8 pt-14 md:pt-20 pb-8">
        {/* --- CTA --- */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-sm p-6 md:p-10 mb-14 md:mb-20 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-amber-300/20 blur-2xl" />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-base font-semibold text-amber-300">
              <Sparkles className="w-4 h-4" /> Aroma Beauty Clinic & Spa
            </p>
            <h3 className="mt-3 font-display text-3xl md:text-4xl">{t('Танд тохирох цагаа сонгоорой')}</h3>
            <p className="text-white/70 mt-2 max-w-xl">{t('Онлайнаар хэдхэн алхмаар цагаа захиалж, үйлчилгээ бүрээрээ Loyalty Member болоход ойртоорой.')}</p>
          </div>
          <div className="relative flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/booking"
              className="group h-12 inline-flex items-center justify-center gap-2 px-7 rounded-full bg-white text-primary font-extrabold shadow-xl shadow-black/20 hover:-translate-y-0.5 transition-transform"
            >{t('Цаг захиалах')}<ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href={telHref}
              className="h-12 inline-flex items-center justify-center gap-2 px-6 rounded-full border border-white/30 text-white font-bold hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" /> {details.bookingPhone}
            </a>
          </div>
        </div>

        {/* --- COLUMNS --- */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-12 mb-14">
          {/* Brand */}
          <div className="col-span-2 md:col-span-12 lg:col-span-4">
            <Link href="/" aria-label="Aroma Beauty Clinic & Spa" className="inline-block hover:opacity-90 transition-opacity">
              <Logo onDark />
            </Link>
            <p className="text-white/65 leading-relaxed text-sm mt-6 max-w-sm">{t('Биеийн спа, арьс арчилгаа, далайн гаралтай Thalgo бүтээгдэхүүн. Өөртөө амралт бэлэглээрэй.')}</p>
          </div>

          {/* Explore */}
          <div className="md:col-span-4 lg:col-span-2">
            <ColumnTitle>{t('Цэс')}</ColumnTitle>
            <ul>
              {QUICK_LINKS.map((link) => (
                <li key={link.path}>
                  <FooterLink href={link.path}>{t(link.name)}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div className="md:col-span-3 lg:col-span-2">
            <ColumnTitle>{t('Захиалга')}</ColumnTitle>
            <ul>
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.name}>
                  <FooterLink href={link.path}>{t(link.name)}</FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & hours */}
          <div className="col-span-2 md:col-span-5 lg:col-span-4">
            <ColumnTitle>{t('Холбоо барих')}</ColumnTitle>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-3">
                <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-amber-300" />
                </span>
                <span className="text-sm text-white/80 leading-relaxed pt-1.5">{t(details.location)}</span>
              </li>
              <li className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={telHref}
                  className="flex items-center gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-3 hover:bg-white/10 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-amber-300" />
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{details.bookingPhone}</span>
                </a>
                <div className="flex items-center gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-3">
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-amber-300" />
                  </span>
                  <span className="text-sm leading-tight">
                    <span className="block text-sm text-white/70">{t('Өдөр бүр')}</span>
                    <span className="font-semibold tabular-nums">{details.workingHours}</span>
                  </span>
                </div>
              </li>
              <li>
                <a
                  href={details.facebook}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-3 hover:bg-white/10 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0 text-lg font-extrabold text-amber-300" aria-hidden>f</span>
                  <span className="text-sm text-white/80">Facebook</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${details.email}`}
                  className="flex items-center gap-3 rounded-2xl bg-white/[0.05] border border-white/10 p-3 hover:bg-white/10 transition-colors"
                >
                  <span className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-amber-300" />
                  </span>
                  <span className="text-sm text-white/80 truncate">{details.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* --- BOTTOM BAR --- */}
        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-white/70 text-center md:text-left">
            &copy; {new Date().getFullYear()}{' '}{t('Aroma Beauty Clinic & Spa. Бүх эрх хуулиар хамгаалагдсан.')}</p>
          <span className="inline-flex items-center gap-2 h-8 px-4 rounded-full bg-white/[0.06] border border-white/10 text-sm text-white/70">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />{t('Төлбөрийн найдвартай үйлчилгээ')}{' '}<b className="text-white tracking-widest">QPAY</b>
          </span>
        </div>
      </div>
    </footer>
  );
}
