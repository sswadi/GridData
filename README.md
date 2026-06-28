# GridData an Advanced Editable Data Table

A well structrued React data table built for 10k plus rows. Supports virtual scrolling, multi column sort, per column filters, inline editing with undo, CSV export, and unsaved change warnings.

---

## Stack

Framework: React 18

- Supports concurrent rendering for better UI responsiveness
- Provides powerful hooks for state and lifecycle management.
- Enables performance optimizations with features like memo, useMemo, and useCallback.

Bundler: Vite

- Extremely fast development server with nearinstant startup.
- Faster than Create React App.
- Lightweight and optimized production builds

Virtual Scrolling: react window (FixedSizeList)

- Renders only the visible rows, improving performance for large datasets
- Uses fixed row heights, allowing O(1) offset calculations.
- Reduces DOM nodes, memory usage, and rendering time

State Management: Context API + useReducer

- Centralized state management without introducing Redux
- Predictable state updates using reducer functions
- Reduces prop drilling while keeping the architecture simple.

Styling: Custom CSS with Design Tokens

- Keeps styling lightweight with no dependency on UI libraries.
- Uses reusable design tokens for consistent colors, spacing, and typography
- Easy to maintain, customize, and scale across the application

---

## Setup

```bash
npm install
npm run dev        # → http://localhost:5173
npm run build      # production build
```

---

## Project structure

```
src/
  components/
    DataGrid.jsx      # root shell which composes everything
    GridHeader.jsx    # sortable column headers
    GridRow.jsx       # memoised row (display + edit mode)
    CellRenderer.jsx  # single cell that displayz value or edit input
    VirtualBody.jsx   # reactwindow FixedSizeList wrapper
    Pagination.jsx    # page controls
    Toolbar.jsx       # filters, sort chips, export, mode toggle
  context/
    GridContext.jsx   # all state via useReducer + derived selectors
  hooks/
    useBeforeUnload.js  # warns on page leave when edits are unsaved
  utils/
    columnConfig.js   # single source of truth for column definitions
    generateData.js   # 10k employee dataset
    exportCsv.js      # download current view as CSV
    constants.js      # ROW_HEIGHT_PX, PAGE_SIZE, etc.
```

---

## Key decisions

### Virtual scrolling (react window)

Used `FixedSizeList` because all rows are the same height (48px). This lets the library compute scroll positions, no DOM measurement. Only aroyund 15 rows exist in the DOM at any time regardless of dataset size. `overscanCount` pre renders rows just outside the viewport for smooth scrolling.

### State management (Context + useReducer)

A single reducer owns all table state: edit draft, sort stack, column filters, dirty row tracking, undo snapshots. `useMemo` derives `filteredSortedRows` and `pageRows` so filtering and sorting are always consistent with no manual cache invalidation. `useCallback` on every action creator prevents unnecessary child re renders.

### Undo per row

On first edit, a clean snapshot of the row is stored in `originalRows`. Committing again overwrites the data but keeps the snapshot. Clicking Undo restores the snapshot and clears the dirty flag. Only one undo level per row sufficient for this use case.

### Column config as single source of truth

`columnConfig.js` drives headers, cell rendering, filter inputs and CSV export. Adding a new column is one line in that file nothing else changes.

### Pagination as genuine fallback

The view mode toggle switches between `FixedSizeList` (virtual) and a plain `.map()` over a sliced array (pagination). Both use the same `filteredSortedRows` derived value so behaviour is identical.

---

## Known limitations

- So Filtering is client sside fine for 10k rows, would need server side pagination for 1M plus
- Single undo level per row (not a stack)
- No column resizing (fixed widths in `columnConfig.js`)
- No row selection or bulk edit
- Horizontal scroll header sync relies on shared wrappers works but not pinned independently
