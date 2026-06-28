import React from 'react';
import { useGrid } from '../context/GridContext.jsx';
import { COLUMN_DEFS } from '../utils/columnConfig.js';

export default function FilterBar({ visible }) {
  const { state, actions } = useGrid();
  if (!visible) return null;

  const activeCount = Object.values(state.columnFilters).filter(Boolean).length;

  return (
    <div className="filter-bar">
      <div className="filter-bar__fields">
        {COLUMN_DEFS.filter(c => c.key !== 'id').map(col => (
          <div key={col.key} className="filter-field">
            <label className="filter-field__label">{col.label}</label>
            <input
              className="filter-field__input"
              type="text"
              placeholder={`Search…`}
              value={state.columnFilters[col.key] || ''}
              onChange={e => actions.setColumnFilter(col.key, e.target.value)}
            />
          </div>
        ))}
      </div>
      {activeCount > 0 && (
        <button className="btn btn--ghost filter-clear" onClick={actions.clearAllFilters}>
          Clear all filters
        </button>
      )}
    </div>
  );
}
