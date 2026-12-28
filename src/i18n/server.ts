import { cookies } from 'next/headers';
import { LOCALE_COOKIE, type Locale, toLocale } from '.';

/** Язык известен ещё на сервере, поэтому страница не мигает русским перед английским. */
export async function getLocale(): Promise<Locale> {
  return toLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}
