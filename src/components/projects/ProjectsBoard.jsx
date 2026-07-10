import { PaginationBar } from "../layout/PaginationBar.jsx";
import { ProjectCard } from "./ProjectCard.jsx";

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
  return (
    <section className="workspace__board board panel">
      <div className="section-heading section-head">
        <div>
          <p className="eyebrow">Radar ativo</p>
          <h3>Projetos descobertos</h3>
        </div>
        <span className="counter-chip pill pill--counter">
          {totalProjects
            ? `${Math.min(totalProjects, (page - 1) * pageSize + 1)}-${Math.min(
                totalProjects,
                page * pageSize
              )} de ${totalProjects}`
            : "0 resultados"}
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
          <div className="empty-state">Carregando radar...</div>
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
          <div className="empty-state">
            Nenhum projeto bateu com os filtros atuais. Tente reduzir o score minimo
            ou limpar a busca.
          </div>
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
