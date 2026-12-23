import { describe, expect, it } from 'vitest';

import { lastRowSpans, spanRest } from '@/lib/grid';

describe('lastRowSpans', () => {
  it('spans the rest of a short last row at each breakpoint', () => {
    // 5 items: 2 columns leave 1 (span 2), 3 leave 2 (span 2), 6 leave 5 (span 2).
    expect(lastRowSpans(5, { base: 2, sm: 3, lg: 6 })).toEqual({
      base: 2,
      sm: 2,
      md: 2,
      lg: 2,
      xl: 2,
    });
  });

  it('keeps a full last row at span 1', () => {
    expect(lastRowSpans(6, { base: 2, sm: 3, lg: 6 })).toEqual({
      base: 1,
      sm: 1,
      md: 1,
      lg: 1,
      xl: 1,
    });
  });
});

describe('spanRest', () => {
  it('only styles the last item', () => {
    expect(spanRest(0, 5, { base: 2 })).toBeUndefined();
  });

  it('emits a class only where the span changes', () => {
    // 7 logos: 2 cols → span 2, 3 cols → span 3, 4 cols → span 2.
    expect(spanRest(6, 7, { base: 2, sm: 3, lg: 4 })).toBe(
      'col-span-2 sm:col-span-3 lg:col-span-2',
    );
    // 4 items in 2 and 4 columns fill every row.
    expect(spanRest(3, 4, { base: 2, lg: 4 })).toBeUndefined();
    // 3 items: 2 columns leave one (span 2), 3 columns are full again.
    expect(spanRest(2, 3, { base: 2, md: 3 })).toBe('col-span-2 md:col-span-1');
  });
});
