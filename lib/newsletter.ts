import { isValidEmail } from '@/lib/email';

export const NEWSLETTER_NAME = 'TLDR: START Munich';
export const NEWSLETTER_PATH = '/newsletter';
export const NEWSLETTER_URL = `https://www.startmunich.de${NEWSLETTER_PATH}`;
/** Where Brevo sends people after they click the link in the confirmation email. */
export const NEWSLETTER_CONFIRMED_URL = `${NEWSLETTER_URL}?confirmed=1`;

const SIGNUP_PARAM = 'signup';

/**
 * The address from an invite link (`/newsletter?signup=<email>`), or '' when it isn't one
 * (missing, repeated, or a merge tag the mail tool didn't fill in).
 */
export function emailFromSignupParam(value: string | string[] | undefined): string {
  if (typeof value !== 'string') return '';
  // Mail tools insert the address unencoded, and a raw `+` in a query string decodes to a space.
  const email = value.trim().replace(/ /g, '+');
  return isValidEmail(email) ? email : '';
}

/** `href` without the invite address, or null when there is nothing to remove. */
export function withoutSignupParam(href: string): string | null {
  const url = new URL(href);
  if (url.pathname.replace(/\/$/, '') !== NEWSLETTER_PATH || !url.searchParams.has(SIGNUP_PARAM)) {
    return null;
  }
  url.searchParams.delete(SIGNUP_PARAM);
  return url.href;
}
