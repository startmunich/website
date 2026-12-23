import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

/**
 * `fetchFromPlatform` turns every failure into `null` so pages degrade instead of crashing. That
 * makes a revoked key look like "no data" on the page, so the server log is the only place the
 * cause shows up: these pin that it does, and that the key itself never does.
 */

vi.mock('server-only', () => ({}));
// No Next incremental cache under vitest: run cached reads straight through.
vi.mock('next/cache', () => ({ unstable_cache: <T>(read: () => Promise<T>) => read }));

const KEY = 'smp_test_key_that_must_never_be_logged';

const fetchMock = vi.fn<typeof fetch>();
let errorSpy: ReturnType<typeof vi.spyOn>;
let warnSpy: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('STARTMUNICH_API_KEY', KEY);
  vi.stubEnv('MEMBERS_PLATFORM_API_URL', 'http://platform.test/');
  fetchMock.mockReset();
  errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const load = async () => (await import('@/lib/startApi')).fetchFromPlatform;
const logged = () => JSON.stringify([...errorSpy.mock.calls, ...warnSpy.mock.calls]);

describe('fetchFromPlatform', () => {
  test('returns the data array and sends the key as a bearer token', async () => {
    fetchMock.mockResolvedValue(Response.json({ data: [{ id: 'a' }] }));
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toEqual([{ id: 'a' }]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://platform.test/api/v1/public/board?current=true');
    expect(new Headers(init?.headers).get('authorization')).toBe(`Bearer ${KEY}`);
  });

  test('logs a revoked key with the platform reason and a hint, without the key', async () => {
    fetchMock.mockResolvedValue(
      Response.json({ error: 'Invalid or revoked API key' }, { status: 401 }),
    );
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/members?batches=2026-WS')).toBeNull();
    expect(logged()).toContain('Invalid or revoked API key');
    expect(logged()).toContain('STARTMUNICH_API_KEY');
    expect(logged()).toContain('401');
    expect(logged()).not.toContain(KEY);
  });

  test('warns once, without calling the platform, when the key is not set', async () => {
    vi.stubEnv('STARTMUNICH_API_KEY', '');
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toBeNull();
    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledOnce();
  });

  test('treats a body without a data array as unavailable, not empty', async () => {
    fetchMock.mockResolvedValue(Response.json({ items: [] }));
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
  });

  test('returns null and logs on a network error or timeout', async () => {
    fetchMock.mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'));
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toBeNull();
    expect(errorSpy).toHaveBeenCalled();
    expect(logged()).not.toContain(KEY);
  });
});

describe('fetchFromPlatform resilience', () => {
  const ok = () => Response.json({ data: [{ id: 'a' }] });

  test('retries once after a dropped connection and returns the data', async () => {
    fetchMock
      .mockRejectedValueOnce(
        Object.assign(new TypeError('fetch failed'), { cause: { code: 'ETIMEDOUT' } }),
      )
      .mockResolvedValueOnce(ok());
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toEqual([{ id: 'a' }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(errorSpy).not.toHaveBeenCalled();
  });

  test('gives each attempt its own timeout and bypasses the fetch data cache', async () => {
    fetchMock.mockResolvedValueOnce(new Response('', { status: 502 })).mockResolvedValueOnce(ok());
    const fetchFromPlatform = await load();

    await fetchFromPlatform('/api/v1/public/board?current=true');
    const [[, first], [, second]] = fetchMock.mock.calls;
    expect(first?.signal).toBeInstanceOf(AbortSignal);
    expect(second?.signal).not.toBe(first?.signal);
    expect(first?.cache).toBe('no-store');
  });

  test('gives up after one retry on 5xx and logs one structured line', async () => {
    fetchMock.mockImplementation(async () => new Response('', { status: 503 }));
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/members?batches=2026-WS')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(errorSpy).toHaveBeenCalledOnce();
    const line = JSON.parse(String(errorSpy.mock.calls[0][0]));
    expect(line).toMatchObject({
      event: 'upstream_failure',
      upstream: 'platform',
      op: '/api/v1/public/members',
      attempts: 2,
      status: 503,
    });
    expect(logged()).not.toContain('platform.test');
  });

  test('does not retry a 401', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'nope' }, { status: 401 }));
    const fetchFromPlatform = await load();

    expect(await fetchFromPlatform('/api/v1/public/board?current=true')).toBeNull();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  test('keeps the key out of the cache key', async () => {
    const cacheKeys: string[][] = [];
    vi.doMock('next/cache', () => ({
      unstable_cache: <T>(read: () => Promise<T>, keyParts: string[]) => {
        cacheKeys.push(keyParts);
        return read;
      },
    }));
    fetchMock.mockResolvedValue(ok());
    const fetchFromPlatform = await load();

    await fetchFromPlatform('/api/v1/public/board?current=true', { tags: ['members-platform'] });
    expect(cacheKeys).toHaveLength(1);
    expect(JSON.stringify(cacheKeys)).toContain('/api/v1/public/board?current=true');
    expect(JSON.stringify(cacheKeys)).not.toContain(KEY);
    vi.doUnmock('next/cache');
  });
});
