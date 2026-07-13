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
    applyLocaleToEnvironment(locale);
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
  return findSupportedLocale(locale) || defaultLocale;
}

export function resolveInitialLocale(storedLocale, browserLocales = []) {
  const storedPreference = findSupportedLocale(storedLocale);
  if (storedPreference) {
    return storedPreference;
  }

  for (const browserLocale of browserLocales) {
    const supportedLocale = findSupportedLocale(browserLocale);
    if (supportedLocale) {
      return supportedLocale;
    }
  }

  return defaultLocale;
}

export function applyLocaleToEnvironment(locale, environment = {}) {
  const normalizedLocale = normalizeLocale(locale);
  const documentRef = environment.documentRef
    ?? (typeof document === "undefined" ? null : document);
  const storage = environment.storage
    ?? (typeof localStorage === "undefined" ? null : localStorage);

  if (documentRef) {
    documentRef.documentElement.lang = normalizedLocale;
    documentRef.title = translate(normalizedLocale, "common.pageTitle");

    const description = documentRef.querySelector?.('meta[name="description"]');
    description?.setAttribute(
      "content",
      translate(normalizedLocale, "common.pageDescription")
    );
  }

  try {
    storage?.setItem(localeStorageKey, normalizedLocale);
  } catch {
    // Language selection must keep working when browser storage is restricted.
  }
}

function getInitialLocale() {
  let storedLocale = null;

  try {
    storedLocale = typeof localStorage === "undefined"
      ? null
      : localStorage.getItem(localeStorageKey);
  } catch {
    storedLocale = null;
  }

  const browserLocales = typeof navigator === "undefined"
    ? []
    : [...(navigator.languages || []), navigator.language].filter(Boolean);

  return resolveInitialLocale(storedLocale, browserLocales);
}

function findSupportedLocale(locale) {
  const requestedLocale = String(locale || "").trim();
  if (supportedLocales.includes(requestedLocale)) {
    return requestedLocale;
  }

  const requestedLanguage = requestedLocale.toLowerCase().split("-")[0];
  return supportedLocales.find(
    (supportedLocale) => supportedLocale.toLowerCase().split("-")[0] === requestedLanguage
  );
}

function getNestedValue(source, key) {
  return key.split(".").reduce((current, segment) => current?.[segment], source);
}
