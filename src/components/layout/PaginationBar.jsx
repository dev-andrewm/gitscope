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
  return (
    <div className={`pagination-bar pagination pagination-bar--${position}`}>
      <label className="pagination-size">
        <span>Por pagina</span>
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
        Anterior
      </button>
      <span className="pagination-status">
        Pagina {page} de {totalPages}
      </span>
      <button
        className="ghost-button button button--ghost"
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages || isLoading}
      >
        Proxima
      </button>
    </div>
  );
}
