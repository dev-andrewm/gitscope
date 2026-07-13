export function formatCompact(value, locale = "pt-BR") {
  return new Intl.NumberFormat(locale, { notation: "compact" }).format(value);
}
