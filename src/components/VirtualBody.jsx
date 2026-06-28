import React, { useCallback } from "react";
import { FixedSizeList } from "react-window";
import { useGrid } from "../context/GridContext.jsx";
import GridRow from "./GridRow.jsx";
import {
  ROW_HEIGHT_PX,
  VIEWPORT_PX,
  OVERSCAN_COUNT,
} from "../utils/constants.js";
import { TOTAL_TABLE_WIDTH } from "../utils/columnConfig.js";

export default function VirtualBody() {
  const { pageRows } = useGrid();

  const RowWrapper = useCallback(
    ({ index, style }) => {
      const row = pageRows[index];
      if (!row) return null;
      // style.width is set by react window override with full table width
      return (
        <GridRow row={row} style={{ ...style, width: TOTAL_TABLE_WIDTH }} />
      );
    },
    [pageRows],
  );

  return (
    <FixedSizeList
      height={VIEWPORT_PX}
      itemCount={pageRows.length}
      itemSize={ROW_HEIGHT_PX}
      width="100%"
      overscanCount={OVERSCAN_COUNT}
      className="virtual-list"
    >
      {RowWrapper}
    </FixedSizeList>
  );
}
