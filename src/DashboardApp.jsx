import { useMemo } from "react";
import { FilterSidebar } from "./components/layout/FilterSidebar.jsx";
import { LanguageSelector } from "./components/i18n/LanguageSelector.jsx";
import { SearchBar } from "./components/layout/SearchBar.jsx";
import { DetailPanel } from "./components/projects/DetailPanel.jsx";
import { ProjectsBoard } from "./components/projects/ProjectsBoard.jsx";
import { StatCard } from "./components/stats/StatCard.jsx";
import { insightRules, pageSizeOptions } from "./constants/dashboard.js";
import { useProjectDetail } from "./hooks/useProjectDetail.js";
import { useProjectFilters } from "./hooks/useProjectFilters.js";
import { useProjectsDashboard } from "./hooks/useProjectsDashboard.js";

export function DashboardApp({ user, onLogout }) {
  const filters = useProjectFilters();
  const dashboard = useProjectsDashboard({
    queryParams: filters.queryParams,
    applyAvailableFilters: filters.applyAvailableFilters,
  });
  const detail = useProjectDetail({
    projects: dashboard.projects,
    onFreshness: dashboard.setFreshness,
    onError: dashboard.setError,
  });
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(dashboard.totalProjects / filters.pageSize)),
    [dashboard.totalProjects, filters.pageSize]
  );

  const statCards = useMemo(() => {
    if (!dashboard.stats) {
      return [];
    }

    return [
      {
        label: "Repositorios avaliados",
        value: dashboard.stats.repositories_total,
        note: "Base local pronta para virar ingestao real da API do GitHub.",
      },
      {
        label: "Analisar esta semana",
        value: dashboard.stats.high_priority_total,
        note: "Projetos com sinais mais fortes de tracao, atividade e potencial comercial.",
      },
      {
        label: "Radar de oportunidade",
        value: dashboard.stats.opportunities_total,
        note: "Projetos menores, mas com aceleracao relevante para o tamanho atual.",
      },
      {
        label: "Media de score",
        value: dashboard.stats.average_score,
        note: `${dashboard.stats.fastest_growing.full_name} lidera em crescimento recente com ${dashboard.stats.fastest_growing.growth_30d}% em 30 dias.`,
      },
    ];
  }, [dashboard.stats]);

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
          <LanguageSelector className="language-selector--topbar" />
          <span className={`status-pill pill pill--status ${dashboard.freshness?.is_stale ? "is-stale pill--stale" : ""}`}>
            {dashboard.freshness?.is_stale ? "Dados stale no banco" : "React + API local"}
          </span>
          <span className="status-pill pill auth-user-pill">{user?.email}</span>
          <button
            className="ghost-button button button--ghost"
            type="button"
            onClick={() => filters.setShowOnlyWatchlist((current) => !current)}
          >
            {filters.showOnlyWatchlist ? "Ver radar completo" : "Ver watchlist"}
          </button>
          <button
            className="ghost-button button button--ghost"
            type="button"
            onClick={onLogout}
          >
            Sair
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

        {dashboard.error ? <section className="banner banner--error error-banner">{dashboard.error}</section> : null}
        {dashboard.freshness?.is_stale ? (
          <section className="banner banner--warning warning-banner">
            <strong>Radar em modo degradado.</strong> {dashboard.freshness.message}
          </section>
        ) : null}

        <SearchBar
          search={filters.search}
          onSearchChange={filters.setSearch}
          onSubmitSearch={filters.handleSubmitSearch}
          categories={filters.categories}
          category={filters.category}
          onCategoryChange={filters.setCategory}
        />

        <section className="workspace">
          <FilterSidebar
            activeFilters={filters.activeSidebarFilters}
            onClearFilters={filters.clearAdvancedFilters}
            insights={filters.insights}
            insight={filters.insight}
            onInsightChange={filters.setInsight}
            sortBy={filters.sortBy}
            onSortChange={filters.setSortBy}
            minScore={filters.minScore}
            onMinScoreChange={filters.setMinScore}
            showOnlyWatchlist={filters.showOnlyWatchlist}
            onToggleWatchlist={() => filters.setShowOnlyWatchlist((current) => !current)}
            languageOptions={filters.languageOptions}
            selectedLanguages={filters.selectedLanguages}
            onToggleLanguage={filters.handleToggleLanguage}
            onClearLanguages={() => filters.setSelectedLanguages([])}
          />

          <ProjectsBoard
            projects={dashboard.projects}
            totalProjects={dashboard.totalProjects}
            page={filters.page}
            totalPages={totalPages}
            pageSize={filters.pageSize}
            pageSizeOptions={pageSizeOptions}
            isLoading={dashboard.isLoadingList}
            selectedId={detail.selectedId}
            watchlist={dashboard.watchlist}
            onPageChange={filters.setPage}
            onPageSizeChange={filters.setPageSize}
            onSelectProject={detail.openDetail}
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

      {detail.isDetailOpen ? (
        <div
          className="detail-modal"
          role="presentation"
          onClick={detail.closeDetail}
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
                  {detail.detailProject ? detail.detailProject.insight : "Carregando..."}
                </span>
                <button
                  className="ghost-button button button--ghost detail-modal__close"
                  type="button"
                  onClick={detail.closeDetail}
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="detail-modal__body">
              {detail.isLoadingDetail && detail.selectedId ? (
                <div className="detail-content empty-state">Carregando detalhes...</div>
              ) : (
                <DetailPanel
                  project={detail.detailProject}
                  saved={detail.detailProject ? dashboard.watchlist.has(detail.detailProject.id) : false}
                  onToggleWatchlist={(projectId, isSaved) =>
                    dashboard.watchlistAction.toggle(projectId, isSaved)
                  }
                  isWatchlistPending={dashboard.watchlistAction.isPending}
                  pendingProjectId={dashboard.watchlistAction.pendingProjectId}
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
