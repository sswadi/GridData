import { COLUMN_DEFS } from './columnConfig.js';

// Exports whatever rows are currently visible (postfilter, postsort)
// so what you download matches exactly what you see on screen.
export function exportToCsv(rows, filename = 'employees.csv') {
  const header = COLUMN_DEFS.map(c => c.label).join(',');

  const body = rows.map(row =>
    COLUMN_DEFS.map(col => {
      const val = String(row[col.key] ?? '');
      // Wrap in quotes if value contains a comma or newline
      return val.includes(',') || val.includes('\n') ? `"${val}"` : val;
    }).join(',')
  );

  const csvBlob = new Blob([[header, ...body].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });

  const anchor = document.createElement('a');
  anchor.href   = URL.createObjectURL(csvBlob);
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}
