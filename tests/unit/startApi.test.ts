import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

/**
 * `fetchFromPlatform` turns every failure into `null` so pages degrade instead of crashing. That
 * makes a revoked key look like "no data" on the page, so the server log is the only place the
 * cause shows up: these pin that it does, and that the key itself never does.
 */

vi.mock('server-only', () => ({}));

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
