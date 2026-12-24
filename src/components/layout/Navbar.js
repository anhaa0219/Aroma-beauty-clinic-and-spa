'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Crown, Gift, Menu, UserRound, X } from 'lucide-react';
import useCustomer from '@/hooks/useCustomer';
import Logo from '@/components/layout/Logo';
import NavProgress from '@/components/layout/NavProgress';
import { CART_ON } from '@/lib/features';
import CartLink from '@/components/shop/CartLink';
import { rememberLang } from '@/lib/i18n';
import { useT } from '@/components/LangProvider';

const GIFT = { name: 'Бэлгийн карт', path: '/gift' }; // an icon on computers, a line in the phone menu

const NAV_LINKS = [
  { name: 'Үйлчилгээ', path: '/services' },
  { name: 'SoCheck', path: '/socheck' },
  { name: 'Клиник', path: '/clinic' },
  { name: 'Бүтээгдэхүүн', path: '/shop' },
  { name: 'Бидний тухай', path: '/about' },
  { name: 'Холбоо барих', path: '/contact' },
];

// Login link for guests, account link (with Loyalty Member crown) for logged-in customers
function AccountLink({ customer, onClick, compact = false, className = '' }) {
  const t = useT();
  // Compact: only the icon until there is room for the words, so the menu links aren't squeezed
  const words = compact ? 'xl:max-[1699px]:sr-only' : '';
  if (customer.status === 'loading') {
    return <span className={`h-10 ${compact ? 'w-10 min-[1700px]:w-28' : 'w-28'} rounded-full bg-muted/60 animate-pulse ${className}`} />;
  }
  if (customer.status !== 'customer') {
    return (
      <Link
        href="/login"
        onClick={onClick}
        className={`h-10 inline-flex items-center justify-center gap-2 rounded-full ${compact ? 'px-3 min-[1700px]:px-4' : 'px-4'} text-[15px] font-semibold text-primary border border-primary/30 hover:bg-primary/5 whitespace-nowrap transition-colors ${className}`}
      >
        <UserRound className="w-4 h-4" /> <span className={words}>{t('Нэвтрэх')}</span>
      </Link>
    );
  }
  const { user, loyalty } = customer;
  return (
    <Link
      href="/account"
      onClick={onClick}
      className={`h-10 inline-flex items-center justify-center gap-2 pl-1.5 ${compact ? 'pr-1.5 min-[1700px]:pr-4' : 'pr-4'} rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
        loyalty?.isMember
          ? 'bg-linear-to-r from-amber-100 to-amber-50 text-amber-900 border border-amber-300'
          : 'bg-muted text-foreground border border-border hover:border-primary/40'
      } ${className}`}
    >
      <span
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
          loyalty?.isMember ? 'bg-amber-400 text-white' : 'bg-primary text-primary-foreground'
        }`}
      >
        {loyalty?.isMember ? <Crown className="w-4 h-4" /> : <UserRound className="w-4 h-4" />}
      </span>
      {loyalty?.isMember ? (
        <span className={`leading-none text-left ${words}`}>
          <span className="block text-[13px] font-bold">Loyalty Member</span>
          <span className="block text-[10px] font-medium opacity-75 mt-0.5">{loyalty.daysLeft}{' '}{t('хоног үлдсэн')}</span>
        </span>
      ) : (
        <span className={`truncate max-w-36 ${words}`}>{user.name || t('Миний бүртгэл')}</span>
      )}
    </Link>
  );
}

function BookNowButton({ onClick, className = '' }) {
  const t = useT();
  return (
    <Link
      href="/booking"
      onClick={onClick}
      className={`group relative overflow-hidden h-10 inline-flex items-center justify-center gap-2 px-5 rounded-full bg-primary text-primary-foreground text-[15px] font-bold shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 active:scale-95 transition-all whitespace-nowrap ${className}`}
    >
      <span className="relative z-10">{t('Цаг захиалах')}</span>
      <ArrowRight className="relative z-10 w-4 h-4 transition-transform group-hover:translate-x-0.5" />
      {/* Shiny sweep */}
      <span className="absolute inset-0 translate-x-[-150%] bg-linear-to-r from-transparent via-white/30 to-transparent skew-x-[-30deg] group-hover:translate-x-[150%] transition-transform duration-700 ease-in-out" />
    </Link>
  );
}

// Shows the other language; the choice is remembered for a year
function LangSwitch() {
  const t = useT();
  const router = useRouter();
  const other = t.lang === 'en' ? 'mn' : 'en';
  return (
    <button
      type="button"
      lang={other}
      aria-label={other === 'en' ? 'Switch to English' : 'Монгол хэл рүү шилжих'}
      onClick={() => {
        rememberLang(other);
        router.refresh();
      }}
      className="inline-flex h-10 min-w-9 cursor-pointer items-center justify-center text-[13px] font-semibold text-muted-foreground transition-colors hover:text-primary"
    >
      {other === 'en' ? 'EN' : 'MN'}
    </button>
  );
}

export default function Navbar() {
  const t = useT();
  const pathname = usePathname();
  const customer = useCustomer();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const closeMenu = () => setIsMobileMenuOpen(false);

  const isActive = (path) => pathname === path || pathname?.startsWith(`${path}/`);

  return (
    <nav className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-lg border-b border-border/40 shadow-sm">
      <NavProgress />
      <div className="max-w-[90rem] min-[1700px]:max-w-[100rem] mx-auto h-16 md:h-20 px-4 md:px-6 flex items-center justify-between gap-1 min-[23rem]:gap-4">
        {/* Brand Logo */}
        <Link href="/" onClick={closeMenu} aria-label="Aroma Beauty Clinic & Spa" className="shrink-0 hover:opacity-80 transition-opacity xl:flex-1">
          <Logo />
        </Link>

        {/* --- DESKTOP LINKS --- */}
        <div className="hidden xl:flex items-center gap-1 min-[106.25rem]:gap-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              className={`h-10 inline-flex items-center px-2.5 min-[84rem]:px-3 rounded-full text-[15px] min-[90rem]:text-base min-[106.25rem]:text-[17px] font-medium whitespace-nowrap transition-colors ${
                isActive(link.path)
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-foreground/75 hover:text-primary hover:bg-primary/5'
              }`}
            >
              {t(link.name)}
            </Link>
          ))}
        </div>

        {/* --- DESKTOP ACTIONS --- */}
        <div className="hidden xl:flex flex-1 items-center justify-end gap-2 shrink-0">
          <LangSwitch />
          <Link href={GIFT.path} aria-label={t(GIFT.name)} title={t(GIFT.name)} className={`hidden h-10 w-10 min-[84rem]:inline-flex items-center justify-center rounded-full transition-colors hover:bg-primary/5 hover:text-primary ${isActive(GIFT.path) ? 'bg-primary/10 text-primary' : 'text-violet'}`}>
            <Gift className="h-5 w-5" />
          </Link>
          {CART_ON && <CartLink />}
          <AccountLink customer={customer} compact />
          <BookNowButton />
        </div>

        {/* --- MOBILE: language, menu --- */}
        <div className="flex items-center min-[23rem]:gap-2 xl:hidden">
        <LangSwitch />
        {CART_ON && <CartLink onClick={closeMenu} />}
        <button
          className="w-10 h-10 inline-flex items-center justify-center rounded-full text-foreground hover:bg-muted transition-colors"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label={t('Цэс нээх')}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
        </div>
      </div>

      {/* --- MOBILE MENU --- */}
      {isMobileMenuOpen && (
        <div className="xl:hidden absolute top-full left-0 w-full bg-background border-b border-border/50 shadow-xl px-4 pb-6 pt-2 max-h-[calc(100dvh-4rem)] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-1">
            {[...NAV_LINKS, GIFT].map((link) => (
              <Link
                key={link.path}
                href={link.path}
                onClick={closeMenu}
                className={`flex items-center justify-center h-12 rounded-xl text-base font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-foreground/90 hover:bg-muted hover:text-primary'
                }`}
              >
                {t(link.name)}
              </Link>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-border/50">
            <AccountLink customer={customer} onClick={closeMenu} className="w-full h-12" />
            <BookNowButton onClick={closeMenu} className="w-full h-12 text-base" />
          </div>
        </div>
      )}
    </nav>
  );
}
