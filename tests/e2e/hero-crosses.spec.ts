import { expect, test } from '@playwright/test';

import { gotoSettled } from './support';

// The hero guide crosses (START Munich UI grid-guides): each sits on its line
// intersection and nothing, the sticky site header above all, covers it. The
// registry's own browser test checks the painted pixels; this one checks the
// site's layout around them.

const pages = ['/members', '/member-network'];

for (const path of pages) {
  for (const width of [390, 1024, 1441]) {
    test(`${path} hero crosses are on their lines and uncovered at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await gotoSettled(page, path);
      const hero = page.locator('[data-slot="hero-centered"]').first();
      await expect(hero.locator('[data-slot="grid-guides-cross"]')).toHaveCount(4);

      const crosses = await hero.evaluate((section) => {
        const root = section.querySelector<HTMLElement>('[data-slot="grid-guides"]')!;
        const frame = root.getBoundingClientRect();
        const style = document.createElement('style');
        // Vercel previews overlay their toolbar (`vercel-live-feedback`) on the
        // viewport's bottom-right corner; production has none, so hide it.
        style.textContent =
          '[data-slot="grid-guides"], [data-slot="grid-guides"] * { pointer-events: auto !important; } vercel-live-feedback { display: none !important; }';
        document.head.append(style);
        const result = [
          ...root.querySelectorAll<HTMLElement>('[data-slot="grid-guides-cross"]'),
        ].map((cross) => {
          const r = cross.getBoundingClientRect();
          const corner = cross.dataset.corner ?? '';
          // The line pixel: the frame's outer 1px edge on that side.
          const lineX = corner.endsWith('left') ? frame.left : frame.right - 1;
          const lineY = corner.startsWith('top') ? frame.top : frame.bottom - 1;
          const cx = r.left + 0.5;
          const cy = r.top + 0.5;
          const tips: [number, number][] = [
            [cx, cy],
            [cx - 10, cy],
            [cx + 10, cy],
            [cx, cy - 10],
            [cx, cy + 10],
          ];
          const hits = tips.map(([x, y]) => {
            const el = document.elementFromPoint(x, y);
            if (!el) return 'outside the viewport';
            if (el.closest('[data-slot="grid-guides-cross"]')) return 'cross';
            return (el.closest('header') ?? el).outerHTML.slice(0, 60);
          });
          return { corner, dx: r.left - lineX, dy: r.top - lineY, size: r.width, hits };
        });
        style.remove();
        return result;
      });

      for (const cross of crosses) {
        expect(cross.size, `${cross.corner}: 1px centre`).toBe(1);
        expect({ dx: cross.dx, dy: cross.dy }, `${cross.corner}: on the lines`).toEqual({
          dx: 0,
          dy: 0,
        });
        expect(cross.hits, `${cross.corner}: nothing covers the cross`).toEqual(
          Array(5).fill('cross'),
        );
      }
    });
  }
}
