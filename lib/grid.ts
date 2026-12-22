/**
 * Ruled grids whose item count comes from data (logo walls, sponsor lists) must not end on
 * empty cells. `spanRest` lets the last item stretch over what is left of its row, at every
 * breakpoint where the grid has a different column count.
 */

export type GridBreakpoint = 'base' | 'sm' | 'md' | 'lg' | 'xl';
export type GridColumns = Partial<Record<GridBreakpoint, number>> & { base: number };

const BREAKPOINTS: GridBreakpoint[] = ['base', 'sm', 'md', 'lg', 'xl'];

// Literal class names, so Tailwind sees every one.
const SPAN: Record<GridBreakpoint, readonly string[]> = {
  base: ['', 'col-span-1', 'col-span-2', 'col-span-3', 'col-span-4', 'col-span-5', 'col-span-6'],
  sm: [
    '',
    'sm:col-span-1',
    'sm:col-span-2',
    'sm:col-span-3',
    'sm:col-span-4',
    'sm:col-span-5',
    'sm:col-span-6',
  ],
  md: [
    '',
    'md:col-span-1',
    'md:col-span-2',
    'md:col-span-3',
    'md:col-span-4',
    'md:col-span-5',
    'md:col-span-6',
  ],
  lg: [
    '',
    'lg:col-span-1',
    'lg:col-span-2',
    'lg:col-span-3',
    'lg:col-span-4',
    'lg:col-span-5',
    'lg:col-span-6',
  ],
  xl: [
    '',
    'xl:col-span-1',
    'xl:col-span-2',
    'xl:col-span-3',
    'xl:col-span-4',
    'xl:col-span-5',
    'xl:col-span-6',
  ],
};

/** How many columns the last item should span at each breakpoint (1 = a full last row). */
export function lastRowSpans(count: number, columns: GridColumns): Record<GridBreakpoint, number> {
  const spans = { base: 1, sm: 1, md: 1, lg: 1, xl: 1 };
  let cols = columns.base;
  for (const bp of BREAKPOINTS) {
    cols = columns[bp] ?? cols;
    const rest = count % cols;
    spans[bp] = rest === 0 ? 1 : cols - rest + 1;
  }
  return spans;
}

/**
 * Classes for item `index` of `count`: the last one spans the rest of its row. Only emits a
 * class where the span changes from the breakpoint below.
 */
export function spanRest(index: number, count: number, columns: GridColumns) {
  if (index !== count - 1 || count === 0) return undefined;
  const spans = lastRowSpans(count, columns);
  const classes: string[] = [];
  let previous = 1;
  for (const bp of BREAKPOINTS) {
    const span = Math.min(spans[bp], 6);
    if (span !== previous) classes.push(SPAN[bp][span]);
    previous = span;
  }
  return classes.join(' ') || undefined;
}
