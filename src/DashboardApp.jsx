import { useMemo } from "react";
import { FilterSidebar } from "./components/layout/FilterSidebar.jsx";
import { LanguageSelector } from "./components/i18n/LanguageSelector.jsx";
import { SearchBar } from "./components/layout/SearchBar.jsx";
import { DetailPanel } from "./components/projects/DetailPanel.jsx";
import { ProjectsBoard } from "./components/projects/ProjectsBoard.jsx";
import { StatCard } from "./components/stats/StatCard.jsx";
import { SyncStatus } from "./components/status/SyncStatus.jsx";
import { insightRules, pageSizeOptions } from "./constants/dashboard.js";
import { useProjectDetail } from "./hooks/useProjectDetail.js";
import { useProjectFilters } from "./hooks/useProjectFilters.js";
import { useProjectsDashboard } from "./hooks/useProjectsDashboard.js";
import { useI18n } from "./i18n/i18n.jsx";
import { localizeInsight } from "./i18n/project-labels.js";

export function DashboardApp({ user, onLogout, onDeleteAccount }) {
  const { t } = useI18n();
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

  async function handleDeleteAccount() {
    if (!window.confirm(t("dashboard.topbar.deleteAccountConfirmation"))) {
      return;
    }

    try {
      await onDeleteAccount(user?.email || "");
    } catch {
      window.alert(t("dashboard.topbar.deleteAccountFailed"));
    }
  }

  const statCards = useMemo(() => {
    if (!dashboard.stats) {
      return [];
    }

    return [
      {
        label: t("dashboard.stats.repositoriesLabel"),
        value: dashboard.stats.repositories_total,
        note: t("dashboard.stats.repositoriesNote"),
      },
      {
        label: t("dashboard.stats.priorityLabel"),
        value: dashboard.stats.high_priority_total,
        note: t("dashboard.stats.priorityNote"),
      },
      {
        label: t("dashboard.stats.opportunitiesLabel"),
        value: dashboard.stats.opportunities_total,
        note: t("dashboard.stats.opportunitiesNote"),
      },
      {
        label: t("dashboard.stats.averageLabel"),
        value: dashboard.stats.average_score,
        note: t("dashboard.stats.averageNote", {
          project: dashboard.stats.fastest_growing.full_name,
          growth: dashboard.stats.fastest_growing.growth_30d,
        }),
      },
    ];
  }, [dashboard.stats, t]);

  return (
    <div className="app page-shell">
      <div className="app__ambient app__ambient--a ambient ambient-a"></div>
      <div className="app__ambient app__ambient--b ambient ambient-b"></div>

      <header className="app__topbar topbar">
        <div>
          <p className="eyebrow">{t("dashboard.topbar.eyebrow")}</p>
          <h1>GitScope</h1>
        </div>
        <div className="app__topbar-meta topbar-meta">
          <LanguageSelector className="language-selector--topbar" />
          <SyncStatus freshness={dashboard.freshness} />
          <span className="status-pill pill auth-user-pill">{user?.email}</span>
          <button
            className="ghost-button button button--ghost"
            type="button"
            onClick={() => filters.setShowOnlyWatchlist((current) => !current)}
          >
            {filters.showOnlyWatchlist
              ? t("dashboard.topbar.showAll")
              : t("dashboard.topbar.showWatchlist")}
          </button>
          <button
            className="ghost-button button button--ghost"
            type="button"
            onClick={onLogout}
          >
            {t("dashboard.topbar.logout")}
          </button>
          <a className="privacy-link" href="/privacy.html" target="_blank" rel="noreferrer">
            {t("common.privacy")}
          </a>
          <button
            className="ghost-button ghost-button--danger button button--ghost"
            type="button"
            onClick={handleDeleteAccount}
          >
            {t("dashboard.topbar.deleteAccount")}
          </button>
        </div>
      </header>

      <main>
        <section className="hero hero--primary panel">
          <div className="hero__copy hero-copy">
            <p className="eyebrow">{t("dashboard.hero.eyebrow")}</p>
            <h2>{t("dashboard.hero.title")}</h2>
            <p className="hero__text hero-text">{t("dashboard.hero.description")}</p>
          </div>

          <div className="hero__highlights hero-highlights">
            <article className="hero__highlight highlight-card">
              <span className="hero__highlight-label highlight-label">
                {t("dashboard.hero.nicheLabel")}
              </span>
              <strong>{t("dashboard.hero.nicheTitle")}</strong>
              <p>{t("dashboard.hero.nicheDescription")}</p>
            </article>
            <article className="hero__highlight highlight-card">
              <span className="hero__highlight-label highlight-label">
                {t("dashboard.hero.categoriesLabel")}
              </span>
              <strong>{t("dashboard.hero.categoriesTitle")}</strong>
              <p>{t("dashboard.hero.categoriesDescription")}</p>
            </article>
          </div>
        </section>

        <section className="stats stats-grid">
          {statCards.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </section>

        {dashboard.error ? (
          <section className="banner banner--error error-banner">
            {t("dashboard.banners.loadError")}
          </section>
        ) : null}
        {dashboard.freshness?.is_stale ? (
          <section className="banner banner--warning warning-banner">
            <strong>{t("dashboard.banners.degradedTitle")}</strong>{" "}
            {t("dashboard.banners.degradedMessage")}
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
              <p className="eyebrow">{t("dashboard.method.eyebrow")}</p>
              <h3>{t("dashboard.method.title")}</h3>
            </div>
          </div>

          <div className="pipeline pipeline-grid">
            <article className="pipeline__step pipeline-step">
              <span>1</span>
              <h4>{t("dashboard.method.collectionTitle")}</h4>
              <p>{t("dashboard.method.collectionDescription")}</p>
            </article>
            <article className="pipeline__step pipeline-step">
              <span>2</span>
              <h4>{t("dashboard.method.extractionTitle")}</h4>
              <p>{t("dashboard.method.extractionDescription")}</p>
            </article>
            <article className="pipeline__step pipeline-step">
              <span>3</span>
              <h4>{t("dashboard.method.classificationTitle")}</h4>
              <p>{t("dashboard.method.classificationDescription")}</p>
            </article>
            <article className="pipeline__step pipeline-step">
              <span>4</span>
              <h4>{t("dashboard.method.decisionTitle")}</h4>
              <p>{t("dashboard.method.decisionDescription")}</p>
            </article>
          </div>

          <div className="method__rules insight-rules">
            <div className="insight-rules__header">
              <p className="eyebrow">{t("dashboard.method.rulesEyebrow")}</p>
              <h4>{t("dashboard.method.rulesTitle")}</h4>
            </div>

            <div className="insight-rules__table-wrap">
              <table className="insight-rules__table">
                <thead>
                  <tr>
                    <th>{t("dashboard.method.insightHeader")}</th>
                    <th>{t("dashboard.method.criteriaHeader")}</th>
                    <th>{t("dashboard.method.summaryHeader")}</th>
                  </tr>
                </thead>
                <tbody>
                  {insightRules.map((rule) => (
                    <tr key={rule.insight}>
                      <td>
                        <span className={`badge ${rule.tone}`}>
                          {t(`dashboard.method.insights.${rule.tone}.label`)}
                        </span>
                      </td>
                      <td>{t(`dashboard.method.insights.${rule.tone}.criteria`)}</td>
                      <td>{t(`dashboard.method.insights.${rule.tone}.summary`)}</td>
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
                <p className="eyebrow">{t("projects.modal.eyebrow")}</p>
                <h3 id="detail-modal-title">{t("projects.modal.title")}</h3>
              </div>
              <div className="detail-modal__header-actions">
                <span className="counter-chip pill pill--counter">
                  {detail.detailProject
                    ? localizeInsight(t, detail.detailProject.insight)
                    : t("projects.modal.loading")}
                </span>
                <button
                  className="ghost-button button button--ghost detail-modal__close"
                  type="button"
                  onClick={detail.closeDetail}
                >
                  {t("projects.modal.close")}
                </button>
              </div>
            </div>

            <div className="detail-modal__body">
              {detail.isLoadingDetail && detail.selectedId ? (
                <div className="detail-content empty-state">
                  {t("projects.modal.loadingDetails")}
                </div>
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
