import { startTransition, useEffect, useMemo, useState } from "react";
import {
  fetchProject,
  fetchProjects,
  fetchStats,
  fetchWatchlist,
} from "./lib/api";
import { FilterSidebar } from "./components/layout/FilterSidebar.jsx";
import { SearchBar } from "./components/layout/SearchBar.jsx";
import { DetailPanel } from "./components/projects/DetailPanel.jsx";
import { ProjectsBoard } from "./components/projects/ProjectsBoard.jsx";
import { StatCard } from "./components/stats/StatCard.jsx";
import { insightRules, pageSizeOptions } from "./constants/dashboard.js";
import { useWatchlistAction } from "./hooks/useWatchlistAction.js";

export default function App() {
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [insight, setInsight] = useState("all");
  const [sortBy, setSortBy] = useState("score");
  const [minScore, setMinScore] = useState(55);
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalProjects, setTotalProjects] = useState(0);
  const [stats, setStats] = useState(null);
  const [freshness, setFreshness] = useState(null);
  const [detailProject, setDetailProject] = useState(null);
  const [watchlist, setWatchlist] = useState(new Set());
  const [languageCatalog, setLanguageCatalog] = useState([]);
  const [availableFilters, setAvailableFilters] = useState({
    categories: [],
    insights: [],
    languages: [],
    language_counts: {},
  });
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [showOnlyWatchlist, setShowOnlyWatchlist] = useState(false);
  const watchlistKey = useMemo(() => [...watchlist].sort().join("|"), [watchlist]);
  const watchlistAction = useWatchlistAction({
    onSuccess(result) {
      startTransition(() => {
        const nextWatchlist = new Set(result.projectIds);
        setWatchlist(nextWatchlist);
        setStats((current) =>
          current ? { ...current, watchlist_total: nextWatchlist.size } : current
        );
        setProjects((current) =>
          current.map((project) => ({
            ...project,
            saved: nextWatchlist.has(project.id),
          }))
        );
        setDetailProject((current) =>
          current ? { ...current, saved: nextWatchlist.has(current.id) } : current
        );
      });
    },
    onError(message) {
      setError(message);
    },
  });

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
    const mergedOptions = new Map();

    languageCatalog.forEach((language) => {
      if (!language) {
        return;
      }

      mergedOptions.set(language, {
        value: language,
        count: counts[language] || 0,
      });
    });

    selectedLanguages.forEach((language) => {
      if (!language || mergedOptions.has(language)) {
        return;
      }

      mergedOptions.set(language, {
        value: language,
        count: counts[language] || 0,
      });
    });

    return [...mergedOptions.values()].sort((left, right) =>
      left.value.localeCompare(right.value, "pt-BR")
    );
  }, [availableFilters.language_counts, languageCatalog, selectedLanguages]);
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalProjects / pageSize)),
    [pageSize, totalProjects]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadInitialState() {
      try {
        const [statsResponse, watchlistResponse] = await Promise.all([
          fetchStats(),
          fetchWatchlist(),
        ]);

        if (cancelled) {
          return;
        }

        setStats(statsResponse);
        setFreshness(statsResponse.freshness || null);
        setWatchlist(new Set(watchlistResponse.project_ids));
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      }
    }

    loadInitialState();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoadingList(true);
    setError("");

    async function loadProjects() {
      try {
        const response = await fetchProjects({
          category,
          language: selectedLanguages,
          insight,
          min_score: minScore,
          sort: sortBy,
          search: submittedSearch,
          watchlist_only: showOnlyWatchlist,
          page,
          page_size: pageSize,
        });

        if (cancelled) {
          return;
        }

        setProjects(response.items);
        setTotalProjects(response.total);
        setAvailableFilters(response.available_filters);
        setLanguageCatalog((current) =>
          [...new Set([...current, ...(response.available_filters.languages || [])])].sort((left, right) =>
            left.localeCompare(right, "pt-BR")
          )
        );
        setFreshness(response.freshness || null);
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
          setProjects([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingList(false);
        }
      }
    }

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, [
    category,
    insight,
    minScore,
    page,
    pageSize,
    selectedLanguages,
    showOnlyWatchlist,
    sortBy,
    submittedSearch,
    watchlistKey,
  ]);

  useEffect(() => {
    setPage(1);
  }, [category, insight, minScore, pageSize, selectedLanguages, showOnlyWatchlist, sortBy, submittedSearch]);

  useEffect(() => {
    if (!projects.length) {
      setSelectedId(null);
      setIsDetailOpen(false);
      return;
    }

    if (!projects.some((project) => project.id === selectedId)) {
      setSelectedId(projects[0].id);
      setIsDetailOpen(false);
    }
  }, [projects, selectedId]);

  useEffect(() => {
    let cancelled = false;

    if (!selectedId) {
      setDetailProject(null);
      return;
    }

    setIsLoadingDetail(true);

    async function loadProjectDetail() {
      try {
        const response = await fetchProject(selectedId);
        if (!cancelled) {
          setDetailProject(response);
          setFreshness(response.freshness || null);
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
          setDetailProject(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDetail(false);
        }
      }
    }

    loadProjectDetail();

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  useEffect(() => {
    if (!isDetailOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsDetailOpen(false);
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDetailOpen]);

  const statCards = useMemo(() => {
    if (!stats) {
      return [];
    }

    return [
      {
        label: "Repositorios avaliados",
        value: stats.repositories_total,
        note: "Base local pronta para virar ingestao real da API do GitHub.",
      },
      {
        label: "Analisar esta semana",
        value: stats.high_priority_total,
        note: "Projetos com sinais mais fortes de tracao, atividade e potencial comercial.",
      },
      {
        label: "Radar de oportunidade",
        value: stats.opportunities_total,
        note: "Projetos menores, mas com aceleracao relevante para o tamanho atual.",
      },
      {
        label: "Media de score",
        value: stats.average_score,
        note: `${stats.fastest_growing.full_name} lidera em crescimento recente com ${stats.fastest_growing.growth_30d}% em 30 dias.`,
      },
    ];
  }, [stats]);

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

  function clearAdvancedFilters() {
    setInsight("all");
    setSortBy("score");
    setMinScore(55);
    setSelectedLanguages([]);
    setShowOnlyWatchlist(false);
  }

  function handleSubmitSearch(event) {
    event.preventDefault();
    setSubmittedSearch(search.trim());
  }

  function handleToggleLanguage(language) {
    setSelectedLanguages((current) =>
      current.includes(language)
        ? current.filter((item) => item !== language)
        : [...current, language].sort((left, right) => left.localeCompare(right, "pt-BR"))
    );
  }

  function handleOpenDetail(projectId) {
    setSelectedId(projectId);
    setIsDetailOpen(true);
  }

  return (
    <div className="app page-shell">
      <div className="app__ambient app__ambient--a ambient ambient-a"></div>
      <div className="app__ambient app__ambient--b ambient ambient-b"></div>

      <header className="app__topbar topbar">
        <div>
          <p className="eyebrow">GitHub project radar</p>
          <h1>GitScope</h1>
        </div>
        <div className="app__topbar-meta topbar-meta">
          <span className={`status-pill pill pill--status ${freshness?.is_stale ? "is-stale pill--stale" : ""}`}>
            {freshness?.is_stale ? "Dados stale no banco" : "React + API local"}
          </span>
          <button
            className="ghost-button button button--ghost"
            type="button"
            onClick={() => setShowOnlyWatchlist((current) => !current)}
          >
            {showOnlyWatchlist ? "Ver radar completo" : "Ver watchlist"}
          </button>
        </div>
      </header>

      <main>
        <section className="hero hero--primary panel">
          <div className="hero__copy hero-copy">
            <p className="eyebrow">Radar de projetos de IA</p>
            <h2>Descubra projetos de IA promissores antes que eles fiquem obvios.</h2>
            <p className="hero__text hero-text">
              O dashboard agora prioriza apenas repositorios relacionados a IA,
              organizando o radar em subcategorias como agentes, RAG, devtools e
              infraestrutura.
            </p>
          </div>

          <div className="hero__highlights hero-highlights">
            <article className="hero__highlight highlight-card">
              <span className="hero__highlight-label highlight-label">Nicho atual</span>
              <strong>Apenas projetos relacionados a IA</strong>
              <p>Repositorios fora do escopo de IA saem do radar automaticamente.</p>
            </article>
            <article className="hero__highlight highlight-card">
              <span className="hero__highlight-label highlight-label">Subcategorias</span>
              <strong>Agentes, RAG, devtools e infra</strong>
              <p>O ranking agora tenta separar projetos de IA por tipo de solucao.</p>
            </article>
          </div>
        </section>

        <section className="stats stats-grid">
          {statCards.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        {error ? <section className="banner banner--error error-banner">{error}</section> : null}
        {freshness?.is_stale ? (
          <section className="banner banner--warning warning-banner">
            <strong>Radar em modo degradado.</strong> {freshness.message}
          </section>
        ) : null}

        <SearchBar
          search={search}
          onSearchChange={setSearch}
          onSubmitSearch={handleSubmitSearch}
          categories={categories}
          category={category}
          onCategoryChange={setCategory}
        />

        <section className="workspace">
          <FilterSidebar
            activeFilters={activeSidebarFilters}
            onClearFilters={clearAdvancedFilters}
            insights={insights}
            insight={insight}
            onInsightChange={setInsight}
            sortBy={sortBy}
            onSortChange={setSortBy}
            minScore={minScore}
            onMinScoreChange={setMinScore}
            showOnlyWatchlist={showOnlyWatchlist}
            onToggleWatchlist={() => setShowOnlyWatchlist((current) => !current)}
            languageOptions={languageOptions}
            selectedLanguages={selectedLanguages}
            onToggleLanguage={handleToggleLanguage}
            onClearLanguages={() => setSelectedLanguages([])}
          />

          <ProjectsBoard
            projects={projects}
            totalProjects={totalProjects}
            page={page}
            totalPages={totalPages}
            pageSize={pageSize}
            pageSizeOptions={pageSizeOptions}
            isLoading={isLoadingList}
            selectedId={selectedId}
            watchlist={watchlist}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onSelectProject={handleOpenDetail}
          />
        </section>

        <section className="method workspace__method panel">
          <div className="section-heading section-head">
            <div>
              <p className="eyebrow">Como o MVP pensa</p>
              <h3>Pipeline resumido</h3>
            </div>
          </div>

          <div className="pipeline pipeline-grid">
            <article className="pipeline__step pipeline-step">
              <span>1</span>
              <h4>Coleta</h4>
              <p>Busca repositorios por filtros basicos na API do GitHub.</p>
            </article>
            <article className="pipeline__step pipeline-step">
              <span>2</span>
              <h4>Extracao</h4>
              <p>Captura descricao, topicos, README, linguagem e atividade.</p>
            </article>
            <article className="pipeline__step pipeline-step">
              <span>3</span>
              <h4>Classificacao</h4>
              <p>Aplica regras por nicho com confianca e motivos rastreaveis.</p>
            </article>
            <article className="pipeline__step pipeline-step">
              <span>4</span>
              <h4>Decisao</h4>
              <p>Traduz sinais em score e insight acionavel para o time.</p>
            </article>
          </div>

          <div className="method__rules insight-rules">
            <div className="insight-rules__header">
              <p className="eyebrow">Regra de decisao</p>
              <h4>Como cada insight e definido</h4>
            </div>

            <div className="insight-rules__table-wrap">
              <table className="insight-rules__table">
                <thead>
                  <tr>
                    <th>Insight</th>
                    <th>Quando cai nessa faixa</th>
                    <th>Leitura pratica</th>
                  </tr>
                </thead>
                <tbody>
                  {insightRules.map((rule) => (
                    <tr key={rule.insight}>
                      <td>
                        <span className={`badge ${rule.tone}`}>{rule.insight}</span>
                      </td>
                      <td>{rule.criteria}</td>
                      <td>{rule.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {isDetailOpen ? (
        <div
          className="detail-modal"
          role="presentation"
          onClick={() => setIsDetailOpen(false)}
        >
          <div
            className="detail-modal__panel panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="detail-modal__header section-heading section-head">
              <div>
                <p className="eyebrow">Leitura contextual</p>
                <h3 id="detail-modal-title">Detalhes do projeto</h3>
              </div>
              <div className="detail-modal__header-actions">
                <span className="counter-chip pill pill--counter">
                  {detailProject ? detailProject.insight : "Carregando..."}
                </span>
                <button
                  className="ghost-button button button--ghost detail-modal__close"
                  type="button"
                  onClick={() => setIsDetailOpen(false)}
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="detail-modal__body">
              {isLoadingDetail && selectedId ? (
                <div className="detail-content empty-state">Carregando detalhes...</div>
              ) : (
                <DetailPanel
                  project={detailProject}
                  saved={detailProject ? watchlist.has(detailProject.id) : false}
                  onToggleWatchlist={(projectId, isSaved) =>
                    watchlistAction.toggle(projectId, isSaved)
                  }
                  isWatchlistPending={watchlistAction.isPending}
                  pendingProjectId={watchlistAction.pendingProjectId}
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
