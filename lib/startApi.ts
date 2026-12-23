import 'server-only';

import { cachedRead, UpstreamError, withRetry } from './upstream';

/**
 * The one place this website talks to the members platform (`my.startmunich.de`).
 *
 * Board, members and events all read the same external API with the same API key, so the base
 * URL, the bearer header, the timeout and the ISR window live here rather than being re-spelled in
 * each caller. That is what makes `MEMBERS_PLATFORM_API_URL` mean what the README says it means:
 * point it at a local instance and *everything* follows, not just events.
 */

/** Mirrors the ISR window used elsewhere in the app (AGENTS.md: ISR is one hour everywhere). */
const PLATFORM_REVALIDATE_SECONDS = 3600;

export const DEFAULT_PLATFORM_URL = 'https://my.startmunich.de';

/**
 * Base URL without a trailing slash. Vercel and a local dev server both end up canonical here.
 */
export function platformBaseUrl(): string {
  return (process.env.MEMBERS_PLATFORM_API_URL || DEFAULT_PLATFORM_URL).replace(/\/+$/, '');
}

export class PlatformError extends UpstreamError {
  constructor(message: string, status: number) {
    super('platform', message, { status });
    this.name = 'PlatformError';
  }
}

/**
 * GET a member-platform endpoint, returning the parsed `{ data: [...] }` envelope.
 *
 * Returns `null` — never throws — when the key is missing or the call fails, so a caller can
 * degrade rather than take the page down; `null` always means "unavailable", never "empty", and
 * is logged server-side (status and the platform's error message, never the key). AGENTS.md asks
 * for exactly this: a missing token or an unreachable upstream must still render.
 *
 * Each attempt has a timeout and a failed connect or 5xx is retried once (`withRetry`). The result
 * is cached for an hour (`cachedRead`): when the platform cannot be reached, visitors get the last
 * good answer, and only a cold cache with a down platform degrades to `null`.
 *
 * `tags` lets a caller flush its reads on demand (`revalidateTag`) instead of waiting out the ISR
 * window — see `app/api/revalidate/members/route.ts`.
 */
export async function fetchFromPlatform<T>(
  path: string,
  { tags }: { tags?: string[] } = {},
): Promise<T[] | null> {
  const apiKey = process.env.STARTMUNICH_API_KEY;
  if (!apiKey) {
    warnMissingKeyOnce();
    return null;
  }

  const baseUrl = platformBaseUrl();
  try {
    // The key is part of the closure, never of the cache key: Next logs the key parts when a
    // background refresh fails.
    return await cachedRead(
      () => readPlatform<T>(baseUrl, path, apiKey),
      ['platform', baseUrl, path],
      {
        revalidate: PLATFORM_REVALIDATE_SECONDS,
        tags,
      },
    );
  } catch {
    // Already logged as one `upstream_failure` line by `readPlatform`.
    return null;
  }
}

/** One uncached read. Throws on any failure so a stale cache entry is kept instead. */
async function readPlatform<T>(baseUrl: string, path: string, apiKey: string): Promise<T[]> {
  return withRetry(
    async (signal) => {
      const response = await fetch(`${baseUrl}${path}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        cache: 'no-store',
        signal,
      });

      if (!response.ok) {
        // The platform answers errors as `{ error: "Invalid or revoked API key" }`: safe to log,
        // and it says which of key, scope or rate limit is wrong. Never log the key itself.
        const reason = await errorMessage(response);
        const hint =
          response.status === 401 || response.status === 403
            ? ' (check STARTMUNICH_API_KEY for this environment)'
            : '';
        throw new PlatformError(
          `${reason ?? (response.statusText || 'HTTP error')}${hint}`,
          response.status,
        );
      }

      const body = (await response.json()) as { data?: unknown };
      if (!Array.isArray(body.data)) {
        throw new UpstreamError('platform', 'answered without a data array', { code: 'BAD_BODY' });
      }
      return body.data as T[];
    },
    { upstream: 'platform', op: path.split('?')[0] },
  );
}

let warnedMissingKey = false;

/** Once per server instance: an unset key is a configuration problem, not a per-request one. */
function warnMissingKeyOnce() {
  if (warnedMissingKey) return;
  warnedMissingKey = true;
  console.warn(
    'STARTMUNICH_API_KEY is not set: members, boards and platform events are unavailable.',
  );
}

async function errorMessage(response: Response): Promise<string | undefined> {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === 'string' ? body.error.slice(0, 200) : undefined;
  } catch {
    return undefined;
  }
}
