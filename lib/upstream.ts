import 'server-only';

import { unstable_cache } from 'next/cache';

/**
 * Shared resilience for every upstream read: the members platform, Sanity and Luma.
 *
 * Three things, each for a failure seen in production:
 *
 * 1. **A timeout per attempt** (`AbortSignal.timeout`), so a connect that hangs (the platform host
 *    answering `connect ETIMEDOUT`) fails in seconds instead of holding a render open.
 * 2. **One retry with backoff** for network errors, timeouts and 5xx/429 answers. Every read here
 *    is an idempotent GET (or a GROQ query), so retrying is safe; a 4xx other than 429 is not
 *    retried because asking again will not change the answer.
 * 3. **Last good data on failure** (`cachedRead`). Reads go through `unstable_cache` instead of
 *    the per-`fetch` data cache. When an entry is stale, both serve it and refresh in the
 *    background, but the `fetch` cache drops the request's `signal` for that background refresh
 *    (see `patch-fetch` in Next 15), so a hanging upstream kept the function alive for up to five
 *    minutes (`headers timeout after 300000`) and logged a bare `TypeError: fetch failed`. Inside
 *    `unstable_cache` the fetch runs uncached with our own timeout and retry, and a refresh that
 *    throws leaves the stale entry in place, so visitors keep the last good data.
 *
 * Failures are logged as one JSON line (`upstream_failure`) with the upstream, operation, attempts,
 * status and error code. URLs, headers and keys are never logged.
 */

/** Per-attempt budget. Two attempts plus backoff (~10.3 s worst case) match the old single 10 s wait. */
export const UPSTREAM_TIMEOUT_MS = 5_000;
/** One retry: enough to ride out a dropped connection, not enough to pile onto a sick upstream. */
export const UPSTREAM_RETRIES = 1;
const BACKOFF_BASE_MS = 250;

export type Upstream = 'platform' | 'sanity' | 'luma';

export class UpstreamError extends Error {
  readonly upstream: Upstream;
  readonly status?: number;
  readonly code?: string;
  readonly attempts: number;

  constructor(
    upstream: Upstream,
    message: string,
    { status, code, attempts = 1 }: { status?: number; code?: string; attempts?: number } = {},
  ) {
    super(message);
    this.name = 'UpstreamError';
    this.upstream = upstream;
    this.status = status;
    this.code = code;
    this.attempts = attempts;
  }
}

/** `true` for answers worth asking again: server errors and rate limiting. */
export function isRetryableStatus(status: number): boolean {
  return status >= 500 || status === 429;
}

/**
 * The most specific code an error carries: undici puts the socket error (`ETIMEDOUT`,
 * `UND_ERR_SOCKET`, …) on `cause`, an abort is a `TimeoutError`/`AbortError` DOMException, and the
 * Sanity client sets `statusCode` on HTTP errors.
 */
export function errorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const cause = (error as { cause?: unknown }).cause;
  const causeCode =
    cause && typeof cause === 'object' ? (cause as { code?: unknown }).code : undefined;
  if (typeof causeCode === 'string') return causeCode;
  const code = (error as { code?: unknown }).code;
  if (typeof code === 'string') return code;
  const name = (error as { name?: unknown }).name;
  return typeof name === 'string' ? name : undefined;
}

/** HTTP status on an error, when the thrower attached one (Sanity's `statusCode`, our `status`). */
function errorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const { status, statusCode } = error as { status?: unknown; statusCode?: unknown };
  if (typeof status === 'number') return status;
  if (typeof statusCode === 'number') return statusCode;
  return undefined;
}

/**
 * Network errors, timeouts and retryable statuses. A non-retryable `UpstreamError` (a 401, a
 * malformed body) is final.
 */
export function isRetryableError(error: unknown): boolean {
  const status = errorStatus(error);
  if (status !== undefined) return isRetryableStatus(status);
  if (error instanceof UpstreamError) return false;
  return true;
}

