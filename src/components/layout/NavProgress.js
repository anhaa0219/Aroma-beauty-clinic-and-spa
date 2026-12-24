'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** A thin line at the top from the tap on a link until the next page is there, so nobody taps twice. */
export default function NavProgress() {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(null); // the page a link was tapped on

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.('a[href]');
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button || link.target === '_blank') return;
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && url.pathname !== location.pathname) setLeaving(location.pathname);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return leaving === pathname ? <div aria-hidden className="nav-progress fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-violet" /> : null;
}
