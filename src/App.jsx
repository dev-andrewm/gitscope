import { startTransition, useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  addWatchlistItem,
  fetchProject,
  fetchProjects,
  fetchStats,
  fetchWatchlist,
  removeWatchlistItem,
} from "./lib/api";

function formatCompact(value) {
  return new Intl.NumberFormat("pt-BR", { notation: "compact" }).format(value);
}

function StatCard({ label, value, note }) {
  return (
    <article className="stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}

function ProjectCard({ project, active, saved, onSelect }) {
  return (
    <article
      className={`project-card ${active ? "is-active" : ""}`}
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
      <div className="project-topline">
        <div>
          <h4>{project.repo_name}</h4>
          <p className="project-meta">
            {project.owner_login} · {project.category} · {project.language}
          </p>
        </div>
        <span className={`badge ${project.insight_tone}`}>{project.insight}</span>
      </div>

      <p className="project-meta">{project.description}</p>

      <div className="metric-strip">
        <span className="tag">score {project.metrics.score}</span>
        <span className="tag">+{project.growth_30d}% 30d</span>
        <span className="tag">{formatCompact(project.stars_count)} stars</span>
        <span className="tag">{project.updated_days_ago}d desde update</span>
      </div>

      <div className="project-bottomline">
        <div className="metric-strip">
          {project.topics.slice(0, 3).map((topic) => (
            <span className="signal-chip" key={topic}>
              {topic}
            </span>
          ))}
        </div>
        <div className="card-actions">
          <a
            className="github-link"
            href={project.html_url}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            Abrir no GitHub
          </a>
          <span className="score-pill">{saved ? "salvo" : project.metrics.commercial}</span>
        </div>
      </div>
    </article>
  );
}

function DetailPanel({ project, saved, onToggleWatchlist }) {
  if (!project) {
    return (
      <div className="detail-content empty-state">
        Escolha um projeto na lista para ver score, sinais detectados e acao sugerida.
      </div>
    );
  }

  return (
    <div className="detail-content">
      <section className="detail-block">
        <div className="detail-headline">
          <div>
            <p className="eyebrow">{project.category}</p>
            <h3>{project.repo_name}</h3>
            <p className="detail-summary">{project.description}</p>
          </div>
          <span className={`badge ${project.insight_tone}`}>{project.insight}</span>
        </div>
        <div className="detail-actions">
          <div className="metric-strip">
            <span className="tag">{project.owner_login}</span>
            <span className="tag">confianca {Math.round(project.confidence * 100)}%</span>
          </div>
          <div className="detail-cta-group">
            <a
              className="github-link github-link-strong"
              href={project.html_url}
              target="_blank"
              rel="noreferrer"
            >
              Ver repositorio
            </a>
            <button
              className={`watch-button ${saved ? "is-saved" : ""}`}
              type="button"
              onClick={() => onToggleWatchlist(project.id)}
            >
              {saved ? "Remover da watchlist" : "Salvar na watchlist"}
            </button>
          </div>
        </div>
      </section>

      <section className="detail-grid">
        <article className="detail-metric">
          <span>Score total</span>
          <strong>{project.metrics.score}</strong>
        </article>
        <article className="detail-metric">
          <span>Tracao</span>
          <strong>{project.metrics.traction}</strong>
        </article>
        <article className="detail-metric">
          <span>Atividade</span>
          <strong>{project.metrics.activity}</strong>
        </article>
        <article className="detail-metric">
          <span>Potencial comercial</span>
          <strong>{project.metrics.commercial}</strong>
        </article>
      </section>

      <section className="detail-block">
        <h4>Por que apareceu</h4>
        <ul className="detail-list">
          {project.signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail-block">
        <h4>Insight acionavel</h4>
        <p className="detail-summary">{project.insight_note}</p>
        <ul className="detail-list">
          {project.commercial_signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail-block">
        <h4>Riscos a validar</h4>
        <ul className="detail-list">
          {project.risks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [insight, setInsight] = useState("all");
  const [sortBy, setSortBy] = useState("score");
  const [minScore, setMinScore] = useState(55);
  const [projects, setProjects] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalProjects, setTotalProjects] = useState(0);
  const [stats, setStats] = useState(null);
  const [detailProject, setDetailProject] = useState(null);
  const [watchlist, setWatchlist] = useState(new Set());
  const [availableFilters, setAvailableFilters] = useState({
    categories: [],
    insights: [],
  });
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [showOnlyWatchlist, setShowOnlyWatchlist] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const watchlistKey = useMemo(() => [...watchlist].sort().join("|"), [watchlist]);

  const categories = useMemo(
    () => ["all", ...availableFilters.categories],
    [availableFilters.categories]
  );
  const insights = useMemo(
    () => ["all", ...availableFilters.insights],
    [availableFilters.insights]
  );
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
          insight,
          min_score: minScore,
          sort: sortBy,
          search: deferredSearch,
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
  }, [category, deferredSearch, insight, minScore, page, pageSize, showOnlyWatchlist, sortBy, watchlistKey]);

  useEffect(() => {
    setPage(1);
  }, [category, deferredSearch, insight, minScore, showOnlyWatchlist, sortBy]);

  useEffect(() => {
    if (!projects.length) {
      setSelectedId(null);
      return;
    }

    if (!projects.some((project) => project.id === selectedId)) {
      setSelectedId(projects[0].id);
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

  async function handleToggleWatchlist(projectId) {
    const isSaved = watchlist.has(projectId);

    try {
      const response = isSaved
        ? await removeWatchlistItem(projectId)
        : await addWatchlistItem(projectId);

      startTransition(() => {
        const nextWatchlist = new Set(response.project_ids);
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
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="page-shell">
      <div className="ambient ambient-a"></div>
      <div className="ambient ambient-b"></div>

      <header className="topbar">
        <div>
          <p className="eyebrow">GitHub project radar</p>
          <h1>GitScope</h1>
        </div>
        <div className="topbar-meta">
          <span className="status-pill">React + API local</span>
          <button
            className="ghost-button"
            type="button"
            onClick={() => setShowOnlyWatchlist((current) => !current)}
          >
            {showOnlyWatchlist ? "Ver radar completo" : "Ver watchlist"}
          </button>
        </div>
      </header>

      <main>
        <section className="hero panel">
          <div className="hero-copy">
            <p className="eyebrow">Radar de projetos de IA</p>
            <h2>Descubra projetos de IA promissores antes que eles fiquem obvios.</h2>
            <p className="hero-text">
              O dashboard agora prioriza apenas repositorios relacionados a IA,
              organizando o radar em subcategorias como agentes, RAG, devtools e
              infraestrutura.
            </p>
          </div>

          <div className="hero-highlights">
            <article className="highlight-card">
              <span className="highlight-label">Nicho atual</span>
              <strong>Apenas projetos relacionados a IA</strong>
              <p>Repositorios fora do escopo de IA saem do radar automaticamente.</p>
            </article>
            <article className="highlight-card">
              <span className="highlight-label">Subcategorias</span>
              <strong>Agentes, RAG, devtools e infra</strong>
              <p>O ranking agora tenta separar projetos de IA por tipo de solucao.</p>
            </article>
          </div>
        </section>

        <section className="stats-grid">
          {statCards.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        {error ? <section className="error-banner">{error}</section> : null}

        <section className="controls panel">
          <div className="control-group search-group">
            <label htmlFor="search-input">Buscar projeto</label>
            <input
              id="search-input"
              type="search"
              placeholder="Ex.: support, observability, shopify..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="control-group">
            <label htmlFor="category-filter">Categoria</label>
            <select
              id="category-filter"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item === "all" ? "Todas as categorias" : item}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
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

          <div className="control-group">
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

          <div className="control-group range-group">
            <label htmlFor="score-range">
              Score minimo <span>{minScore}</span>
            </label>
            <input
              id="score-range"
              type="range"
              min="40"
              max="90"
              value={minScore}
              onChange={(event) => setMinScore(Number(event.target.value))}
            />
          </div>
        </section>

        <section className="workspace">
          <section className="board panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Radar ativo</p>
                <h3>Projetos descobertos</h3>
              </div>
              <span className="counter-chip">
                {totalProjects
                  ? `${Math.min(totalProjects, (page - 1) * pageSize + 1)}-${Math.min(
                      totalProjects,
                      page * pageSize
                    )} de ${totalProjects}`
                  : "0 resultados"}
              </span>
            </div>

            <div className="project-list">
              {isLoadingList ? (
                <div className="empty-state">Carregando radar...</div>
              ) : projects.length ? (
                projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    active={project.id === selectedId}
                    saved={watchlist.has(project.id)}
                    onSelect={setSelectedId}
                  />
                ))
              ) : (
                <div className="empty-state">
                  Nenhum projeto bateu com os filtros atuais. Tente reduzir o score minimo
                  ou limpar a busca.
                </div>
              )}
            </div>

            <div className="pagination-bar">
              <button
                className="ghost-button"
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
                className="ghost-button"
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page === totalPages || isLoadingList}
              >
                Proxima
              </button>
            </div>
          </section>

          <aside className="detail panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Leitura contextual</p>
                <h3>Detalhes do projeto</h3>
              </div>
              <span className="counter-chip">
                {detailProject ? detailProject.insight : "Selecione um projeto"}
              </span>
            </div>

            {isLoadingDetail && selectedId ? (
              <div className="detail-content empty-state">Carregando detalhes...</div>
            ) : (
              <DetailPanel
                project={detailProject}
                saved={detailProject ? watchlist.has(detailProject.id) : false}
                onToggleWatchlist={handleToggleWatchlist}
              />
            )}
          </aside>
        </section>

        <section className="method panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Como o MVP pensa</p>
              <h3>Pipeline resumido</h3>
            </div>
          </div>

          <div className="pipeline-grid">
            <article className="pipeline-step">
              <span>1</span>
              <h4>Coleta</h4>
              <p>Busca repositorios por filtros basicos na API do GitHub.</p>
            </article>
            <article className="pipeline-step">
              <span>2</span>
              <h4>Extracao</h4>
              <p>Captura descricao, topicos, README, linguagem e atividade.</p>
            </article>
            <article className="pipeline-step">
              <span>3</span>
              <h4>Classificacao</h4>
              <p>Aplica regras por nicho com confianca e motivos rastreaveis.</p>
            </article>
            <article className="pipeline-step">
              <span>4</span>
              <h4>Decisao</h4>
              <p>Traduz sinais em score e insight acionavel para o time.</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
