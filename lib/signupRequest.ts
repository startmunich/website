import 'server-only';

import { NextResponse } from 'next/server';

import { isValidEmail } from '@/lib/email';

/*
 * What the public sign-up routes (/api/waitlist, /api/newsletter) share: read
 * the email from the body, validate it and check the Turnstile token.
 */

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 5_000;

async function verifyTurnstile(
  secret: string,
  token: string,
  remoteIp: string | null,
): Promise<boolean> {
  try {
    const params = new URLSearchParams();
    params.set('secret', secret);
    params.set('response', token);
    if (remoteIp) params.set('remoteip', remoteIp);
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      body: params,
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] };
    if (!data.success) {
      console.warn('Turnstile verification failed:', data['error-codes']);
    }
    return data.success === true;
  } catch (error) {
    console.error('Turnstile verification error:', error);
    return false;
  }
}

type SignupRequest = { email: string; rejected?: never } | { email?: never; rejected: Response };

const reject = (error: string, status: number): SignupRequest => ({
  rejected: NextResponse.json({ error }, { status }),
});

/** The validated, lower-cased email of a captcha-checked sign-up, or the response to reject it with. */
export async function readSignupRequest(
  request: Request,
  turnstileSecret: string,
): Promise<SignupRequest> {
  let email: string | undefined;
  let turnstileToken: string | undefined;
  try {
    const body = await request.json();
    email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : undefined;
    turnstileToken = typeof body?.turnstileToken === 'string' ? body.turnstileToken : undefined;
  } catch {
    return reject('Invalid request body', 400);
  }

  if (!email || !isValidEmail(email)) {
    return reject('Please provide a valid email address.', 400);
  }
  if (!turnstileToken) {
    return reject('Captcha challenge missing. Please try again.', 400);
  }

  const remoteIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    null;

  if (!(await verifyTurnstile(turnstileSecret, turnstileToken, remoteIp))) {
    return reject('Captcha verification failed. Please try again.', 403);
  }
  return { email };
}
