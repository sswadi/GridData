import React, {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useCallback,
} from "react";
import { generateEmployeeData } from "../utils/generateData.js";
import { PAGE_SIZE } from "../utils/constants.js";

const GridContext = createContext(null);

// Initial state ────────────────────────────────────────────────────────────
const initialState = {
  allRows: generateEmployeeData(), // full 10k dataset, never mutated by filter/sort
  rowDraft: null, // live edit buffer for active row
  activeRowId: null, // which row is currently open for editing
  originalRows: {}, // enables perrow undo
  dirtyRowIds: {}, // rows with unsaved changes
  columnFilters: {}, //  active filter values
  sortStack: [], //ordered multicolumn sort
  currentPage: 0,
  useVirtual: true, // true = reactwindow, false = pagination
};

//  Reducer ──────────────────────────────────────────────────────────────────
function gridReducer(state, action) {
  switch (action.type) {
    case "OPEN_ROW_EDITOR":
      return {
        ...state,
        activeRowId: action.rowId,
        rowDraft: { ...action.rowData },
      };

    case "UPDATE_DRAFT_FIELD":
      return {
        ...state,
        rowDraft: { ...state.rowDraft, [action.field]: action.value },
      };

    case "COMMIT_ROW": {
      // Persist the draft back into allRows.
      // Store original only on first edit so undo always goes back to clean state.
      const alreadyDirty = !!state.originalRows[action.rowId];
      const cleanSnapshot = state.allRows.find((r) => r.id === action.rowId);

      return {
        ...state,
        allRows: state.allRows.map((r) =>
          r.id === action.rowId ? { ...r, ...state.rowDraft } : r,
        ),
        activeRowId: null,
        rowDraft: null,
        dirtyRowIds: { ...state.dirtyRowIds, [action.rowId]: true },
        originalRows: alreadyDirty
          ? state.originalRows
          : { ...state.originalRows, [action.rowId]: cleanSnapshot },
      };
    }

    case "REVERT_ROW": {
      // Undo: restore the clean snapshot and clear dirty state
      const snapshot = state.originalRows[action.rowId];
      if (!snapshot) return { ...state, activeRowId: null, rowDraft: null };

      const cleanedDirty = { ...state.dirtyRowIds };
      const cleanedOriginal = { ...state.originalRows };
      delete cleanedDirty[action.rowId];
      delete cleanedOriginal[action.rowId];

      return {
        ...state,
        allRows: state.allRows.map((r) =>
          r.id === action.rowId ? snapshot : r,
        ),
        activeRowId: null,
        rowDraft: null,
        dirtyRowIds: cleanedDirty,
        originalRows: cleanedOriginal,
      };
    }

    case "DISCARD_DRAFT":
      return { ...state, activeRowId: null, rowDraft: null };

    // ── Sorting ────────────────────────────────────────────────────────────────

    case "TOGGLE_SORT": {
      // Plain click: replace entire sort stack with this column
      const existing = state.sortStack[0];
      const newDir =
        existing?.key === action.key && existing?.dir === "asc"
          ? "desc"
          : "asc";
      return {
        ...state,
        sortStack: [{ key: action.key, dir: newDir }],
        currentPage: 0,
      };
    }

    case "PUSH_SORT": {
      // Shift+click: append or toggle this column in the multisort stack
      const idx = state.sortStack.findIndex((s) => s.key === action.key);
      if (idx >= 0) {
        const updated = [...state.sortStack];
        updated[idx] = {
          key: action.key,
          dir: updated[idx].dir === "asc" ? "desc" : "asc",
        };
        return { ...state, sortStack: updated, currentPage: 0 };
      }
      return {
        ...state,
        sortStack: [...state.sortStack, { key: action.key, dir: "asc" }],
        currentPage: 0,
      };
    }

    case "CLEAR_SORT":
      return { ...state, sortStack: [], currentPage: 0 };

    // ── Filtering ─────────────────────────────────────────────────────────────

    case "SET_COLUMN_FILTER":
      return {
        ...state,
        columnFilters: { ...state.columnFilters, [action.field]: action.value },
        currentPage: 0,
      };

    case "CLEAR_ALL_FILTERS":
      return { ...state, columnFilters: {}, currentPage: 0 };

    // ── Navigation ────────────────────────────────────────────────────────────

    case "GO_TO_PAGE":
      return { ...state, currentPage: action.page };

    case "SET_VIEW_MODE":
      return { ...state, useVirtual: action.virtual };

    default:
      return state;
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function GridProvider({ children }) {
  const [state, dispatch] = useReducer(gridReducer, initialState);

  // Apply filters then sort memoised so it only recalculates when deps change
  const filteredSortedRows = useMemo(() => {
    let rows = [...state.allRows];

    // Filter: each active column filter must match (case insensitive substring)
    Object.entries(state.columnFilters).forEach(([field, query]) => {
      if (!query) return;
      rows = rows.filter((row) =>
        String(row[field]).toLowerCase().includes(query.toLowerCase()),
      );
    });

    // Multicolumn sort: walk the sort stack in order
    if (state.sortStack.length > 0) {
      rows.sort((a, b) => {
        for (const { key, dir } of state.sortStack) {
          const av = a[key],
            bv = b[key];
          const cmp =
            typeof av === "number"
              ? av - bv
              : String(av).localeCompare(String(bv));
          if (cmp !== 0) return dir === "asc" ? cmp : -cmp;
        }
        return 0;
      });
    }

    return rows;
  }, [state.allRows, state.columnFilters, state.sortStack]);

  // Slice for pagination mode
  const pageRows = useMemo(() => {
    if (state.useVirtual) return filteredSortedRows;
    const start = state.currentPage * PAGE_SIZE;
    return filteredSortedRows.slice(start, start + PAGE_SIZE);
  }, [filteredSortedRows, state.currentPage, state.useVirtual]);

  const totalPages = Math.ceil(filteredSortedRows.length / PAGE_SIZE);

  // Stable action creators useCallback prevents child rerenders
  const actions = {
    openEditor: useCallback(
      (rowId, rowData) => dispatch({ type: "OPEN_ROW_EDITOR", rowId, rowData }),
      [],
    ),
    updateDraftField: useCallback(
      (field, value) => dispatch({ type: "UPDATE_DRAFT_FIELD", field, value }),
      [],
    ),
    commitRow: useCallback(
      (rowId) => dispatch({ type: "COMMIT_ROW", rowId }),
      [],
    ),
    revertRow: useCallback(
      (rowId) => dispatch({ type: "REVERT_ROW", rowId }),
      [],
    ),
    discardDraft: useCallback(() => dispatch({ type: "DISCARD_DRAFT" }), []),
    toggleSort: useCallback(
      (key) => dispatch({ type: "TOGGLE_SORT", key }),
      [],
    ),
    pushSort: useCallback((key) => dispatch({ type: "PUSH_SORT", key }), []),
    clearSort: useCallback(() => dispatch({ type: "CLEAR_SORT" }), []),
    setColumnFilter: useCallback(
      (field, value) => dispatch({ type: "SET_COLUMN_FILTER", field, value }),
      [],
    ),
    clearAllFilters: useCallback(
      () => dispatch({ type: "CLEAR_ALL_FILTERS" }),
      [],
    ),
    goToPage: useCallback((page) => dispatch({ type: "GO_TO_PAGE", page }), []),
    setViewMode: useCallback(
      (virtual) => dispatch({ type: "SET_VIEW_MODE", virtual }),
      [],
    ),
  };

  return (
    <GridContext.Provider
      value={{ state, filteredSortedRows, pageRows, totalPages, actions }}
    >
      {children}
    </GridContext.Provider>
  );
}

export const useGrid = () => useContext(GridContext);