export function logUpstreamFailure(fields: {
  upstream: Upstream;
  op: string;
  attempts: number;
  durationMs: number;
  status?: number;
  code?: string;
  reason?: string;
}) {
  console.error(JSON.stringify({ event: 'upstream_failure', ...fields }));
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Exponential backoff with jitter: ~250 ms, then ~500 ms, … */
export function backoffMs(attempt: number, random: () => number = Math.random): number {
  const base = BACKOFF_BASE_MS * 2 ** (attempt - 1);
  return Math.round(base / 2 + random() * (base / 2));
}

/**
 * Runs `attempt` up to `retries + 1` times while it fails with a retryable error. Each attempt
 * gets a fresh timeout signal. Logs one `upstream_failure` line when it gives up, then throws an
 * `UpstreamError` (the original error stays on `cause`).
 */
export async function withRetry<T>(
  attempt: (signal: AbortSignal) => Promise<T>,
  {
    upstream,
    op,
    timeoutMs = UPSTREAM_TIMEOUT_MS,
    retries = UPSTREAM_RETRIES,
    signal,
  }: {
    upstream: Upstream;
    /** What is being read, for the log line. A path or query name, never a full URL with secrets. */
    op: string;
    timeoutMs?: number;
    retries?: number;
    /** An outer deadline shared across several calls. When set, it replaces the per-attempt timeout. */
    signal?: AbortSignal;
  },
): Promise<T> {
  const started = Date.now();
  let attempts = 0;
  for (;;) {
    attempts += 1;
    try {
      return await attempt(signal ?? AbortSignal.timeout(timeoutMs));
    } catch (error) {
      const canRetry = attempts <= retries && isRetryableError(error) && !signal?.aborted;
      if (canRetry) {
        await sleep(backoffMs(attempts));
        continue;
      }
      const status = errorStatus(error);
      const code = error instanceof UpstreamError ? error.code : errorCode(error);
      logUpstreamFailure({
        upstream,
        op,
        attempts,
        durationMs: Date.now() - started,
        status,
        code,
        reason: error instanceof UpstreamError ? error.message : undefined,
      });
      if (error instanceof UpstreamError) {
        throw new UpstreamError(upstream, error.message, { status, code, attempts });
      }
      throw new UpstreamError(upstream, `${upstream} ${op} failed`, { status, code, attempts });
    }
  }
}

/**
 * `fetch` a GET with timeout and retry. Resolves with any response whose status is not worth
 * retrying (2xx, and 4xx other than 429), so the caller can read an error body; throws an
 * `UpstreamError` after the retries are spent on network errors, timeouts or 5xx/429.
 *
 * The request is sent with `cache: 'no-store'`: caching belongs to `cachedRead` around it, and a
 * data-cache entry here would bring back the background refresh that ignores our timeout.
 */
export function fetchWithRetry(
  url: string,
  init: Omit<RequestInit, 'signal' | 'method' | 'cache'>,
  options: Parameters<typeof withRetry>[1],
): Promise<Response> {
  return withRetry(async (signal) => {
    const response = await fetch(url, { ...init, method: 'GET', cache: 'no-store', signal });
    if (isRetryableStatus(response.status)) {
      // Drain the body so the connection can be reused for the retry.
      await response.body?.cancel().catch(() => {});
      throw new UpstreamError(options.upstream, `HTTP ${response.status}`, {
        status: response.status,
      });
    }
    return response;
  }, options);
}

/**
 * Caches `read` in the Next data cache for `revalidate` seconds under `tags`, serving the stale
 * entry while a background refresh runs. If `read` throws, nothing is cached: a stale entry stays
 * and is served; with no entry at all the error reaches the caller, which degrades.
 *
 * `keyParts` must identify the read (path, query, params). Never put a secret in it: Next logs the
 * key when a background refresh fails.
 */
export function cachedRead<T>(
  read: () => Promise<T>,
  keyParts: string[],
  { revalidate, tags }: { revalidate: number; tags?: string[] },
): Promise<T> {
  return unstable_cache(read, ['upstream', ...keyParts], { revalidate, tags })();
}
