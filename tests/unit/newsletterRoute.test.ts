import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const { POST } = await import('@/app/api/newsletter/route');

const fetchMock = vi.fn<typeof fetch>();

const post = (body: unknown) =>
  POST(
    new Request('https://www.startmunich.de/api/newsletter', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  );

const captcha = (success: boolean) => Response.json({ success });
const valid = { email: ' Ada@Example.com ', turnstileToken: 'token' };

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('BREVO_API_KEY', 'test-key');
  vi.stubEnv('BREVO_NEWSLETTER_LIST_ID', '12');
  vi.stubEnv('BREVO_NEWSLETTER_DOI_TEMPLATE_ID', '34');
  vi.stubEnv('TURNSTILE_SECRET_KEY', 'test-secret');
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/newsletter', () => {
  // 201: new contact. 204: Brevo already knows the address, e.g. from an event.
  test.each([201, 204])('starts a double opt-in and reports success on %i', async (status) => {
    fetchMock
      .mockResolvedValueOnce(captcha(true))
      .mockResolvedValueOnce(new Response(null, { status }));

    const res = await post(valid);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[1]!;
    expect(url).toBe('https://api.brevo.com/v3/contacts/doubleOptinConfirmation');
    expect(JSON.parse(init!.body as string)).toEqual({
      email: 'ada@example.com',
      includeListIds: [12],
      templateId: 34,
      redirectionUrl: 'https://www.startmunich.de/newsletter?confirmed=1',
    });
  });

  test('never reaches Brevo without a passed captcha', async () => {
    fetchMock.mockResolvedValueOnce(captcha(false));

    expect((await post(valid)).status).toBe(403);
    expect((await post({ email: 'ada@example.com' })).status).toBe(400);
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  test.each([undefined, 'nope', `${'a'.repeat(300)}@example.com`])(
    'rejects the email %s',
    async (email) => {
      expect((await post({ ...valid, email })).status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  test('a Brevo error is a 502, without its details', async () => {
    fetchMock
      .mockResolvedValueOnce(captcha(true))
      .mockResolvedValueOnce(Response.json({ message: 'internal detail' }, { status: 400 }));

    const res = await post(valid);

    expect(res.status).toBe(502);
    expect(await res.text()).not.toContain('internal detail');
  });

  test('a Brevo timeout is a 504', async () => {
    fetchMock
      .mockResolvedValueOnce(captcha(true))
      .mockRejectedValueOnce(new DOMException('timed out', 'TimeoutError'));

    expect((await post(valid)).status).toBe(504);
  });

  test('fails closed when Brevo is not configured', async () => {
    vi.stubEnv('BREVO_NEWSLETTER_LIST_ID', '');

    expect((await post(valid)).status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
