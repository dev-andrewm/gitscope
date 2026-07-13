import { formatCompact } from "../../utils/formatters.js";
import { useI18n } from "../../i18n/i18n.jsx";
import { localizeCategory, localizeInsight } from "../../i18n/project-labels.js";

export function DetailPanel({
  project,
  saved,
  onToggleWatchlist,
  isWatchlistPending,
  pendingProjectId,
}) {
  const { locale, t } = useI18n();

  if (!project) {
    return (
      <div className="detail__content detail-content empty-state">
        {t("projects.detail.chooseProject")}
      </div>
    );
  }

  const isPending = isWatchlistPending && pendingProjectId === project.id;

  return (
    <div className="detail__content detail-content">
      <section className="detail__block detail-block">
        <div className="detail__headline detail-headline">
          <div>
            <p className="eyebrow">{localizeCategory(t, project.category)}</p>
            <h3>{project.repo_name}</h3>
            <p className="detail__summary detail-summary">{project.description}</p>
          </div>
          <span className={`badge detail__badge ${project.insight_tone}`}>
            {localizeInsight(t, project.insight)}
          </span>
        </div>
        <div className="detail__actions detail-actions">
          <div className="detail__metrics metric-strip">
            <span className="tag pill pill--metric">{project.owner_login}</span>
            <span className="tag pill pill--metric">
              {t("projects.detail.stars", {
                count: formatCompact(project.stars_count, locale),
              })}
            </span>
            <span className="tag pill pill--metric">
              {t("projects.detail.confidence", {
                value: Math.round(project.confidence * 100),
              })}
            </span>
          </div>
          <div className="detail__cta detail-cta-group">
            <a
              className="github-link github-link-strong button-link button-link--github-strong"
              href={project.html_url}
              target="_blank"
              rel="noreferrer"
            >
              {t("projects.detail.viewRepository")}
            </a>
            <button
              className={`watch-button detail__watch-button ${saved ? "is-saved watch-button--saved" : ""}`}
              type="button"
              disabled={isPending}
              onClick={() => onToggleWatchlist(project.id, saved)}
            >
              {isPending
                ? saved
                  ? t("projects.detail.removing")
                  : t("projects.detail.saving")
                : saved
                  ? t("projects.detail.removeWatchlist")
                  : t("projects.detail.saveWatchlist")}
            </button>
          </div>
        </div>
      </section>

      <section className="detail__grid detail-grid">
        <article className="detail__metric detail-metric">
          <span>{t("projects.detail.totalScore")}</span>
          <strong>{project.metrics.score}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>{t("projects.detail.traction")}</span>
          <strong>{project.metrics.traction}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>{t("projects.detail.activity")}</span>
          <strong>{project.metrics.activity}</strong>
        </article>
        <article className="detail__metric detail-metric">
          <span>{t("projects.detail.commercialPotential")}</span>
          <strong>{project.metrics.commercial}</strong>
        </article>
      </section>

      <section className="detail__block detail-block">
        <h4>{t("projects.detail.whyAppeared")}</h4>
        <ul className="detail__list detail-list">
          {project.signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail__block detail-block">
        <h4>{t("projects.detail.actionableInsight")}</h4>
        <p className="detail__summary detail-summary">{project.insight_note}</p>
        <ul className="detail__list detail-list">
          {project.commercial_signals.map((signal) => (
            <li key={signal}>{signal}</li>
          ))}
        </ul>
      </section>

      <section className="detail__block detail-block">
        <h4>{t("projects.detail.risks")}</h4>
        <ul className="detail__list detail-list">
          {project.risks.map((risk) => (
            <li key={risk}>{risk}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
