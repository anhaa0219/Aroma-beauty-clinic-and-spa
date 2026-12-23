// Server-only: the translator for the current request
import { cookies } from 'next/headers';
import { LANG_COOKIE, translator } from '@/lib/i18n';

export const getLang = async () => ((await cookies()).get(LANG_COOKIE)?.value === 'en' ? 'en' : 'mn');
export const getT = async () => translator(await getLang());
