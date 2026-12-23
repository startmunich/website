// Build-time image pipeline (#442): writes WebP variants of every raster image
// in public/ to public/_img/, which the custom next/image loader
// (lib/image-loader.ts) points at. Nothing goes through Vercel's optimiser.
//
//   public/home/photo.jpg → public/_img/home/photo.jpg.{384,640,1080,1920,2560}.webp
//
// Variants never upscale: a width above the original gets the original size.
// Encodes are cached by content hash in .next/cache/images (Vercel keeps
// .next/cache between builds), so a build only encodes new or changed images.
// public/_img/ is gitignored and rebuilt from the cache on every run.
import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const variants = JSON.parse(await readFile(join(root, 'lib/image-variants.json'), 'utf8'));
const WIDTHS = [...variants.imageSizes, ...variants.deviceSizes].sort((a, b) => a - b);
const PUBLIC = join(root, 'public');
const OUT = join(PUBLIC, variants.outDir);
const CACHE = join(root, '.next/cache/images');
const RASTER = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);

// Photos at q80. PNGs are mostly artwork with lettering or logos (the RTSS
// hero used quality 100), so they get q90. Bump VERSION when settings change
// to invalidate the cache.
const VERSION = 1;
const quality = (ext) => (ext === '.png' ? 90 : 80);

/** All raster files under public/, skipping the output directory. */
async function findImages(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path !== OUT) found.push(...(await findImages(path)));
    } else if (RASTER.has(extname(entry.name).toLowerCase())) {
      found.push(path);
    }
  }
  return found;
}

/** Encodes every width of one image into the cache (once per content hash). */
async function encode(input, cacheDir, ext) {
  const image = sharp(input, { failOn: 'none' }).rotate();
  const meta = await image.metadata();
  // EXIF orientation 5–8 swaps the axes.
  const original = (meta.orientation ?? 1) >= 5 ? meta.height : meta.width;
  await mkdir(cacheDir, { recursive: true });
  let full;
  for (const width of WIDTHS) {
    const target = join(cacheDir, `${width}.webp`);
    if (width >= original && full) {
      await copyFile(full, target);
      continue;
    }
    await image
      .clone()
      .resize({ width: Math.min(width, original), withoutEnlargement: true })
      .webp({ quality: quality(ext), effort: 4 })
      .toFile(target);
    if (width >= original) full = target;
  }
  await writeFile(join(cacheDir, 'done'), '');
}

const started = Date.now();
const images = await findImages(PUBLIC);
await rm(OUT, { recursive: true, force: true });
await mkdir(CACHE, { recursive: true });

const used = new Set();
let encoded = 0;
const queue = [...images];
const workers = Math.max(1, Math.min(4, availableParallelism() - 1));
sharp.concurrency(Math.max(1, Math.floor(availableParallelism() / workers)));

await Promise.all(
  Array.from({ length: workers }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      const input = await readFile(file);
      const ext = extname(file).toLowerCase();
      const key = createHash('sha256')
        .update(`v${VERSION}:${WIDTHS.join(',')}:${quality(ext)}:`)
        .update(input)
        .digest('hex')
        .slice(0, 32);
      const cacheDir = join(CACHE, key);
      used.add(key);
      const cached = await readFile(join(cacheDir, 'done')).then(
        () => true,
        () => false,
      );
      if (!cached) {
        await rm(cacheDir, { recursive: true, force: true });
        await encode(input, cacheDir, ext);
        encoded++;
      }
      const rel = relative(PUBLIC, file);
      await mkdir(dirname(join(OUT, rel)), { recursive: true });
      for (const width of WIDTHS) {
        await copyFile(join(cacheDir, `${width}.webp`), join(OUT, `${rel}.${width}.webp`));
      }
    }
  }),
);

// Drop cache entries for images that no longer exist.
for (const key of await readdir(CACHE)) {
  if (!used.has(key)) await rm(join(CACHE, key), { recursive: true, force: true });
}

console.log(
  `images: ${images.length} in public/ → ${images.length * WIDTHS.length} WebP variants in public/${variants.outDir}/ ` +
    `(${encoded} encoded, ${images.length - encoded} cached) in ${((Date.now() - started) / 1000).toFixed(1)}s`,
);
