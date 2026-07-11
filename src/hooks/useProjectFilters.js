import { useCallback, useEffect, useMemo, useState } from "react";

const INITIAL_AVAILABLE_FILTERS = {
  categories: [],
  insights: [],
  languages: [],
  language_counts: {},
};

function sortByPortuguese(left, right) {
  return left.localeCompare(right, "pt-BR");
}

/**
 * @param {{
 *   totalProjects?: number,
 *   initialSearch?: string,
 *   initialSubmittedSearch?: string,
 *   initialCategory?: string,
 *   initialSelectedLanguages?: string[],
 *   initialInsight?: string,
 *   initialSortBy?: string,
 *   initialMinScore?: number,
 *   initialPage?: number,
 *   initialPageSize?: number,
 *   initialShowOnlyWatchlist?: boolean,
 * }} options
 */
export function useProjectFilters(options = {}) {
  const normalizedOptions =
    typeof options === "number" ? { totalProjects: options } : options || {};
  const {
    totalProjects = 0,
    initialSearch = "",
    initialSubmittedSearch = "",
    initialCategory = "all",
    initialSelectedLanguages = [],
    initialInsight = "all",
    initialSortBy = "score",
    initialMinScore = 55,
    initialPage = 1,
    initialPageSize = 20,
    initialShowOnlyWatchlist = false,
  } = normalizedOptions;

  const [search, setSearch] = useState(initialSearch);
  const [submittedSearch, setSubmittedSearch] = useState(initialSubmittedSearch);
  const [category, setCategory] = useState(initialCategory);
  const [selectedLanguages, setSelectedLanguages] = useState(initialSelectedLanguages);
  const [insight, setInsight] = useState(initialInsight);
  const [sortBy, setSortBy] = useState(initialSortBy);
  const [minScore, setMinScore] = useState(initialMinScore);
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [showOnlyWatchlist, setShowOnlyWatchlist] = useState(initialShowOnlyWatchlist);
  const [languageCatalog, setLanguageCatalog] = useState([]);
  const [languageCountCatalog, setLanguageCountCatalog] = useState({});
  const [availableFilters, setAvailableFilters] = useState(INITIAL_AVAILABLE_FILTERS);

  const categories = useMemo(
    () => ["all", ...availableFilters.categories],
    [availableFilters.categories]
  );

  const insights = useMemo(
    () => ["all", ...availableFilters.insights],
    [availableFilters.insights]
  );

  const languageOptions = useMemo(() => {
    const counts = availableFilters.language_counts || {};
    const mergedCounts = { ...languageCountCatalog, ...counts };
    const mergedOptions = new Map();

    languageCatalog.forEach((language) => {
      if (!language) {
        return;
      }

      mergedOptions.set(language, {
        value: language,
        count: mergedCounts[language] || 0,
      });
    });

    selectedLanguages.forEach((language) => {
      if (!language || mergedOptions.has(language)) {
        return;
      }

      mergedOptions.set(language, {
        value: language,
        count: mergedCounts[language] || 0,
      });
    });

    return [...mergedOptions.values()].sort((left, right) =>
      sortByPortuguese(left.value, right.value)
    );
  }, [availableFilters.language_counts, languageCatalog, languageCountCatalog, selectedLanguages]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalProjects / pageSize)),
    [pageSize, totalProjects]
  );

  const activeSidebarFilters = useMemo(() => {
    const items = [];

    if (insight !== "all") {
      items.push({
        key: "insight",
        label: "Insight",
        value: insight,
        onClear: () => setInsight("all"),
      });
    }

    if (minScore > 55) {
      items.push({
        key: "min-score",
        label: "Score",
        value: `>= ${minScore}`,
        onClear: () => setMinScore(55),
      });
    }

    if (showOnlyWatchlist) {
      items.push({
        key: "watchlist",
        label: "Modo",
        value: "Somente watchlist",
        onClear: () => setShowOnlyWatchlist(false),
      });
    }

    selectedLanguages.forEach((language) => {
      items.push({
        key: `language-${language}`,
        label: "Linguagem",
        value: language,
        onClear: () =>
          setSelectedLanguages((current) => current.filter((item) => item !== language)),
      });
    });

    return items;
  }, [insight, minScore, selectedLanguages, showOnlyWatchlist]);

  const queryParams = useMemo(
    () => ({
      category,
      language: selectedLanguages,
      insight,
      min_score: minScore,
      sort: sortBy,
      search: submittedSearch,
      watchlist_only: showOnlyWatchlist,
      page,
      page_size: pageSize,
    }),
    [
      category,
      insight,
      minScore,
      page,
      pageSize,
      selectedLanguages,
      showOnlyWatchlist,
      sortBy,
      submittedSearch,
    ]
  );

  useEffect(() => {
    setPage(1);
  }, [
    category,
    insight,
    minScore,
    pageSize,
    selectedLanguages,
    showOnlyWatchlist,
    sortBy,
    submittedSearch,
  ]);

  const clearAdvancedFilters = useCallback(() => {
    setInsight("all");
    setSortBy("score");
    setMinScore(55);
    setSelectedLanguages([]);
    setShowOnlyWatchlist(false);
  }, []);

  const handleSubmitSearch = useCallback((event) => {
    event.preventDefault();
    setSubmittedSearch(search.trim());
  }, [search]);

  const handleToggleLanguage = useCallback((language) => {
    setSelectedLanguages((current) =>
      current.includes(language)
        ? current.filter((item) => item !== language)
        : [...current, language].sort(sortByPortuguese)
    );
  }, []);

  const applyAvailableFilters = useCallback((nextAvailableFilters) => {
    const normalizedAvailableFilters = nextAvailableFilters || INITIAL_AVAILABLE_FILTERS;

    setAvailableFilters(normalizedAvailableFilters);
    setLanguageCountCatalog((current) => ({
      ...current,
      ...(normalizedAvailableFilters.language_counts || {}),
    }));
    setLanguageCatalog((current) =>
      [
        ...new Set([
          ...current,
          ...(normalizedAvailableFilters.languages || []),
        ]),
      ].sort(sortByPortuguese)
    );
  }, []);

  return {
    search,
    setSearch,
    submittedSearch,
    setSubmittedSearch,
    category,
    setCategory,
    selectedLanguages,
    setSelectedLanguages,
    insight,
    setInsight,
    sortBy,
    setSortBy,
    minScore,
    setMinScore,
    page,
    setPage,
    pageSize,
    setPageSize,
    showOnlyWatchlist,
    setShowOnlyWatchlist,
    availableFilters,
    setAvailableFilters,
    languageCatalog,
    setLanguageCatalog,
    languageCountCatalog,
    setLanguageCountCatalog,
    categories,
    insights,
    languageOptions,
    totalPages,
    activeSidebarFilters,
    clearAdvancedFilters,
    handleSubmitSearch,
    handleToggleLanguage,
    queryParams,
    applyAvailableFilters,
  };
}
