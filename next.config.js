/** @type {import('next').NextConfig} */
const { wgslTurbopackRule } = require('@vgpu/wgsl/next');

const imageVariants = require('./lib/image-variants.json');

const nextConfig = {
  // The vgpu flare shaders (`components/flare/*.wgsl`) need a loader on both
  // bundlers. Turbopack handles `next dev --turbopack` / `next build --turbopack`;
  // the `webpack` hook below covers the default webpack path that `pnpm dev` and
  // `pnpm build` use today. Keep the two in sync when bumping @vgpu/wgsl.
  //
  // `wgslTurbopackRule()` is vgpu 0.6's helper: it resolves the loader from its
  // own installation and folds a hash of the installed compiler into the loader
  // options, so a restored `.next/cache` cannot serve shaders emitted by an older
  // `@vgpu/wgsl`. A bare rule would need that cache cleared by hand on every bump.
  turbopack: {
    rules: {
      '*.wgsl': wgslTurbopackRule(),
    },
  },
  /** Adds the WGSL loader with shader minification outside development and returns the config. */
  webpack(config, { dev }) {
    config.module.rules.push({
      test: /\.wgsl$/,
      loader: require.resolve('@vgpu/wgsl/loader-webpack'),
      // Minified shaders ship smaller; the unminified form keeps error messages
      // and `--require-validation` diagnostics readable in development.
      options: { minify: !dev },
    });
    return config;
  },
  async headers() {
    return [
      {
        // Generated image variants. Their names aren't content-hashed (a
        // replaced photo keeps its URL), so cache for a day, not forever.
        source: '/_img/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/home',
        destination: '/',
        permanent: true,
      },
      {
        source: '/eventpage/rtsh',
        destination: 'https://app.hackleague.org/events/start?chapter=munich',
        permanent: false,
      },
      {
        source: '/start-goes-bay-area',
        destination: '/eventpage/bayarea',
        permanent: false,
      },
      {
        source: '/for-partners',
        destination: 'https://deals.startmunich.de',
        permanent: false,
      },
    ];
  },
  skipTrailingSlashRedirect: true,
  images: {
    // No on-demand optimisation (#442): Vercel's Hobby quota is 5K
    // transformations a month and ran out. `scripts/generate-images.mjs` writes
    // WebP variants of public/ at build time and `lib/image-loader.ts` points
    // next/image at them; Sanity resizes its own images. Both size lists come
    // from `lib/image-variants.json`, so every srcset width has a file.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    deviceSizes: imageVariants.deviceSizes,
    imageSizes: imageVariants.imageSizes,
    qualities: [75, 100],
    // Nothing may reach `/_next/image` any more. Empty pattern lists make the
    // optimiser reject every URL, so a stray optimiser link fails instead of
    // costing a transformation. The custom loader doesn't check hosts, so a
    // new remote image host needs no entry here.
    localPatterns: [],
    remotePatterns: [],
  },
};

module.exports = nextConfig;
