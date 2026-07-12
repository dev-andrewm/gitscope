import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  defaultLocale,
  dictionaries,
  localeStorageKey,
  supportedLocales,
} from "./locales.js";

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem(localeStorageKey, locale);
  }, [locale]);

  const value = useMemo(
    () => ({
      locale,
      supportedLocales,
      setLocale(nextLocale) {
        setLocaleState(normalizeLocale(nextLocale));
      },
      t(key, params = {}) {
        return translate(locale, key, params);
      },
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}

export function translate(locale, key, params = {}) {
  const dictionary = dictionaries[normalizeLocale(locale)] || dictionaries[defaultLocale];
  const fallbackDictionary = dictionaries[defaultLocale];
  const template = getNestedValue(dictionary, key) ?? getNestedValue(fallbackDictionary, key);

  if (typeof template !== "string") {
    return key;
  }

  return template.replace(/\{(\w+)\}/g, (_match, paramKey) =>
    params[paramKey] === undefined ? "" : String(params[paramKey])
  );
}

export function normalizeLocale(locale) {
  return supportedLocales.includes(locale) ? locale : defaultLocale;
}

function getInitialLocale() {
  if (typeof localStorage === "undefined") {
    return defaultLocale;
  }

  return normalizeLocale(localStorage.getItem(localeStorageKey));
}

function getNestedValue(source, key) {
  return key.split(".").reduce((current, segment) => current?.[segment], source);
}
