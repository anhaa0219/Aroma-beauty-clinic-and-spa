'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { House, LogOut, Megaphone, Package, ShoppingBag, Sparkles } from 'lucide-react';

const LINKS = [
  { path: '/admin', label: 'Нүүр', short: 'Нүүр', Icon: House },
  { path: '/admin/orders', label: 'Барааны захиалга', short: 'Захиалга', Icon: Package },
  { path: '/admin/products', label: 'Бараа', short: 'Бараа', Icon: ShoppingBag },
  { path: '/admin/services', label: 'Үйлчилгээ', short: 'Үйлчилгээ', Icon: Sparkles },
  { path: '/admin/news', label: 'Мэдээ', short: 'Мэдээ', Icon: Megaphone },
];

/** The frame around every admin page: a side menu on computers, a bottom bar on phones. */
export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    router.replace('/admin/login');
  };

  const brand = (
    <Link href="/admin" className="flex items-center gap-3">
      <Image src="/logo-mark.png" alt="" width={408} height={380} className="h-10 w-auto" />
      <span className="text-xl font-light tracking-[0.25em]">AROMA</span>
    </Link>
  );

  return (
    <>
      {/* Computer */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-border bg-card px-3 py-6 lg:flex">
        <div className="px-2">{brand}</div>
        <nav aria-label="Админ цэс" className="mt-10 space-y-1">
          {LINKS.map(({ path, label, Icon }) => (
            <Link
              key={path}
              href={path}
              aria-current={pathname === path ? 'page' : undefined}
              className={`flex h-12 items-center gap-3 rounded-xl px-3 text-base whitespace-nowrap ${
                pathname === path ? 'bg-primary/10 font-bold text-primary' : 'font-medium hover:bg-muted'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" /> {label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="mt-auto flex h-12 cursor-pointer items-center gap-3 rounded-xl px-3 text-base font-medium text-muted-foreground hover:bg-muted">
          <LogOut className="h-5 w-5" /> Гарах
        </button>
      </aside>

      {/* Phone */}
      <header className="flex h-16 items-center justify-between border-b border-border bg-card pr-2 pl-4 lg:hidden">
        {brand}
        <button onClick={logout} aria-label="Гарах" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
          <LogOut className="h-5 w-5" />
        </button>
      </header>
      <nav aria-label="Админ цэс" className="fixed inset-x-0 bottom-0 z-40 flex justify-between border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {LINKS.map(({ path, short, Icon }) => (
          <Link
            key={path}
            href={path}
            aria-current={pathname === path ? 'page' : undefined}
            className={`flex h-16 min-w-12 flex-auto flex-col items-center justify-center gap-1 text-[13px] ${
              pathname === path ? 'font-bold text-primary' : 'font-medium text-muted-foreground'
            }`}
          >
            <Icon className="h-6 w-6" /> {short}
          </Link>
        ))}
      </nav>

      <main className="px-4 pt-6 pb-28 lg:ml-64 lg:px-8 lg:py-8">
        <div className={`mx-auto ${pathname === '/admin' ? 'max-w-7xl' : 'max-w-5xl'}`}>{children}</div>
      </main>
    </>
  );
}
