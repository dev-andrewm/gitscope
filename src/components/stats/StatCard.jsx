export function StatCard({ label, value, note }) {
  return (
    <article className="stats__card stat-card">
      <p>{label}</p>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}
