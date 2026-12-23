/**
 * Whether an image URL points at a remote host (Sanity CDN, Luma, members
 * platform object storage, ...). Callers pass the result as `unoptimized`, so
 * remote images are served straight from their origin at the URL they came
 * with. Local `/public` files go through the custom loader
 * (`lib/image-loader.ts`) to the WebP variants generated at build time.
 * Nothing uses Vercel's image optimiser (#442).
 */
export function isRemoteImage(url: string): boolean {
  return url.startsWith('http://') || url.startsWith('https://');
}
