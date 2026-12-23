import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

/**
 * `lib/luma.ts` feeds `/events` at request time when the members platform has no events. Its
 * contract is to degrade to what it has, never to throw: a thrown fetch error used to escape the
 * cursor walk and take the page to its error boundary.
 */

vi.mock('server-only', () => ({}));
// No Next incremental cache under vitest: run cached reads straight through.
vi.mock('next/cache', () => ({ unstable_cache: <T>(read: () => Promise<T>) => read }));

const { fetchUpcomingLumaEvents } = await import('@/lib/luma');

const event = (id: string) => ({
  api_id: id,
  name: id,
  start_at: '2026-12-01T18:00:00Z',
  visibility: 'public',
});

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv('LUMA_API_KEY', 'test-key');
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchUpcomingLumaEvents', () => {
  test('returns an empty list when the request times out', async () => {
    fetchMock.mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'));
    await expect(fetchUpcomingLumaEvents()).resolves.toEqual([]);
  });

  test('keeps the pages that arrived before a later page failed', async () => {
    fetchMock
      .mockResolvedValueOnce(
        Response.json({ entries: [{ event: event('a') }], has_more: true, next_cursor: 'c1' }),
      )
      .mockRejectedValueOnce(new TypeError('fetch failed'));

    const events = await fetchUpcomingLumaEvents();
    expect(events.map((e) => e.api_id)).toEqual(['a']);
  });

  test('shares one deadline across every page of the cursor walk', async () => {
    fetchMock
      .mockResolvedValueOnce(Response.json({ entries: [], has_more: true, next_cursor: 'c1' }))
      .mockResolvedValueOnce(Response.json({ entries: [], has_more: false }));

    await fetchUpcomingLumaEvents();
    const [first, second] = fetchMock.mock.calls.map(([, init]) => init?.signal);
    expect(first).toBeInstanceOf(AbortSignal);
    expect(second).toBe(first);
  });
});
