import { formatCompact } from "../../utils/formatters.js";

export function DetailPanel({
  project,
  saved,
  onToggleWatchlist,
  isWatchlistPending,
  pendingProjectId,
}) {
  if (!project) {
    return (
      <div className="detail__content detail-content empty-state">
        Escolha um projeto na lista para ver score, sinais detectados e acao sugerida.
      </div>
    );
  }

  const isPending = isWatchlistPending && pendingProjectId === project.id;

  return (
    <div className="detail__content detail-content">
      <section className="detail__block detail-block">
        <div className="detail__headline detail-headline">
          <div>
            <p className="eyebrow">{project.category}</p>
            <h3>{project.repo_name}</h3>
            <p className="detail__summary detail-summary">{project.description}</p>
          </div>
          <span className={`badge detail__badge ${project.insight_tone}`}>{project.insight}</span>
        </div>
        <div className="detail__actions detail-actions">
          <div className="detail__metrics metric-strip">
            <span className="tag pill pill--metric">{project.owner_login}</span>
            <span className="tag pill pill--metric">
              {formatCompact(project.stars_count)} stars
            </span>
            <span className="tag pill pill--metric">
              confianca {Math.round(project.confidence * 100)}%
            </span>
          </div>
          <div className="detail__cta detail-cta-group">
            <a
              className="github-link github-link-strong button-link button-link--github-strong"
              href={project.html_url}
              target="_blank"
              rel="noreferrer"
            >
              Ver repositorio
            </a>
            <button
              className={`watch-button detail__watch-button ${saved ? "is-saved watch-button--saved" : ""}`}
              type="button"
              disabled={isPending}
              onClick={() => onToggleWatchlist(project.id, saved)}
            >
              {isPending
                ? saved
                  ? "Removendo..."
                  : "Salvando..."
                : saved
                  ? "Remover da watchlist"
                  : "Salvar na watchlist"}
            </button>
          </div>
        </div>
      </section>

      <section className="detail__grid detail-grid">
        <article className="detail__metric detail-metric">
          <span>Score total</span>
          <strong>{project.metrics.score}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>Tracao</span>
          <strong>{project.metrics.traction}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>Atividade</span>
          <strong>{project.metrics.activity}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>Potencial comercial</span>
          <strong>{project.metrics.commercial}</strong>
        </article>
      </section>

      <section className="detail__block detail-block">
        <h4>Por que apareceu</h4>
        <ul className="detail__list detail-list">
          {project.signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail__block detail-block">
        <h4>Insight acionavel</h4>
        <p className="detail__summary detail-summary">{project.insight_note}</p>
        <ul className="detail__list detail-list">
          {project.commercial_signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail__block detail-block">
        <h4>Riscos a validar</h4>
        <ul className="detail__list detail-list">
          {project.risks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
