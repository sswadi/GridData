import React from "react";
import { useGrid } from "../context/GridContext.jsx";
import { useBeforeUnload } from "../hooks/useBeforeUnload.js";
import Toolbar from "./Toolbar.jsx";
import GridHeader from "./GridHeader.jsx";
import GridRow from "./GridRow.jsx";
import VirtualBody from "./VirtualBody.jsx";
import Pagination from "./Pagination.jsx";

export default function DataGrid() {
  const { state, pageRows } = useGrid();
  const hasDirtyRows = Object.keys(state.dirtyRowIds).length > 0;

  // Warning before page unload if there are uncommitted edits
  useBeforeUnload(hasDirtyRows);

  return (
    <div className="datagrid-wrap">
      <Toolbar />

      <div className="datagrid">
        {/* Horizontal scroll wrapper keeps header and body in sync */}
        <div className="datagrid__scroll-x">
          <GridHeader />

          <div className="datagrid__body">
            {state.useVirtual ? (
              <VirtualBody />
            ) : (
              pageRows.map((row) => (
                <GridRow key={row.id} row={row} style={{}} />
              ))
            )}
          </div>
        </div>
      </div>

      {!state.useVirtual && <Pagination />}
    </div>
  );
}
