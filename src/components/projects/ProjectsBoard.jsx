import { PaginationBar } from "../layout/PaginationBar.jsx";
import { ProjectCard } from "./ProjectCard.jsx";
import { useI18n } from "../../i18n/i18n.jsx";

export function ProjectsBoard({
  projects,
  totalProjects,
  page,
  totalPages,
  pageSize,
  pageSizeOptions,
  isLoading,
  selectedId,
  watchlist,
  onPageChange,
  onPageSizeChange,
  onSelectProject,
}) {
  const { t } = useI18n();
  const rangeStart = Math.min(totalProjects, (page - 1) * pageSize + 1);
  const rangeEnd = Math.min(totalProjects, page * pageSize);

  return (
    <section className="workspace__board board panel">
      <div className="section-heading section-head">
        <div>
          <p className="eyebrow">{t("projects.board.eyebrow")}</p>
          <h3>{t("projects.board.title")}</h3>
        </div>
        <span className="counter-chip pill pill--counter">
          {totalProjects
            ? t("projects.board.range", {
                start: rangeStart,
                end: rangeEnd,
                total: totalProjects,
              })
            : t("projects.board.zeroResults")}
        </span>
      </div>

      <PaginationBar
        page={page}
        totalPages={totalPages}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        isLoading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        position="top"
      />

      <div className="radar-list project-list">
        {isLoading ? (
          <div className="empty-state">{t("projects.board.loading")}</div>
        ) : projects.length ? (
          projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              active={project.id === selectedId}
              saved={watchlist.has(project.id)}
              onSelect={onSelectProject}
            />
          ))
        ) : (
          <div className="empty-state">{t("projects.board.empty")}</div>
        )}
      </div>

      <PaginationBar
        page={page}
        totalPages={totalPages}
        pageSize={pageSize}
        pageSizeOptions={pageSizeOptions}
        isLoading={isLoading}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        position="bottom"
      />
    </section>
  );
}
