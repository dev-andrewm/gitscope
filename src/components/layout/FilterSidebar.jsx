import { ActiveFilterChip } from "../filters/ActiveFilterChip.jsx";
import { LanguageFilterPanel } from "../filters/LanguageFilterPanel.jsx";
import { useI18n } from "../../i18n/i18n.jsx";
import { localizeInsight } from "../../i18n/project-labels.js";

export function FilterSidebar({
  activeFilters,
  onClearFilters,
  insights,
  insight,
  onInsightChange,
  sortBy,
  onSortChange,
  minScore,
  onMinScoreChange,
  showOnlyWatchlist,
  onToggleWatchlist,
  languageOptions,
  selectedLanguages,
  onToggleLanguage,
  onClearLanguages,
}) {
  const { t } = useI18n();

  return (
    <aside className="filter-sidebar panel">
      <div className="filter-sidebar__section">
        <div className="section-heading section-head filter-sidebar__header">
          <div>
            <p className="eyebrow">{t("projects.filters.active")}</p>
            <h3>{t("projects.filters.applied")}</h3>
          </div>
          <button
            className="ghost-button button button--ghost"
            type="button"
            onClick={onClearFilters}
            disabled={!activeFilters.length}
          >
            {t("projects.filters.clearAll")}
          </button>
        </div>

        <div className="filter-sidebar__chips">
          {activeFilters.length ? (
            activeFilters.map((filter) => (
              <ActiveFilterChip
                key={filter.key}
                label={filter.label}
                value={filter.value}
                onClear={filter.onClear}
              />
            ))
          ) : (
            <p className="filter-sidebar__empty">
              {t("projects.filters.noneActive")}
            </p>
          )}
        </div>
      </div>

      <div className="filter-sidebar__section">
        <div className="filter-sidebar__block">
          <label htmlFor="action-filter">{t("projects.filters.insight")}</label>
          <select
            id="action-filter"
            value={insight}
            onChange={(event) => onInsightChange(event.target.value)}
          >
            {insights.map((item) => (
              <option key={item} value={item}>
                {item === "all"
                  ? t("projects.filters.allInsights")
                  : localizeInsight(t, item)}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-sidebar__block">
          <label htmlFor="sort-select">{t("projects.filters.sortBy")}</label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="score">{t("projects.filters.sortScore")}</option>
            <option value="growth">{t("projects.filters.sortGrowth")}</option>
            <option value="stars">{t("projects.filters.sortStars")}</option>
            <option value="recent">{t("projects.filters.sortRecent")}</option>
          </select>
        </div>

        <div className="filter-sidebar__block filter-sidebar__block--range">
          <label htmlFor="score-range">
            {t("projects.filters.minScore")} <span>{minScore}</span>
          </label>
          <input
            id="score-range"
            type="range"
            min="40"
            max="100"
            value={minScore}
            onChange={(event) => onMinScoreChange(Number(event.target.value))}
          />
        </div>

        <div className="filter-sidebar__block filter-sidebar__block--toggle">
          <span className="filter-sidebar__label">{t("projects.filters.watchlist")}</span>
          <button
            className={`toggle-switch ${showOnlyWatchlist ? "is-active" : ""}`}
            type="button"
            role="switch"
            aria-checked={showOnlyWatchlist}
            aria-label={t("projects.filters.toggleWatchlist")}
            onClick={onToggleWatchlist}
          >
            <span className="toggle-switch__track" aria-hidden="true">
              <span className="toggle-switch__thumb"></span>
            </span>
            <span className="toggle-switch__label">
              {showOnlyWatchlist
                ? t("projects.filters.activeState")
                : t("projects.filters.inactiveState")}
            </span>
          </button>
        </div>

        <LanguageFilterPanel
          options={languageOptions}
          selectedValues={selectedLanguages}
          onToggleLanguage={onToggleLanguage}
          onClearLanguages={onClearLanguages}
        />
      </div>
    </aside>
  );
}
