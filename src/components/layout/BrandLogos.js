import Image from 'next/image';
import Link from 'next/link';

// Official logos on a transparent background; `look` evens out how large they appear next to each other
export const BRAND_LOGOS = {
  thalgo: { name: 'Thalgo', src: '/brands/thalgo.png', width: 827, height: 246, href: '/shop?brand=thalgo', look: 'h-11 sm:h-14 lg:h-16' },
  'eve-taylor': { name: 'Eve Taylor', src: '/brands/eve-taylor.png', width: 420, height: 227, href: '/shop?brand=eve-taylor', look: 'h-16 sm:h-20 lg:h-24' },
  socheck: { name: 'SoCheck', src: '/brands/socheck.png', width: 705, height: 241, href: '/socheck', look: 'h-14 sm:h-18 lg:h-20' },
};

export function BrandLogo({ brand, className = '', priority = false }) {
  const logo = BRAND_LOGOS[brand];
  return <Image src={logo.src} alt={logo.name} width={logo.width} height={logo.height} sizes="280px" preload={priority} className={`w-auto max-w-full object-contain ${className}`} />;
}

/** The brands of the salon in one row, each opening its own page. */
export default function BrandLogos({ className = '' }) {
  return (
    <ul className={`flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:justify-around ${className}`}>
      {Object.entries(BRAND_LOGOS).map(([key, { href, look }]) => (
        <li key={key}>
          <Link href={href} className="flex min-h-16 items-center rounded-2xl p-2 transition-transform duration-300 hover:scale-105 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none">
            <BrandLogo brand={key} className={look} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
