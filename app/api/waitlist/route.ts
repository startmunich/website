import { NextResponse } from 'next/server';

import { readSignupRequest } from '@/lib/signupRequest';

/**
 * Waitlist submissions for /join-start/2026.
 *
 * This is the last NocoDB-backed route. It was intentionally left out of the
 * Sanity migration: the table holds real applicant email addresses, and the
 * Sanity `production` dataset is readable by anyone without authentication —
 * moving it there would publish every applicant's address on the open internet.
 *
 * See `docs/nocodb-migration.md` for the options to retire this last write.
 */
const NOCODB_API_TOKEN = process.env.NOCODB_API_TOKEN;
const NOCODB_BASE_URL = process.env.NOCODB_BASE_URL || 'https://ndb.startmunich.de';
const NOCODB_WAITLIST_TABLE_ID = process.env.NOCODB_WAITLIST_TABLE_ID;
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY;

const NOCODB_TIMEOUT_MS = 8_000;

async function emailAlreadyOnWaitlist(email: string): Promise<boolean> {
  const where = encodeURIComponent(`(Email,eq,${email})`);
  const url = `${NOCODB_BASE_URL}/api/v2/tables/${NOCODB_WAITLIST_TABLE_ID}/records?where=${where}&limit=1`;
  const res = await fetch(url, {
    headers: { 'xc-token': NOCODB_API_TOKEN as string, 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(NOCODB_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`NocoDB lookup failed: ${res.status} ${res.statusText}`);
  }
  const data = (await res.json()) as { list?: unknown[] };
  return Array.isArray(data.list) && data.list.length > 0;
}

export async function POST(request: Request) {
  if (!NOCODB_API_TOKEN || !NOCODB_WAITLIST_TABLE_ID || !TURNSTILE_SECRET_KEY) {
    console.error('Waitlist not configured - missing NocoDB or Turnstile env vars');
    return NextResponse.json({ error: 'Waitlist is not configured' }, { status: 500 });
  }

  const { email, rejected } = await readSignupRequest(request, TURNSTILE_SECRET_KEY);
  if (rejected) return rejected;

  try {
    if (await emailAlreadyOnWaitlist(email)) {
      return NextResponse.json({ ok: true, alreadyOnList: true });
    }

    const response = await fetch(
      `${NOCODB_BASE_URL}/api/v2/tables/${NOCODB_WAITLIST_TABLE_ID}/records`,
      {
        method: 'POST',
        headers: {
          'xc-token': NOCODB_API_TOKEN,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          Email: email,
          SignedUpAt: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(NOCODB_TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`NocoDB waitlist error: ${response.status} ${response.statusText}`, errorText);
      return NextResponse.json(
        { error: 'Could not save your email. Please try again later.' },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error writing to NocoDB waitlist:', error);
    return NextResponse.json(
      { error: 'Could not save your email. Please try again later.' },
      { status: 500 },
    );
  }
}
