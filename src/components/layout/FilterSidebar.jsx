import { ActiveFilterChip } from "../filters/ActiveFilterChip.jsx";
import { LanguageFilterPanel } from "../filters/LanguageFilterPanel.jsx";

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
  return (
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
            onClick={onClearFilters}
            disabled={!activeFilters.length}
          >
            Limpar tudo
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
            onChange={(event) => onInsightChange(event.target.value)}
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
            onChange={(event) => onSortChange(event.target.value)}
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
            onChange={(event) => onMinScoreChange(Number(event.target.value))}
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
            onClick={onToggleWatchlist}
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
          onToggleLanguage={onToggleLanguage}
          onClearLanguages={onClearLanguages}
        />
      </div>
    </aside>
  );
}
