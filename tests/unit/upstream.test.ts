import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

/**
 * `lib/upstream.ts` is what keeps a slow or flaky upstream (the members platform host timing out,
 * Sanity dropping a connection) from breaking a page: a timeout per attempt, one retry for
 * transient failures, one structured log line, and the last good data from the cache.
 */

vi.mock('server-only', () => ({}));
const unstableCache = vi.fn(
  <T>(read: () => Promise<T>, _keyParts?: string[], _options?: unknown) => read,
);
vi.mock('next/cache', () => ({
  unstable_cache: <T>(read: () => Promise<T>, keyParts: string[], options: unknown) =>
    unstableCache(read, keyParts, options),
}));

const upstream = await import('@/lib/upstream');
const { UpstreamError, withRetry, fetchWithRetry, cachedRead, errorCode, backoffMs } = upstream;

let errorSpy: ReturnType<typeof vi.spyOn>;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  unstableCache.mockClear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const networkError = (code: string) =>
  Object.assign(new TypeError('fetch failed'), { cause: { code } });

describe('withRetry', () => {
  test('returns the first success without logging', async () => {
    const attempt = vi.fn(async () => 'ok');
    await expect(withRetry(attempt, { upstream: 'sanity', op: 'partner' })).resolves.toBe('ok');
    expect(attempt).toHaveBeenCalledOnce();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('retries a network error once, with a fresh signal', async () => {
    const signals: AbortSignal[] = [];
    const attempt = vi.fn(async (signal: AbortSignal) => {
      signals.push(signal);
      if (signals.length === 1) throw networkError('UND_ERR_SOCKET');
      return 'ok';
    });
    await expect(withRetry(attempt, { upstream: 'sanity', op: 'partner' })).resolves.toBe('ok');
    expect(signals).toHaveLength(2);
    expect(signals[1]).not.toBe(signals[0]);
  });

  test('stops after one retry and throws an UpstreamError with the cause code', async () => {
    const attempt = vi.fn(async () => {
      throw networkError('ETIMEDOUT');
    });
    const error = await withRetry(attempt, { upstream: 'platform', op: '/x' }).catch((e) => e);
    expect(error).toBeInstanceOf(UpstreamError);
    expect(error).toMatchObject({ upstream: 'platform', code: 'ETIMEDOUT', attempts: 2 });
    expect(attempt).toHaveBeenCalledTimes(2);
    expect(errorSpy).toHaveBeenCalledOnce();
    expect(JSON.parse(String(errorSpy.mock.calls[0][0]))).toMatchObject({
      event: 'upstream_failure',
      upstream: 'platform',
      op: '/x',
      attempts: 2,
      code: 'ETIMEDOUT',
    });
  });

  test('retries a Sanity 5xx but not a 4xx', async () => {
    const server = vi.fn(async () => {
      throw Object.assign(new Error('Server error'), { statusCode: 502 });
    });
    await expect(withRetry(server, { upstream: 'sanity', op: 'post' })).rejects.toThrow();
    expect(server).toHaveBeenCalledTimes(2);

    const client = vi.fn(async () => {
      throw Object.assign(new Error('Bad query'), { statusCode: 400 });
    });
    await expect(withRetry(client, { upstream: 'sanity', op: 'post' })).rejects.toMatchObject({
      status: 400,
      attempts: 1,
    });
    expect(client).toHaveBeenCalledOnce();
  });

  test('retries a 429', async () => {
    const attempt = vi
      .fn<(signal: AbortSignal) => Promise<string>>()
      .mockRejectedValueOnce(new UpstreamError('luma', 'HTTP 429', { status: 429 }))
      .mockResolvedValueOnce('ok');
    await expect(withRetry(attempt, { upstream: 'luma', op: 'list-events' })).resolves.toBe('ok');
  });

  test('uses a shared outer deadline instead of a per-attempt timeout, and stops once it fired', async () => {
    const deadline = AbortSignal.abort(new DOMException('timed out', 'TimeoutError'));
    const attempt = vi.fn(async (signal: AbortSignal) => {
      expect(signal).toBe(deadline);
      throw signal.reason;
    });
    await expect(
      withRetry(attempt, { upstream: 'luma', op: 'list-events', signal: deadline }),
    ).rejects.toMatchObject({ code: 'TimeoutError' });
    expect(attempt).toHaveBeenCalledOnce();
  });

  test('aborts a hanging attempt after the timeout', async () => {
    const attempt = (signal: AbortSignal) =>
      new Promise<never>((_, reject) =>
        signal.addEventListener('abort', () => reject(signal.reason)),
      );
    const started = Date.now();
    await expect(
      withRetry(attempt, { upstream: 'platform', op: '/x', timeoutMs: 20, retries: 0 }),
    ).rejects.toMatchObject({ code: 'TimeoutError' });
    expect(Date.now() - started).toBeLessThan(1_000);
  });
});

describe('fetchWithRetry', () => {
  test('sends an uncached GET and retries a 503', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const response = await fetchWithRetry(
      'https://upstream.test/x',
      {},
      { upstream: 'luma', op: 'x' },
    );
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'GET', cache: 'no-store' });
  });

  test('hands a 404 back to the caller without retrying', async () => {
    fetchMock.mockResolvedValue(new Response('', { status: 404 }));
    const response = await fetchWithRetry(
      'https://upstream.test/x',
      {},
      { upstream: 'luma', op: 'x' },
    );
    expect(response.status).toBe(404);
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

describe('cachedRead', () => {
  test('caches under a namespaced key with the revalidate window and tags', async () => {
    await expect(
      cachedRead(async () => 42, ['sanity', 'q'], { revalidate: 3600, tags: ['partner'] }),
    ).resolves.toBe(42);
    expect(unstableCache).toHaveBeenCalledWith(expect.any(Function), ['upstream', 'sanity', 'q'], {
      revalidate: 3600,
      tags: ['partner'],
    });
  });
});

describe('helpers', () => {
  test('errorCode prefers the socket code on cause', () => {
    expect(errorCode(networkError('ECONNRESET'))).toBe('ECONNRESET');
    expect(errorCode(new DOMException('x', 'TimeoutError'))).toBe('TimeoutError');
    expect(errorCode('nope')).toBeUndefined();
  });

  test('backoff grows and stays within its jitter band', () => {
    expect(backoffMs(1, () => 0)).toBe(125);
    expect(backoffMs(1, () => 1)).toBe(250);
    expect(backoffMs(2, () => 1)).toBe(500);
  });
});
