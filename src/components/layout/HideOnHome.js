'use client';

import { usePathname } from 'next/navigation';

/** The home page shows the promotion itself, so the line above the menu would only repeat it. */
export default function HideOnHome({ children }) {
  return usePathname() === '/' ? null : children;
}
