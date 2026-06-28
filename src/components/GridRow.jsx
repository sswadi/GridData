import React, { memo } from "react";
import { useGrid } from "../context/GridContext.jsx";
import { COLUMN_DEFS } from "../utils/columnConfig.js";
import CellRenderer from "./CellRenderer.jsx";

// memo here ensures rows only rerenders when own data changes
// critical for smooth scrolling across 10k rows.
const GridRow = memo(function GridRow({ row, style }) {
  const { state, actions } = useGrid();

  const isEditing = state.activeRowId === row.id;
  const isDirty = !!state.dirtyRowIds[row.id];
  const canRevert = !!state.originalRows[row.id];

  return (
    <div
      className={[
        "g-row",
        isEditing ? "g-row--editing" : "",
        isDirty ? "g-row--dirty" : "",
      ].join(" ")}
      style={style}
      onDoubleClick={() => {
        if (!isEditing) actions.openEditor(row.id, { ...row });
      }}
      role="row"
    >
      {COLUMN_DEFS.map((col) => (
        <div
          key={col.key}
          className="g-td"
          style={{ width: col.width, minWidth: col.width }}
          role="cell"
        >
          <CellRenderer col={col} row={row} isEditing={isEditing} />
        </div>
      ))}

      {/* ── Row action buttons ─────────────────────────────────────────── */}
      <div className="g-td g-td--actions" style={{ width: 148, minWidth: 148 }}>
        {isEditing ? (
          <div className="row-btns">
            <button
              className="row-btn row-btn--save"
              onClick={() => actions.commitRow(row.id)}
              title="Save (Enter)"
            >
              ✓ Save
            </button>
            <button
              className="row-btn row-btn--cancel"
              onClick={actions.discardDraft}
              title="Cancel (Esc)"
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="row-btns">
            <button
              className="row-btn row-btn--edit"
              onClick={() => actions.openEditor(row.id, { ...row })}
              title="Edit row"
            >
              Edit
            </button>
            {canRevert && (
              <button
                className="row-btn row-btn--undo"
                onClick={() => actions.revertRow(row.id)}
                title="Undo all changes to this row"
              >
                ↩
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default GridRow;
