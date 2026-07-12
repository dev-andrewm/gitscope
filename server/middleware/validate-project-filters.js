const ALLOWED_PROJECT_FILTERS = new Set([
  "category",
  "language",
  "insight",
  "min_score",
  "sort",
  "search",
  "watchlist_only",
  "page",
  "page_size",
]);

export function validateProjectFilters(request, response, next) {
  const unknownFilters = Object.keys(request.query).filter(
    (key) => !ALLOWED_PROJECT_FILTERS.has(key)
  );

  if (unknownFilters.length) {
    response.status(400).json({
      error: `Filtro desconhecido: ${unknownFilters[0]}`,
    });
    return;
  }

  const search = String(request.query.search || "");
  if (search.length > 80) {
    response.status(400).json({
      error: "Busca deve ter no maximo 80 caracteres.",
    });
    return;
  }

  const page = Number(request.query.page || 1);
  if (!Number.isFinite(page) || page < 1 || page > 100) {
    response.status(400).json({
      error: "Pagina deve estar entre 1 e 100.",
    });
    return;
  }

  const pageSize = Number(request.query.page_size || 20);
  if (!Number.isFinite(pageSize) || pageSize < 1 || pageSize > 50) {
    response.status(400).json({
      error: "Itens por pagina deve estar entre 1 e 50.",
    });
    return;
  }

  const languages = normalizeFilterList(request.query.language);
  if (languages.length > 10) {
    response.status(400).json({
      error: "Selecione no maximo 10 linguagens por busca.",
    });
    return;
  }

  request.query.search = search.trim();
  request.query.page = String(Math.trunc(page));
  request.query.page_size = String(Math.trunc(pageSize));
  next();
}

function normalizeFilterList(value) {
  if (value === undefined) {
    return [];
  }

  const list = Array.isArray(value) ? value : [value];
  return [
    ...new Set(
      list
        .flatMap((item) => String(item || "").split(","))
        .map((item) => item.trim())
        .filter((item) => item && item !== "all")
    ),
  ];
}
