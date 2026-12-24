'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useT } from '@/components/LangProvider';

/** For people who don't know what to choose. */
export default function FinderLink({ className = '', short = false }) {
  const t = useT();
  return (
    <Link href="/find" className={`group flex items-center gap-4 rounded-2xl bg-lilac px-5 py-4 text-left transition-colors hover:bg-[#e3daf0] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}>
      <Sparkles className="h-6 w-6 shrink-0 text-violet" />
      <span className="min-w-0 flex-1 text-base leading-snug font-bold sm:text-lg">{t('Юу сонгохоо мэдэхгүй байна уу?')}{!short && <span className="block text-base font-normal">{t('3 асуултад хариулаад тохирохыг нь олоорой')}</span>}</span>
      <ArrowRight className="h-5 w-5 shrink-0 text-violet transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
