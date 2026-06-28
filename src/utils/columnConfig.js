// Column definitions drive every part of the UI:
// headers, cells, filter inputs, CSV export, and edit form.
// Adding a new column = one entry here, nothing else to change.

export const COLUMN_DEFS = [
  { key: 'id',         label: 'ID',          type: 'number', width: 64,  editable: false },
  { key: 'name',       label: 'Name',        type: 'text',   width: 190, editable: true  },
  { key: 'email',      label: 'Email',       type: 'text',   width: 240, editable: true  },
  { key: 'department', label: 'Department',  type: 'text',   width: 150, editable: true  },
  { key: 'location',   label: 'Location',    type: 'text',   width: 130, editable: true  },
  { key: 'salary',     label: 'Salary (₹)',  type: 'number', width: 130, editable: true  },
  { key: 'age',        label: 'Age',         type: 'number', width: 72,  editable: true  },
  { key: 'experience', label: 'Exp (yrs)',   type: 'number', width: 100, editable: true  },
  { key: 'status',     label: 'Status',      type: 'text',   width: 120, editable: true  },
  { key: 'score',      label: 'Perf %',      type: 'number', width: 110, editable: true  },
];

// Total pixel width of all columns + actions column (148px)
export const TOTAL_TABLE_WIDTH =
  COLUMN_DEFS.reduce((sum, c) => sum + c.width, 0) + 148;
