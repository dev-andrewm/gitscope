import { CategoryFilterMenu } from "../filters/CategoryFilterMenu.jsx";
import { useI18n } from "../../i18n/i18n.jsx";

export function SearchBar({
  search,
  onSearchChange,
  onSubmitSearch,
  categories,
  category,
  onCategoryChange,
}) {
  const { t } = useI18n();

  return (
    <section className="search-bar panel">
      <form className="search-bar__group control-group" onSubmit={onSubmitSearch}>
        <label htmlFor="search-input">{t("projects.search.label")}</label>
        <div className="search-input-wrap">
          <input
            id="search-input"
            type="search"
            placeholder={t("projects.search.placeholder")}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <button
            className="search-input-wrap__button"
            type="submit"
            aria-label={t("projects.search.submit")}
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
          onSelect={onCategoryChange}
        />
      </div>
    </section>
  );
}
