'use server';

import { cookies } from 'next/headers';
import { LOCALE_COOKIE, type Locale, toLocale } from '.';

const YEAR = 60 * 60 * 24 * 365;

/** Запоминает язык. Next сам перерисует страницу, а введённый текст и результат останутся. */
export async function setLocale(locale: Locale) {
  (await cookies()).set(LOCALE_COOKIE, toLocale(locale), { maxAge: YEAR, sameSite: 'lax' });
}
