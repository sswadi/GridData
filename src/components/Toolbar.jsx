import React, { useState } from "react";
import { useGrid } from "../context/GridContext.jsx";
import { exportToCsv } from "../utils/exportCsv.js";

export default function Toolbar() {
  const { state, filteredSortedRows, actions } = useGrid();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const dirtyCount = Object.keys(state.dirtyRowIds).length;
  const filterCount = Object.values(state.columnFilters).filter(Boolean).length;
  const isSorting = state.sortStack.length > 0;
  const isFiltered = filterCount > 0;

  return (
    <div className="toolbar">
      <div className="toolbar__top">
        {/* ── Brand ──────────────────────────────────────────────────── */}
        <div className="toolbar__brand">
          <span>
            Grid<em>Data</em>
          </span>
          <div className="toolbar__stats">
            <span className="stat-pill">
              {filteredSortedRows.length.toLocaleString()} rows
            </span>
            {isFiltered && (
              <span className="stat-pill stat-pill--blue">
                {filterCount} filter{filterCount > 1 ? "s" : ""} active
              </span>
            )}
            {dirtyCount > 0 && (
              <span className="stat-pill stat-pill--amber">
                {dirtyCount} unsaved
              </span>
            )}
          </div>
        </div>

        {/* ── Controls ───────────────────────────────────────────────── */}
        <div className="toolbar__controls">
          {/* Virtual / Paginate toggle */}
          <label
            className="view-toggle"
            title="Switch between virtual scroll and pagination"
          >
            <span
              className={
                state.useVirtual ? "toggle-label--active" : "toggle-label--dim"
              }
            >
              Virtual
            </span>
            <button
              className={`toggle-pill ${!state.useVirtual ? "toggle-pill--right" : ""}`}
              onClick={() => actions.setViewMode(!state.useVirtual)}
              aria-pressed={!state.useVirtual}
            >
              <span className="toggle-pill__knob" />
            </button>
            <span
              className={
                !state.useVirtual ? "toggle-label--active" : "toggle-label--dim"
              }
            >
              Pages
            </span>
          </label>

          {isSorting && (
            <button className="btn btn--ghost" onClick={actions.clearSort}>
              ✕ Clear sort
            </button>
          )}

          <button
            className="btn btn--primary"
            onClick={() => exportToCsv(filteredSortedRows)}
          >
            ↓ Export CSV
          </button>
        </div>
      </div>

      {/* Sort stack indicator */}
      {isSorting && (
        <div className="sort-chips">
          <span className="sort-chips__label">Sorted by</span>
          {state.sortStack.map((s, i) => (
            <span key={s.key} className="sort-chip">
              {i + 1}. {s.key} {s.dir === "asc" ? "↑" : "↓"}
            </span>
          ))}
        </div>
      )}

      {/* Filter panel (toggled) */}
      {filtersOpen && (
        <div className="filter-panel">
          <FilterInline />
        </div>
      )}
    </div>
  );
}

// Inline filter panel lives here to avoid a prop drilling chain
function FilterInline() {
  const { state, actions } = useGrid();
  // Import column defs inline to keep Toolbar selfcontained
  const { COLUMN_DEFS } = require("../utils/columnConfig.js");
  const hasFilters = Object.values(state.columnFilters).some(Boolean);

  return (
    <div className="filter-bar">
      <div className="filter-bar__fields">
        {COLUMN_DEFS.filter((c) => c.key !== "id").map((col) => (
          <div key={col.key} className="filter-field">
            <label className="filter-field__label">{col.label}</label>
            <input
              className="filter-field__input"
              type="text"
              placeholder="Search…"
              value={state.columnFilters[col.key] || ""}
              onChange={(e) => actions.setColumnFilter(col.key, e.target.value)}
            />
          </div>
        ))}
      </div>
      {hasFilters && (
        <button className="btn btn--ghost" onClick={actions.clearAllFilters}>
          Clear all
        </button>
      )}
    </div>
  );
}
