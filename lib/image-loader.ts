import type { ImageLoaderProps } from 'next/image';

import variants from './image-variants.json';

/**
 * The `next/image` loader (`images.loaderFile` in `next.config.js`). Vercel's
 * image optimiser is never used: its Hobby quota ran out (#442).
 *
 * - Local raster files in `public/` map to the WebP variants that
 *   `scripts/generate-images.mjs` writes at build time:
 *   `/home/photo.jpg` at 1080w → `/_img/home/photo.jpg.1080.webp`.
 * - Sanity CDN images are resized by Sanity itself (`w`, `auto=format`).
 * - SVG, GIF and other remote images are returned unchanged.
 *
 * `next dev` serves the original file (with a `?w=` Next.js expects), so the
 * dev server needs no generated files.
 */
const WIDTHS = [...variants.imageSizes, ...variants.deviceSizes].sort((a, b) => a - b);
const RASTER = /\.(jpe?g|png|webp|avif|tiff?)$/i;

/** The smallest generated width that covers `width`, or the largest one. */
export function variantWidth(width: number): number {
  return WIDTHS.find((candidate) => candidate >= width) ?? WIDTHS[WIDTHS.length - 1];
}

/** Maps a `next/image` request to a static URL: no on-demand optimisation. */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith('https://cdn.sanity.io/')) {
    const url = new URL(src);
    url.searchParams.set('w', String(width));
    url.searchParams.set('fit', 'max');
    url.searchParams.set('auto', 'format');
    if (quality) url.searchParams.set('q', String(quality));
    return url.toString();
  }

  const path = src.split(/[?#]/, 1)[0];
  if (!path.startsWith('/') || path.startsWith('//') || !RASTER.test(path)) return src;

  if (process.env.NODE_ENV === 'development') return `${path}?w=${width}`;
  return `/${variants.outDir}${path}.${variantWidth(width)}.webp`;
}
