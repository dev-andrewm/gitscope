export function formatCompact(value) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact" }).format(value);
}
