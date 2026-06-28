// Central place for all tuneable constants.
// Keeping these out of components makes them easy to adjust
// without hunting through JSX files.

export const PAGE_SIZE      = 50;   // rows shown per page in pagination mode
export const ROW_HEIGHT_PX  = 48;   // fixed row height required by react window
export const VIEWPORT_PX    = 580;  // visible height of the virtual list
export const OVERSCAN_COUNT = 12;   // rows pre-rendered above/below viewport
export const DATASET_SIZE   = 10_000;
