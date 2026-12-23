import { describe, expect, it } from 'vitest';

import imageLoader, { variantWidth } from '@/lib/image-loader';

const load = (src: string, width: number, quality?: number) => imageLoader({ src, width, quality });

describe('imageLoader', () => {
  it('maps local raster images to the nearest generated WebP variant', () => {
    expect(load('/home/photo.jpg', 640)).toBe('/_img/home/photo.jpg.640.webp');
    expect(load('/home/photo.jpg', 750)).toBe('/_img/home/photo.jpg.1080.webp');
    expect(load('/eventpage/rtss/hero-mobile.png', 48)).toBe(
      '/_img/eventpage/rtss/hero-mobile.png.384.webp',
    );
    expect(load('/a/b.webp?v=2', 3840)).toBe('/_img/a/b.webp.2560.webp');
  });

  it('never returns an optimiser URL', () => {
    for (const width of [16, 384, 640, 828, 1080, 1200, 1920, 2048, 3840]) {
      expect(load('/home/photo.jpg', width)).not.toContain('/_next/image');
    }
  });

  it('leaves SVGs, GIFs and non-Sanity remote images untouched', () => {
    expect(load('/start-munich-icon.svg', 640)).toBe('/start-munich-icon.svg');
    expect(load('/anim.gif', 640)).toBe('/anim.gif');
    expect(load('https://images.lumacdn.com/x.jpg', 640)).toBe('https://images.lumacdn.com/x.jpg');
  });

  it('sizes Sanity images with Sanity’s own parameters', () => {
    const url = new URL(
      load('https://cdn.sanity.io/images/p/d/abc-100x100.jpg?rect=0,0,50,50', 1080, 75),
    );
    expect(url.searchParams.get('w')).toBe('1080');
    expect(url.searchParams.get('auto')).toBe('format');
    expect(url.searchParams.get('fit')).toBe('max');
    expect(url.searchParams.get('q')).toBe('75');
    expect(url.searchParams.get('rect')).toBe('0,0,50,50');
  });

  it('rounds widths up to a generated size', () => {
    expect(variantWidth(1)).toBe(384);
    expect(variantWidth(1081)).toBe(1920);
    expect(variantWidth(9999)).toBe(2560);
  });
});
