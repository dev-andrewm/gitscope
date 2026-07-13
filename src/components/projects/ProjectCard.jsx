import { formatCompact } from "../../utils/formatters.js";
import { useI18n } from "../../i18n/i18n.jsx";
import { localizeCategory, localizeInsight } from "../../i18n/project-labels.js";

export function ProjectCard({ project, active, saved, onSelect }) {
  const { locale, t } = useI18n();

  return (
    <article
      className={`project-card radar-card ${active ? "is-active radar-card--active" : ""}`}
      onClick={() => onSelect(project.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(project.id);
        }
      }}
      role="button"
      tabIndex={0}
    >
      <div className="project-card__topline project-topline">
        <div>
          <h4>{project.repo_name}</h4>
          <p className="project-card__meta project-meta">
            {project.owner_login} · {localizeCategory(t, project.category)} ·{" "}
            {project.language}
          </p>
        </div>
        <span className={`badge project-card__badge ${project.insight_tone}`}>
          {localizeInsight(t, project.insight)}
        </span>
      </div>

      <p className="project-card__meta project-meta">{project.description}</p>

      <div className="project-card__metrics metric-strip">
        <span className="tag pill pill--metric">
          {t("projects.card.score", { score: project.metrics.score })}
        </span>
        <span className="tag pill pill--metric">
          {t("projects.card.growth", { growth: project.growth_30d })}
        </span>
        <span className="tag pill pill--metric">
          {t("projects.card.stars", {
            count: formatCompact(project.stars_count, locale),
          })}
        </span>
        <span className="tag pill pill--metric">
          {t("projects.card.updated", { days: project.updated_days_ago })}
        </span>
      </div>

      <div className="project-card__bottomline project-bottomline">
        <div className="project-card__topics metric-strip">
          {project.topics.slice(0, 3).map((topic) => (
            <span className="signal-chip project-card__topic" key={topic}>
              {topic}
            </span>
          ))}
        </div>
        <div className="project-card__actions card-actions">
          <a
            className="github-link button-link button-link--github"
            href={project.html_url}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => event.stopPropagation()}
          >
            {t("projects.card.openGitHub")}
          </a>
          <div className="project-card__score-group metric-strip">
            <span className="score-pill score-pill--secondary project-card__score-pill">
              {t("projects.card.total", { score: project.metrics.score })}
            </span>
            <span className="score-pill project-card__score-pill">
              {saved
                ? t("projects.card.saved")
                : t("projects.card.commercial", {
                    score: project.metrics.commercial,
                  })}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
