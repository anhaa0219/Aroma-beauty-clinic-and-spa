'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { X, ZoomIn } from 'lucide-react';
import { useT } from '@/components/LangProvider';

/** The whole promotion picture, never cropped; opens in full size so small print can be read. */
export default function PromoPoster({ src, alt }) {
  const t = useT();
  const dialog = useRef(null);
  return (
    <>
      <button type="button" onClick={() => dialog.current.showModal()} aria-label={t('Зургийг томоор үзэх')} className="group relative isolate block aspect-square w-full cursor-zoom-in overflow-hidden bg-lilac focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary">
        <Image src={src} alt="" fill sizes="64px" className="-z-10 scale-125 object-cover opacity-60 blur-2xl" />
        <Image src={src} alt={alt} fill preload sizes="(min-width: 1024px) 460px, 100vw" className="object-contain" />
        <span className="absolute right-3 bottom-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-primary shadow-lg"><ZoomIn className="h-5 w-5" /></span>
      </button>
      <dialog ref={dialog} onClick={() => dialog.current.close()} aria-label={alt} className="m-auto max-h-dvh max-w-[100vw] bg-transparent backdrop:bg-black/80">
        {/* eslint-disable-next-line @next/next/no-img-element -- the original file, as large as the screen allows */}
        <img src={src} alt={alt} loading="lazy" className="max-h-[94dvh] max-w-[96vw] rounded-xl object-contain md:h-[94dvh]" />
        <button type="button" aria-label={t('Хаах')} className="fixed top-4 right-4 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-white text-foreground"><X className="h-6 w-6" /></button>
      </dialog>
    </>
  );
}
