import Image from 'next/image';

/** The mark with the name beside it, as in the header. onDark: all white, for the footer. */
export default function Logo({ onDark = false }) {
  return (
    <span className="flex items-center gap-3">
      <Image src="/logo-mark.png" alt="" width={408} height={380} priority={!onDark} className={`w-auto ${onDark ? 'h-14 brightness-0 invert md:h-16' : 'h-11 md:h-14'}`} />
      <span className="flex flex-col leading-none">
        <span className={`text-[22px] font-light tracking-[0.28em] md:text-[26px] ${onDark ? 'text-white' : 'text-foreground'}`}>AROMA</span>
        <span className={`mt-1 font-medium tracking-[0.2em] whitespace-nowrap uppercase ${onDark ? 'text-[9px] text-white/80 md:text-[10px]' : 'text-[8px] text-foreground/60 md:text-[9px]'}`}>Beauty Clinic &amp; Spa</span>
      </span>
    </span>
  );
}
