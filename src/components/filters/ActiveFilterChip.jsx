export function ActiveFilterChip({ label, value, onClear }) {
  return (
    <button className="filter-chip" type="button" onClick={onClear}>
      <span>{label}: {value}</span>
      <span className="filter-chip__close">×</span>
    </button>
  );
}
