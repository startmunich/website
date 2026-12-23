/**
 * The single Sanity entry point for the website.
 *
 * Reads the public `production` dataset through the CDN — the content the site
 * renders (startups, partners, network companies, news) is all public, so no
 * server token is involved and nothing sensitive lives here.
 *
 * `import 'server-only'` keeps this out of the client bundle: the GROQ queries
 * in `sanity/queries.ts` are server-side data fetching, and the client components
 * receive already-normalised props.
 */
import 'server-only';

import { createClient } from 'next-sanity';

import { cachedRead, UPSTREAM_TIMEOUT_MS, withRetry } from '@/lib/upstream';

export const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'j77hk8qc';
export const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';

/**
 * Dated API version — an undated `vX` can change behaviour under you.
 * Must stay in sync with `sanity/queries.ts` and the CMS `sanity.cli.ts`.
 */
export const SANITY_API_VERSION = '2025-02-19';

export const client = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: SANITY_API_VERSION,
  useCdn: true,
  // The client's default is five minutes. Every read below degrades to empty on failure, so a
  // stalled Sanity request should fail fast rather than hold a request-time render open.
  timeout: UPSTREAM_TIMEOUT_MS,
  // Retries are `withRetry`'s job (one, with backoff, logged once). The client's own default of
  // five retries would multiply the timeout above.
  maxRetries: 0,
});

/** ISR window for CMS reads, in seconds. */
const REVALIDATE_SECONDS = 3600;

/** The document types this site reads. Used as the cache tag for each query. */
export type SanityContentType =
  'startup' | 'partner' | 'networkCompany' | 'newsItem' | 'post' | 'author' | 'memberStory';

/**
 * Fetch CMS content, tagged by document type so `/api/revalidate` can drop the
 * cache the moment an editor publishes.
 *
 * The read is cached with `cachedRead` (one-hour window, tag = document type)
 * rather than through the client's per-`fetch` data cache: a stale entry is
 * served while it refreshes, and a refresh that fails (Sanity unreachable,
 * timeout after one retry) keeps the last good result instead of logging a bare
 * `fetch failed` from a background request with no timeout.
 *
 * `revalidate` is kept alongside the tag rather than set to `false` (the stock
 * Sanity pattern). With `false`, a misconfigured or missing webhook means the
 * content is stale *forever*; keeping the one-hour window means a broken
 * webhook degrades to the behaviour we had before, instead of to nothing.
 *
 * Still throws when there is no cached result and Sanity cannot be read; every
 * caller catches that and degrades to empty.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  type,
}: {
  query: string;
  params?: Record<string, unknown>;
  /** Document type this query reads. Becomes the cache tag. */
  type: SanityContentType;
}): Promise<T> {
  return cachedRead(
    () =>
      withRetry((signal) => client.fetch<T>(query, params, { cache: 'no-store', signal }), {
        upstream: 'sanity',
        op: type,
      }),
    [
      'sanity',
      SANITY_PROJECT_ID,
      SANITY_DATASET,
      SANITY_API_VERSION,
      query,
      JSON.stringify(params),
    ],
    { revalidate: REVALIDATE_SECONDS, tags: [type] },
  );
}
