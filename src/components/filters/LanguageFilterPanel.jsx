import { useMemo, useState } from "react";

import { formatCompact } from "../../utils/formatters.js";

export function LanguageFilterPanel({ options, selectedValues, onToggleLanguage, onClearLanguages }) {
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
