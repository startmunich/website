const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// RFC 5321 §4.5.3.1.1 caps a forward-path (mailbox) at 254 octets. Anything
// longer is not a deliverable address, so rejecting it costs nothing.
const MAX_EMAIL_LENGTH = 254;

/**
 * Length is checked *before* the regex on purpose. EMAIL_REGEX is flagged by
 * CodeQL (js/polynomial-redos) because the second `[^\s@]+` can also consume
 * `.`, so a failing input leaves the engine many equivalent ways to split the
 * string — O(n²) backtracking. Measured on this pattern: ~75ms at 16KB,
 * ~271ms at 32KB, ~1.1s at 64KB, ~4.3s at 128KB.
 *
 * The sign-up routes run this before Turnstile verification, so without the cap
 * anyone could send a long `email` with no captcha token. Capping the length
 * bounds n at 254, which makes the quadratic term irrelevant.
 */
export function isValidEmail(email: string): boolean {
  return email.length <= MAX_EMAIL_LENGTH && EMAIL_REGEX.test(email);
}
