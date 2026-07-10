import { startTransition, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchProject,
  fetchProjects,
  fetchStats,
  fetchWatchlist,
} from "./lib/api";
import { useWatchlistAction } from "./hooks/useWatchlistAction.js";

const insightRules = [
  {
    insight: "Analisar esta semana",
    tone: "analisar",
    criteria: "Score total >= 78, comercial >= 70 e atualizado nos ultimos 7 dias.",
    summary: "Projeto forte, quente e com sinal comercial claro.",
  },
  {
    insight: "Monitorar",
    tone: "monitorar",
    criteria: "Estado padrao quando o repositorio nao dispara nenhuma regra extrema.",
    summary: "Vale acompanhar, mas ainda sem urgencia de analise.",
  },
  {
    insight: "Possivel oportunidade",
    tone: "oportunidade",
    criteria: "Crescimento em 30 dias >= 35 e score total >= 68.",
    summary: "Projeto acelerando e merecendo entrar no radar.",
  },
  {
    insight: "Ignorar por agora",
    tone: "ignorar",
    criteria: "Mais de 30 dias sem update ou atividade < 45.",
    summary: "Frio demais para priorizacao de curto prazo.",
  },
];

function formatCompact(value) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact" }).format(value);
}

function StatCard({ label, value, note }) {
  return (
    <article className="stats__card stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function ActiveFilterChip({ label, value, onClear }) {
  return (
    <button className="filter-chip" type="button" onClick={onClear}>
      <span>{label}: {value}</span>
      <span className="filter-chip__close">×</span>
    </button>
  );
}

function CategoryFilterMenu({ options, selectedValue, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const selectedLabel =
    selectedValue === "all"
      ? "Todas as categorias"
      : options.find((option) => option === selectedValue) || selectedValue;

  return (
    <div className="control-group">
      <label htmlFor="category-filter-trigger">Categoria</label>
      <div className="filter-menu" ref={menuRef}>
        <button
          id="category-filter-trigger"
          className={`filter-menu__trigger ${isOpen ? "is-open" : ""}`}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span>{selectedLabel}</span>
          <span className="filter-menu__caret" aria-hidden="true">
            ▾
          </span>
        </button>

        {isOpen ? (
          <div className="filter-menu__panel" role="listbox" aria-labelledby="category-filter-trigger">
            {options.map((option) => {
              const isSelected = option === selectedValue;
              const optionLabel = option === "all" ? "Todas as categorias" : option;

              return (
                <button
                  key={option}
                  className={`filter-menu__option ${isSelected ? "is-selected" : ""}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelect(option);
                    setIsOpen(false);
                  }}
                >
                  <span>{optionLabel}</span>
                  <span className="filter-menu__check" aria-hidden="true">
                    {isSelected ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function LanguageFilterPanel({ options, selectedValues, onToggleLanguage, onClearLanguages }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const visibleOptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return options;
    }

    return options.filter((option) => option.value.toLowerCase().includes(query));
  }, [options, search]);

  const selectedCount = selectedValues.length;
  const selectedSummary =
    selectedCount === 0
      ? "Todas"
      : selectedCount === 1
        ? selectedValues[0]
        : `${selectedCount} selecionadas`;

  return (
    <div className="filter-sidebar__block filter-sidebar__block--language">
      <div className="accordion-filter">
        <button
          className={`accordion-filter__trigger ${isOpen ? "is-open" : ""}`}
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span className="accordion-filter__heading">
            <span className="filter-sidebar__label">Linguagem</span>
            <span className="accordion-filter__summary">{selectedSummary}</span>
          </span>
          <span className="accordion-filter__caret" aria-hidden="true">
            ▾
          </span>
        </button>

        {isOpen ? (
          <div className="accordion-filter__panel">
            <div className="accordion-filter__toolbar">
              <input
                className="accordion-filter__search"
                type="search"
                placeholder="Buscar linguagem"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button
                className="ghost-button button button--ghost accordion-filter__clear"
                type="button"
                onClick={onClearLanguages}
                disabled={!selectedCount}
              >
                Limpar
              </button>
            </div>

            <div className="accordion-filter__options" role="group" aria-label="Filtrar por linguagem">
              {visibleOptions.length ? (
                visibleOptions.map((option) => {
                  const isSelected = selectedValues.includes(option.value);

                  return (
                    <label className="language-option" key={option.value}>
                      <span className="language-option__meta">
                        <span className="language-option__name">{option.value}</span>
                        <span className="language-option__count">{formatCompact(option.count)}</span>
                      </span>
                      <input
                        className="language-option__checkbox"
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleLanguage(option.value)}
                      />
                    </label>
                  );
                })
              ) : (
                <p className="filter-sidebar__hint">Nenhuma linguagem encontrada.</p>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ProjectCard({ project, active, saved, onSelect }) {
  return (
    <article
      className={`project-card radar-card ${active ? "is-active radar-card--active" : ""}`}
      onClick={() => onSelect(project.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(project.id);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div className="project-card__topline project-topline">
        <div>
          <h4>{project.repo_name}</h4>
          <p className="project-card__meta project-meta">
            {project.owner_login} · {project.category} · {project.language}
          </p>
        </div>
        <span className={`badge project-card__badge ${project.insight_tone}`}>
          {project.insight}
        </span>
      </div>

      <p className="project-card__meta project-meta">{project.description}</p>

      <div className="project-card__metrics metric-strip">
        <span className="tag pill pill--metric">score {project.metrics.score}</span>
        <span className="tag pill pill--metric">+{project.growth_30d}% 30d</span>
        <span className="tag pill pill--metric">{formatCompact(project.stars_count)} stars</span>
        <span className="tag pill pill--metric">{project.updated_days_ago}d desde update</span>
      </div>

      <div className="project-card__bottomline project-bottomline">
        <div className="project-card__topics metric-strip">
          {project.topics.slice(0, 3).map((topic) => (
            <span className="signal-chip project-card__topic" key={topic}>
              {topic}
            </span>
          ))}
        </div>
        <div className="project-card__actions card-actions">
          <a
            className="github-link button-link button-link--github"
            href={project.html_url}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            Abrir no GitHub
          </a>
          <div className="project-card__score-group metric-strip">
            <span className="score-pill score-pill--secondary project-card__score-pill">
              total {project.metrics.score}
            </span>
            <span className="score-pill project-card__score-pill">
              {saved ? "salvo" : `comercial ${project.metrics.commercial}`}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function DetailPanel({
  project,
  saved,
  onToggleWatchlist,
  isWatchlistPending,
  pendingProjectId,
}) {
  if (!project) {
    return (
      <div className="detail__content detail-content empty-state">
        Escolha um projeto na lista para ver score, sinais detectados e acao sugerida.
      </div>
    );
  }

  const isPending = isWatchlistPending && pendingProjectId === project.id;

  return (
    <div className="detail__content detail-content">
      <section className="detail__block detail-block">
        <div className="detail__headline detail-headline">
          <div>
            <p className="eyebrow">{project.category}</p>
            <h3>{project.repo_name}</h3>
            <p className="detail__summary detail-summary">{project.description}</p>
          </div>
          <span className={`badge detail__badge ${project.insight_tone}`}>{project.insight}</span>
        </div>
        <div className="detail__actions detail-actions">
          <div className="detail__metrics metric-strip">
            <span className="tag pill pill--metric">{project.owner_login}</span>
            <span className="tag pill pill--metric">
              {formatCompact(project.stars_count)} stars
            </span>
            <span className="tag pill pill--metric">
              confianca {Math.round(project.confidence * 100)}%
            </span>
          </div>
          <div className="detail__cta detail-cta-group">
            <a
              className="github-link github-link-strong button-link button-link--github-strong"
              href={project.html_url}
              target="_blank"
              rel="noreferrer"
            >
              Ver repositorio
            </a>
            <button
              className={`watch-button detail__watch-button ${saved ? "is-saved watch-button--saved" : ""}`}
              type="button"
              disabled={isPending}
              onClick={() => onToggleWatchlist(project.id, saved)}
            >
              {isPending
                ? saved
                  ? "Removendo..."
                  : "Salvando..."
                : saved
                  ? "Remover da watchlist"
                  : "Salvar na watchlist"}
            </button>
          </div>
        </div>
      </section>

      <section className="detail__grid detail-grid">
        <article className="detail__metric detail-metric">
          <span>Score total</span>
          <strong>{project.metrics.score}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>Tracao</span>
          <strong>{project.metrics.traction}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>Atividade</span>
          <strong>{project.metrics.activity}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>Potencial comercial</span>
          <strong>{project.metrics.commercial}</strong>
        </article>
      </section>

      <section className="detail__block detail-block">
        <h4>Por que apareceu</h4>
        <ul className="detail__list detail-list">
          {project.signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail__block detail-block">
        <h4>Insight acionavel</h4>
        <p className="detail__summary detail-summary">{project.insight_note}</p>
        <ul className="detail__list detail-list">
          {project.commercial_signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail__block detail-block">
        <h4>Riscos a validar</h4>
        <ul className="detail__list detail-list">
          {project.risks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function App() {
  const pageSizeOptions = [10, 20, 50];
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

        <section className="search-bar panel">
          <form className="search-bar__group control-group" onSubmit={handleSubmitSearch}>
            <label htmlFor="search-input">Buscar projeto</label>
            <div className="search-input-wrap">
              <input
                id="search-input"
                type="search"
                placeholder="Ex.: support, observability, shopify..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button
                className="search-input-wrap__button"
                type="submit"
                aria-label="Buscar projetos"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M10.5 4a6.5 6.5 0 1 0 4.03 11.6l4.43 4.44 1.41-1.42-4.43-4.43A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </div>
          </form>

          <div className="search-bar__group">
            <CategoryFilterMenu
              options={categories}
              selectedValue={category}
              onSelect={setCategory}
            />
          </div>
        </section>

        <section className="workspace">
          <aside className="filter-sidebar panel">
            <div className="filter-sidebar__section">
              <div className="section-heading section-head filter-sidebar__header">
                <div>
                  <p className="eyebrow">Filtros ativos</p>
                  <h3>Critérios aplicados</h3>
                </div>
                <button
                  className="ghost-button button button--ghost"
                  type="button"
                  onClick={clearAdvancedFilters}
                  disabled={!activeSidebarFilters.length}
                >
                  Limpar tudo
                </button>
              </div>

              <div className="filter-sidebar__chips">
                {activeSidebarFilters.length ? (
                  activeSidebarFilters.map((filter) => (
                    <ActiveFilterChip
                      key={filter.key}
                      label={filter.label}
                      value={filter.value}
                      onClear={filter.onClear}
                    />
                  ))
                ) : (
                  <p className="filter-sidebar__empty">
                    Nenhum filtro avancado ativo.
                  </p>
                )}
              </div>
            </div>

            <div className="filter-sidebar__section">
              <div className="filter-sidebar__block">
                <label htmlFor="action-filter">Insight</label>
                <select
                  id="action-filter"
                  value={insight}
                  onChange={(event) => setInsight(event.target.value)}
                >
                  {insights.map((item) => (
                    <option key={item} value={item}>
                      {item === "all" ? "Todos os insights" : item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-sidebar__block">
                <label htmlFor="sort-select">Ordenar por</label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                >
                  <option value="score">Maior score</option>
                  <option value="growth">Maior crescimento</option>
                  <option value="stars">Mais stars</option>
                  <option value="recent">Mais recente</option>
                </select>
              </div>

              <div className="filter-sidebar__block filter-sidebar__block--range">
                <label htmlFor="score-range">
                  Score minimo <span>{minScore}</span>
                </label>
                <input
                  id="score-range"
                  type="range"
                  min="40"
                  max="100"
                  value={minScore}
                  onChange={(event) => setMinScore(Number(event.target.value))}
                />
              </div>

              <div className="filter-sidebar__block filter-sidebar__block--toggle">
                <span className="filter-sidebar__label">Watchlist</span>
                <button
                  className={`toggle-switch ${showOnlyWatchlist ? "is-active" : ""}`}
                  type="button"
                  role="switch"
                  aria-checked={showOnlyWatchlist}
                  aria-label="Alternar filtro de watchlist"
                  onClick={() => setShowOnlyWatchlist((current) => !current)}
                >
                  <span className="toggle-switch__track" aria-hidden="true">
                    <span className="toggle-switch__thumb"></span>
                  </span>
                  <span className="toggle-switch__label">
                    {showOnlyWatchlist ? "Ativo" : "Desativado"}
                  </span>
                </button>
              </div>

              <LanguageFilterPanel
                options={languageOptions}
                selectedValues={selectedLanguages}
                onToggleLanguage={handleToggleLanguage}
                onClearLanguages={() => setSelectedLanguages([])}
              />
            </div>
          </aside>

          <section className="workspace__board board panel">
            <div className="section-heading section-head">
              <div>
                <p className="eyebrow">Radar ativo</p>
                <h3>Projetos descobertos</h3>
              </div>
              <span className="counter-chip pill pill--counter">
                {totalProjects
                  ? `${Math.min(totalProjects, (page - 1) * pageSize + 1)}-${Math.min(
                      totalProjects,
                      page * pageSize
                    )} de ${totalProjects}`
                  : "0 resultados"}
              </span>
            </div>

            <div className="pagination-bar pagination pagination-bar--top">
              <label className="pagination-size">
                <span>Por pagina</span>
                <select
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  disabled={isLoadingList}
                >
                  {pageSizeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="ghost-button button button--ghost"
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || isLoadingList}
              >
                Anterior
              </button>
              <span className="pagination-status">
                Pagina {page} de {totalPages}
              </span>
              <button
                className="ghost-button button button--ghost"
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page === totalPages || isLoadingList}
              >
                Proxima
              </button>
            </div>

            <div className="radar-list project-list">
              {isLoadingList ? (
                <div className="empty-state">Carregando radar...</div>
              ) : projects.length ? (
                projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    active={project.id === selectedId}
                    saved={watchlist.has(project.id)}
                    onSelect={handleOpenDetail}
                  />
                ))
              ) : (
                <div className="empty-state">
                  Nenhum projeto bateu com os filtros atuais. Tente reduzir o score minimo
                  ou limpar a busca.
                </div>
              )}
            </div>

            <div className="pagination-bar pagination pagination-bar--bottom">
              <label className="pagination-size">
                <span>Por pagina</span>
                <select
                  value={pageSize}
                  onChange={(event) => setPageSize(Number(event.target.value))}
                  disabled={isLoadingList}
                >
                  {pageSizeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="ghost-button button button--ghost"
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1 || isLoadingList}
              >
                Anterior
              </button>
              <span className="pagination-status">
                Pagina {page} de {totalPages}
              </span>
              <button
                className="ghost-button button button--ghost"
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page === totalPages || isLoadingList}
              >
                Proxima
              </button>
            </div>

          </section>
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
