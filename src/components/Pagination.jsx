import React from 'react';
import { useGrid } from '../context/GridContext.jsx';
import { PAGE_SIZE } from '../utils/constants.js';

export default function Pagination() {
  const { state, filteredSortedRows, totalPages, actions } = useGrid();
  const { currentPage: page } = state;

  const start = page * PAGE_SIZE + 1;
  const end   = Math.min((page + 1) * PAGE_SIZE, filteredSortedRows.length);

  // Build page number lists
  function buildPageList() {
    const delta = 2;
    const pages = new Set([0, totalPages - 1]);
    for (let i = page - delta; i <= page + delta; i++) {
      if (i >= 0 && i < totalPages) pages.add(i);
    }

    const sorted = [...pages].sort((a, b) => a - b);
    const result = [];
    let prev = null;
    for (const p of sorted) {
      if (prev !== null && p - prev > 1) result.push('…');
      result.push(p);
      prev = p;
    }
    return result;
  }

  return (
    <div className="pagination">
      <span className="pagination__info">
        {start.toLocaleString()}–{end.toLocaleString()} of {filteredSortedRows.length.toLocaleString()} rows
      </span>
      <div className="pagination__controls">
        <button className="page-btn" onClick={() => actions.goToPage(0)}          disabled={page === 0}>«</button>
        <button className="page-btn" onClick={() => actions.goToPage(page - 1)}   disabled={page === 0}>‹</button>
        {buildPageList().map((p, i) =>
          p === '…'
            ? <span key={`gap-${i}`} className="page-gap">…</span>
            : <button
                key={p}
                className={`page-btn ${p === page ? 'page-btn--active' : ''}`}
                onClick={() => actions.goToPage(p)}
              >{p + 1}</button>
        )}
        <button className="page-btn" onClick={() => actions.goToPage(page + 1)}        disabled={page >= totalPages - 1}>›</button>
        <button className="page-btn" onClick={() => actions.goToPage(totalPages - 1)}  disabled={page >= totalPages - 1}>»</button>
      </div>
    </div>
  );
}
