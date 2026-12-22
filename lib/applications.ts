/**
 * The application window, in Munich time. The home page announcement and hero,
 * and `/join-start/2026`, read it from here.
 *
 * The 2026 winter window is closed; summer semester applications open in April
 * 2027 (date not set yet, so the announcement says so in words).
 */
export const APPLICATIONS_OPENED_AT = new Date('2026-10-01T00:00:00+02:00').getTime();
export const APPLICATIONS_CLOSED_AT = new Date('2026-10-26T00:00:00+01:00').getTime();

export function applicationsOpen(now = Date.now()): boolean {
  return now >= APPLICATIONS_OPENED_AT && now < APPLICATIONS_CLOSED_AT;
}

/** The one line shown in the home page announcement while applications are closed. */
export const NEXT_INTAKE = 'Summer semester applications open in April 2027.';
