import { beforeEach, describe, expect, test, vi } from 'vitest';

/**
 * `sanityFetch` reads through `cachedRead` (last good data on failure) and `withRetry` (timeout per
 * attempt, one retry). The Sanity client's own retries are off so the two don't multiply.
 */

const clientFetch = vi.fn();
let clientConfig: Record<string, unknown> | undefined;
const createClient = (config: Record<string, unknown>) => {
  clientConfig = config;
  return { fetch: clientFetch };
};
const unstableCache = vi.fn(
  <T>(read: () => Promise<T>, _keyParts?: string[], _options?: unknown) => read,
);

vi.mock('server-only', () => ({}));
vi.mock('next-sanity', () => ({
  createClient: (config: Record<string, unknown>) => createClient(config),
}));
vi.mock('next/cache', () => ({
  unstable_cache: <T>(read: () => Promise<T>, keyParts: string[], options: unknown) =>
    unstableCache(read, keyParts, options),
}));

const { sanityFetch } = await import('@/sanity/client');

beforeEach(() => {
  clientFetch.mockReset();
  unstableCache.mockClear();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('sanityFetch', () => {
  test('turns the client retries off and keeps a short timeout', () => {
    expect(clientConfig).toMatchObject({ maxRetries: 0, timeout: 5_000 });
  });

  test('caches by query and params, tagged with the document type', async () => {
    clientFetch.mockResolvedValue([{ name: 'x' }]);
    await sanityFetch({ query: '*[_type == "partner"]{name}', params: { a: 1 }, type: 'partner' });

    const [, keyParts, options] = unstableCache.mock.calls[0];
    expect(keyParts).toEqual(expect.arrayContaining(['*[_type == "partner"]{name}', '{"a":1}']));
    expect(options).toEqual({ revalidate: 3600, tags: ['partner'] });
    const [, , fetchOptions] = clientFetch.mock.calls[0];
    expect(fetchOptions).toMatchObject({ cache: 'no-store' });
    expect(fetchOptions.signal).toBeInstanceOf(AbortSignal);
  });

  test('retries a dropped connection once', async () => {
    clientFetch
      .mockRejectedValueOnce(
        Object.assign(new TypeError('fetch failed'), { cause: { code: 'UND_ERR_SOCKET' } }),
      )
      .mockResolvedValueOnce([]);
    await expect(sanityFetch({ query: 'q', type: 'partner' })).resolves.toEqual([]);
    expect(clientFetch).toHaveBeenCalledTimes(2);
  });

  test('throws after the retry so callers degrade and a stale cache entry is kept', async () => {
    clientFetch.mockRejectedValue(new TypeError('fetch failed'));
    await expect(sanityFetch({ query: 'q', type: 'partner' })).rejects.toMatchObject({
      name: 'UpstreamError',
      upstream: 'sanity',
      attempts: 2,
    });
  });
});
