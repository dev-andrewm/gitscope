import { localeLabels } from "../../i18n/locales.js";
import { useI18n } from "../../i18n/i18n.jsx";

export function LanguageSelector({ className = "" }) {
  const { locale, supportedLocales, setLocale, t } = useI18n();

  return (
    <label className={`language-selector ${className}`.trim()}>
      <span>{t("common.language")}</span>
      <select
        value={locale}
        aria-label={t("common.language")}
        onChange={(event) => setLocale(event.target.value)}
      >
        {supportedLocales.map((supportedLocale) => (
          <option key={supportedLocale} value={supportedLocale} lang={supportedLocale}>
            {localeLabels[supportedLocale]}
          </option>
        ))}
      </select>
    </label>
  );
}
