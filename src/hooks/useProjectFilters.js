import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "../i18n/i18n.jsx";
import { localizeInsight } from "../i18n/project-labels.js";

const INITIAL_AVAILABLE_FILTERS = {
  categories: [],
  insights: [],
  languages: [],
  language_counts: {},
};

function sortByPortuguese(left, right) {
  return left.localeCompare(right, "pt-BR");
}

export function normalizeLanguageCounts(rawCounts = {}) {
  if (!rawCounts) {
    return {};
  }

  if (typeof rawCounts === "string") {
    try {
      return normalizeLanguageCounts(JSON.parse(rawCounts));
    } catch {
      return {};
    }
  }

  const entries =
    rawCounts instanceof Map
      ? [...rawCounts.entries()]
      : Array.isArray(rawCounts)
        ? rawCounts
        : Object.entries(rawCounts);

  return entries.reduce((counts, [language, count]) => {
    const normalizedLanguage = String(language || "").trim();
    const normalizedCount = Number(count);

    if (!normalizedLanguage || !Number.isFinite(normalizedCount)) {
      return counts;
    }

    counts[normalizedLanguage] = normalizedCount;
    return counts;
  }, {});
}

export function buildLanguageOptions({
  availableFilters = INITIAL_AVAILABLE_FILTERS,
  languageCatalog = [],
  languageCountCatalog = {},
  selectedLanguages = [],
} = {}) {
  const currentCounts = normalizeLanguageCounts(availableFilters.language_counts);
  const savedCounts = normalizeLanguageCounts(languageCountCatalog);
  const mergedCounts = { ...savedCounts, ...currentCounts };
  const mergedOptions = new Map();
  const languageNames = [
    ...(availableFilters.languages || []),
    ...languageCatalog,
    ...Object.keys(mergedCounts),
    ...selectedLanguages,
  ];

  languageNames.forEach((language) => {
    const normalizedLanguage = String(language || "").trim();

    if (!normalizedLanguage || mergedOptions.has(normalizedLanguage)) {
      return;
    }

    mergedOptions.set(normalizedLanguage, {
      value: normalizedLanguage,
      count: mergedCounts[normalizedLanguage] || 0,
    });
  });

  return [...mergedOptions.values()].sort((left, right) =>
    sortByPortuguese(left.value, right.value)
  );
}

/**
 * @param {{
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
  const { t } = useI18n();
  const normalizedOptions = options || {};
  const {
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

  const languageOptions = useMemo(
    () =>
      buildLanguageOptions({
        availableFilters,
        languageCatalog,
        languageCountCatalog,
        selectedLanguages,
      }),
    [availableFilters, languageCatalog, languageCountCatalog, selectedLanguages]
  );

  const activeSidebarFilters = useMemo(() => {
    const items = [];

    if (insight !== "all") {
      items.push({
        key: "insight",
        label: t("projects.filters.insight"),
        value: localizeInsight(t, insight),
        onClear: () => setInsight("all"),
      });
    }

    if (minScore > 55) {
      items.push({
        key: "min-score",
        label: t("projects.filters.score"),
        value: `>= ${minScore}`,
        onClear: () => setMinScore(55),
      });
    }

    if (showOnlyWatchlist) {
      items.push({
        key: "watchlist",
        label: t("projects.filters.mode"),
        value: t("projects.filters.watchlistOnly"),
        onClear: () => setShowOnlyWatchlist(false),
      });
    }

    selectedLanguages.forEach((language) => {
      items.push({
        key: `language-${language}`,
        label: t("projects.filters.language"),
        value: language,
        onClear: () =>
          setSelectedLanguages((current) => current.filter((item) => item !== language)),
      });
    });

    return items;
  }, [insight, minScore, selectedLanguages, showOnlyWatchlist, t]);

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
    const normalizedCounts = normalizeLanguageCounts(nextAvailableFilters?.language_counts);
    const normalizedLanguages = [
      ...new Set([
        ...(nextAvailableFilters?.languages || []),
        ...Object.keys(normalizedCounts),
      ]),
    ].sort(sortByPortuguese);
    const normalizedAvailableFilters = {
      ...INITIAL_AVAILABLE_FILTERS,
      ...(nextAvailableFilters || {}),
      languages: normalizedLanguages,
      language_counts: normalizedCounts,
    };

    setAvailableFilters(normalizedAvailableFilters);
    setLanguageCountCatalog((current) => ({
      ...normalizeLanguageCounts(current),
      ...normalizedCounts,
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
    categories,
    insights,
    languageOptions,
    activeSidebarFilters,
    clearAdvancedFilters,
    handleSubmitSearch,
    handleToggleLanguage,
    queryParams,
    applyAvailableFilters,
  };
}
