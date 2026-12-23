'use client';

import { createContext, useContext } from 'react';
import { translator } from '@/lib/i18n';

// Outside the provider (the admin) everything stays Mongolian
const LangContext = createContext('mn');

export function LangProvider({ lang, children }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** t('Монгол бичвэр {0}', value) in the visitor's language; t.lang is 'mn' or 'en'. */
export const useT = () => translator(useContext(LangContext));
