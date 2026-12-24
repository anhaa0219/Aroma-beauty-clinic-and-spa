'use client';

import { useEffect, useRef, useState } from 'react';

/** On phones: once the children (the main button) are scrolled past, `bar` stays at the bottom of the screen. */
export default function StickyAction({ bar, children }) {
  const main = useRef(null);
  const [passed, setPassed] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(main.current);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div ref={main}>{children}</div>
      {passed && bar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(0_0_0/0.08)] md:hidden">{bar}</div>
      )}
    </>
  );
}
