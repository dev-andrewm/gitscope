# Frontend Architecture Target

This document records the target decomposition for the GitScope frontend refactor.
Block 8 defines boundaries and shared modules before moving JSX and state orchestration.

## Current Problem

- `src/App.jsx` currently mixes:
  - root page composition
  - data fetching orchestration
  - filter derivation
  - modal/detail control
  - local UI components
  - static UI constants and helpers

## Immediate Result of Block 8

- static dashboard constants live outside `App.jsx`
- pure formatting helpers live outside `App.jsx`
- the target tree for the next refactor blocks is defined

## Target Tree

```text
src/
  components/
    filters/
      CategoryFilterMenu.jsx
      LanguageFilterPanel.jsx
    layout/
      FilterSidebar.jsx
      PaginationBar.jsx
      SearchBar.jsx
    projects/
      DetailPanel.jsx
      ProjectCard.jsx
  constants/
    dashboard.js
  hooks/
    useProjectDetail.js
    useProjectFilters.js
    useProjectsDashboard.js
    useWatchlistAction.js
  lib/
    api.js
  utils/
    formatters.js
  App.jsx
```

## Boundary Rules

- `App.jsx` should become a thin composition container.
- `components/` should render UI and keep only interaction-local state.
- `hooks/` should own async orchestration, derived filter state, and API coordination.
- `constants/` should hold static decision tables and UI options.
- `utils/` should hold pure helpers with no React dependency.

## Migration Order

1. Extract static values and pure helpers.
2. Move presentation components out of `App.jsx`.
3. Move async orchestration and derived state into dedicated hooks.
4. Re-run tests and build after each step.
