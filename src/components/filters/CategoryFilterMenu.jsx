import { useEffect, useRef, useState } from "react";

export function CategoryFilterMenu({ options, selectedValue, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const selectedLabel =
    selectedValue === "all"
      ? "Todas as categorias"
      : options.find((option) => option === selectedValue) || selectedValue;

  return (
    <div className="control-group">
      <label htmlFor="category-filter-trigger">Categoria</label>
      <div className="filter-menu" ref={menuRef}>
        <button
          id="category-filter-trigger"
          className={`filter-menu__trigger ${isOpen ? "is-open" : ""}`}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((current) => !current)}
        >
          <span>{selectedLabel}</span>
          <span className="filter-menu__caret" aria-hidden="true">
            ▾
          </span>
        </button>

        {isOpen ? (
          <div className="filter-menu__panel" role="listbox" aria-labelledby="category-filter-trigger">
            {options.map((option) => {
              const isSelected = option === selectedValue;
              const optionLabel = option === "all" ? "Todas as categorias" : option;

              return (
                <button
                  key={option}
                  className={`filter-menu__option ${isSelected ? "is-selected" : ""}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onSelect(option);
                    setIsOpen(false);
                  }}
                >
                  <span>{optionLabel}</span>
                  <span className="filter-menu__check" aria-hidden="true">
                    {isSelected ? "✓" : ""}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
