import { useI18n } from "../../i18n/i18n.jsx";

export function PaginationBar({
  page,
  totalPages,
  pageSize,
  pageSizeOptions,
  isLoading,
  onPageChange,
  onPageSizeChange,
  position,
}) {
  const { t } = useI18n();

  return (
    <div className={`pagination-bar pagination pagination-bar--${position}`}>
      <label className="pagination-size">
        <span>{t("projects.pagination.perPage")}</span>
        <select
          value={pageSize}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          disabled={isLoading}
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
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1 || isLoading}
      >
        {t("projects.pagination.previous")}
      </button>
      <span className="pagination-status">
        {t("projects.pagination.status", { page, totalPages })}
      </span>
      <button
        className="ghost-button button button--ghost"
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages || isLoading}
      >
        {t("projects.pagination.next")}
      </button>
    </div>
  );
}
