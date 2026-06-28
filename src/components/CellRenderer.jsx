import React, { useRef, useEffect } from "react";
import { useGrid } from "../context/GridContext.jsx";

// Formats display values,
// score gets an inline progress bar, status gets a color chip.
function DisplayValue({ colKey, value }) {
  if (colKey === "salary") {
    return (
      <span className="cell-mono">
        ₹{Number(value).toLocaleString("en-IN")}
      </span>
    );
  }

  if (colKey === "score") {
    const colour =
      value >= 80
        ? "var(--green)"
        : value >= 65
          ? "var(--amber)"
          : "var(--red)";
    return (
      <div className="score-bar-wrap">
        <div className="score-bar-track">
          <div
            className="score-bar-fill"
            style={{ width: `${value}%`, background: colour }}
          />
        </div>
        <span className="score-label cell-mono">{value}%</span>
      </div>
    );
  }

  if (colKey === "status") {
    return (
      <span
        className={`status-chip status-chip--${value.toLowerCase().replace(" ", "-")}`}
      >
        {value}
      </span>
    );
  }

  if (colKey === "id") {
    return <span className="cell-mono cell-dim">#{value}</span>;
  }

  return <span className="cell-text">{value}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────

export default function CellRenderer({ col, row, isEditing }) {
  const { state, actions } = useGrid();
  const inputRef = useRef(null);

  // focus the first editable cell when a row enters edit mode
  useEffect(() => {
    if (isEditing && col.editable && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing, col.editable]);

  if (!isEditing || !col.editable) {
    return (
      <div className="cell-display">
        <DisplayValue colKey={col.key} value={row[col.key]} />
      </div>
    );
  }

  const draftValue = state.rowDraft?.[col.key] ?? row[col.key];

  return (
    <input
      ref={inputRef}
      className="cell-input"
      type={col.type === "number" ? "number" : "text"}
      value={draftValue}
      onChange={(e) => {
        const parsed =
          col.type === "number" ? Number(e.target.value) : e.target.value;
        actions.updateDraftField(col.key, parsed);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") actions.commitRow(row.id);
        if (e.key === "Escape") actions.discardDraft();
      }}
      aria-label={col.label}
    />
  );
}
