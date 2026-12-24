import { NextResponse } from 'next/server';

import { NEWSLETTER_CONFIRMED_URL } from '@/lib/newsletter';
import { readSignupRequest } from '@/lib/signupRequest';

/**
 * Newsletter sign-ups from /newsletter, as a Brevo double opt-in: Brevo emails a confirmation
 * link and only adds the address to the list once it is clicked, as the privacy policy says.
 * See `docs/newsletter-brevo-setup.md`.
 */
const BREVO_DOI_URL = 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation';
const BREVO_TIMEOUT_MS = 8_000;

export async function POST(request: Request) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID);
  const templateId = Number(process.env.BREVO_NEWSLETTER_DOI_TEMPLATE_ID);
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;

  if (!apiKey || !listId || !templateId || !turnstileSecret) {
    console.error('Newsletter not configured - missing Brevo or Turnstile env vars');
    return NextResponse.json({ error: 'Newsletter sign-up is not configured' }, { status: 500 });
  }

  const { email, rejected } = await readSignupRequest(request, turnstileSecret);
  if (rejected) return rejected;

  try {
    // 201 for a new contact, 204 for one Brevo already knows (e.g. from an event). The answer is
    // the same either way, so the form can't be used to look up who is in our contacts.
    const response = await fetch(BREVO_DOI_URL, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        includeListIds: [listId],
        templateId,
        redirectionUrl: NEWSLETTER_CONFIRMED_URL,
      }),
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`Brevo newsletter error: ${response.status}`, await response.text());
      return NextResponse.json(
        { error: 'Could not sign you up. Please try again later.' },
        { status: 502 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error calling Brevo:', error);
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
    return NextResponse.json(
      { error: 'Could not sign you up. Please try again later.' },
      { status: timedOut ? 504 : 500 },
    );
  }
}
