import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import "~/lib/intl";
import { CURATED, isCurated, type CuratedLocale } from "@/i18n/config";
import { de } from "@/i18n/messages/de";
import { en, type LocaleMessages } from "@/i18n/messages/en";
import { es } from "@/i18n/messages/es";
import { fr } from "@/i18n/messages/fr";
import { it } from "@/i18n/messages/it";
import { mt } from "@/i18n/messages/mt";
import { date, makeT, money, type T } from "@/i18n/translate";
import { setApiLanguage } from "~/lib/api";
import { APP_MESSAGES, type AppKey } from "./app";

const WEB = { en, es, it, fr, de, mt } as Record<CuratedLocale, LocaleMessages>;
const KEY = "etp:lang";
export const LANGUAGES = Object.entries(CURATED) as [CuratedLocale, string][];
/** The website's wording in any of the six languages, for messages written to a guest in theirs. */
export const translatorFor = (l: string): T => makeT(isCurated(l) ? l : "en", isCurated(l) ? WEB[l] : WEB.en);

type I18n = {
  t: T;
  /** App-only wording (i18n/app.ts). */
  m: (key: AppKey, vars?: Record<string, string | number>) => string;
  locale: CuratedLocale;
  setLocale: (l: CuratedLocale) => void;
  money: (cents: number, currency: string) => string;
  day: (iso: string, opts?: Intl.DateTimeFormatOptions) => string;
};
const Ctx = createContext<I18n | null>(null);

const phoneLanguage = (): CuratedLocale => {
  for (const l of getLocales()) if (l.languageCode && isCurated(l.languageCode)) return l.languageCode;
  return "en";
};
export async function savedLanguage(): Promise<CuratedLocale> {
  const saved = await AsyncStorage.getItem(KEY).catch(() => null);
  return saved && isCurated(saved) ? saved : phoneLanguage();
}

export function I18nProvider({ initial, children }: { initial: CuratedLocale; children: ReactNode }) {
  const [locale, set] = useState(() => {
    setApiLanguage(initial);
    return initial;
  });
  const setLocale = useCallback((l: CuratedLocale) => {
    setApiLanguage(l);
    set(l);
    void AsyncStorage.setItem(KEY, l);
  }, []);
  const value = useMemo<I18n>(() => ({
    t: translatorFor(locale),
    m: (key, vars) => APP_MESSAGES[locale][key].replace(/\{(\w+)\}/g, (x, k: string) => String(vars?.[k] ?? x)),
    locale,
    setLocale,
    money: (cents, currency) => money(cents, currency, locale),
    day: (iso, opts = { day: "numeric", month: "short", year: "numeric" }) => date(iso, locale, opts),
  }), [locale, setLocale]);
  return <Ctx value={value}>{children}</Ctx>;
}

export function useI18n(): I18n {
  const v = use(Ctx);
  if (!v) throw new Error("I18nProvider missing");
  return v;
}
