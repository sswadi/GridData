import React from "react";
import { useGrid } from "../context/GridContext.jsx";
import { COLUMN_DEFS } from "../utils/columnConfig.js";

export default function GridHeader() {
  const { state, actions } = useGrid();

  function getSortMeta(colKey) {
    const idx = state.sortStack.findIndex((s) => s.key === colKey);
    if (idx === -1) return null;
    return {
      dir: state.sortStack[idx].dir,
      rank: idx + 1,
      isMulti: state.sortStack.length > 1,
    };
  }

  function handleHeaderClick(colKey, e) {
    // Shiftplus click = append / toggle in multi sort stack
    // Plain click  = replace sort stack with this column only
    if (e.shiftKey) actions.pushSort(colKey);
    else actions.toggleSort(colKey);
  }

  return (
    <div className="g-thead">
      <div className="g-row g-row--header">
        {COLUMN_DEFS.map((col) => {
          const sort = getSortMeta(col.key);
          return (
            <div
              key={col.key}
              className={`g-th ${sort ? "g-th--sorted" : ""}`}
              style={{ width: col.width, minWidth: col.width }}
              onClick={(e) => handleHeaderClick(col.key, e)}
              title="Click to sort · Shift+click to multi-sort"
              role="columnheader"
              aria-sort={
                sort
                  ? sort.dir === "asc"
                    ? "ascending"
                    : "descending"
                  : "none"
              }
            >
              <span className="g-th__label">{col.label}</span>
              <span className="g-th__sort-icon">
                {sort ? (
                  <>
                    <span className="sort-arrow">
                      {sort.dir === "asc" ? "↑" : "↓"}
                    </span>
                    {sort.isMulti && (
                      <sup className="sort-rank">{sort.rank}</sup>
                    )}
                  </>
                ) : (
                  <span className="sort-idle">⇅</span>
                )}
              </span>
            </div>
          );
        })}
        {/* Actions column which not sortable */}
        <div
          className="g-th g-th--actions"
          style={{ width: 148, minWidth: 148 }}
        >
          Actions
        </div>
      </div>
    </div>
  );
}
