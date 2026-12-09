import { rtssConfig, schedule } from '../rtss-data';

// Prerender the self-contained guide so partner visits are served by START Munich.
// Keep its contact details out of this public repository and its URL out of the sitemap.
export const dynamic = 'force-static';

const guideSource = 'https://rtss-munich-partners-2026.wutzi240801.chatgpt.site/?version=7';

const ticketButton = `
<a class="partner-ticket" href="${rtssConfig.ticketUrl}">
  <span class="partner-ticket-icon">
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M4 7h20v5a3 3 0 0 0 0 6v3H4v-3a3 3 0 0 0 0-6V7Z" stroke="currentColor" stroke-width="1.4"></path>
      <path d="M12 8v12" stroke="currentColor" stroke-width="1.4"></path>
    </svg>
  </span>
  Tickets
</a>`;

const ticketStyles = `<style>
.partner-ticket {
 display: inline-flex;
 flex-shrink: 0;
 align-items: center;
 gap: 10px;
 padding: 6px 20px 6px 6px;
 border-radius: 9999px;
 background: var(--muted-foreground);
 color: var(--brand-navy);
 font-size: 16px;
 font-weight: 500;
 line-height: 24px;
 text-decoration: none;
 box-shadow: 0 6px 18px -4px color-mix(in srgb, var(--brand-pink) 60%, transparent);
 transition: background-color .15s;
}
.partner-ticket:hover { background: #fff; }
.partner-ticket:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }
.partner-ticket-icon {
 display: grid;
 width: 40px;
 height: 40px;
 place-items: center;
 border-radius: 50%;
 background: var(--brand-pink);
 color: #fff;
}
.partner-ticket-icon svg { width: 24px; height: 24px; }
@media (max-width: 639px) {
 .partner-ticket-icon svg { width: 20px; height: 20px; }
}
</style>`;

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function updateTimetable(html: string) {
  const section = /<section\b[^>]*\sid="timetable"[^>]*>[\s\S]*?<\/section>/;
  const rows = /(?:<article\b[^>]*>[\s\S]*?<\/article>\s*)+/;
  const timetable = html.match(section)?.[0];
  if (!timetable || !rows.test(timetable)) {
    throw new Error('The published RTSS partner guide is missing its timetable rows.');
  }

  const sessions = schedule
    .map(
      ({ start, title, description }) => `
<article class="grid gap-4 border-t border-border py-8 sm:grid-cols-[8rem_1fr]">
  <p class="text-xl tracking-tight tabular-nums">${escapeHtml(start)}</p>
  <div>
    <h3 class="text-[clamp(25px,2.4vw,32px)] leading-tight font-medium tracking-[-0.04em]">${escapeHtml(title)}</h3>
    <p class="my-3 text-lg leading-snug text-muted-foreground">${escapeHtml(description)}</p>
  </div>
</article>`,
    )
    .join('');

  return html.replace(section, () => timetable.replace(rows, () => sessions));
}

export async function GET() {
  const response = await fetch(guideSource, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
    throw new Error(`Could not load the RTSS partner guide (HTTP ${response.status}).`);
  }

  let html = await response.text();
  if (!html.includes('id="team"') || !html.includes('id="timetable"')) {
    throw new Error('The published RTSS partner guide is missing its expected sections.');
  }

  // Add the approved header CTA to guides published before it was introduced.
  if (!html.includes('class="partner-ticket"')) {
    const homeLink = /<a\b[^>]*aria-label="START Munich home"[^>]*>[\s\S]*?<\/a>/;
    if (!homeLink.test(html)) {
      throw new Error('The published RTSS partner guide is missing its header logo link.');
    }
    html = html.replace(homeLink, `$&${ticketButton}`).replace('</head>', `${ticketStyles}</head>`);
  }

  return new Response(updateTimetable(html), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Referrer-Policy': 'no-referrer',
      // Only the reviewed menu/dialog script can run on the first-party domain.
      'Content-Security-Policy': [
        "default-src 'none'",
        "script-src 'sha256-LKtibPNVxfRu7m58aX5opeoqOCKAznIZ5fe/ZfYqC5U='",
        "style-src 'unsafe-inline'",
        'img-src data:',
        'font-src data:',
        "base-uri 'none'",
        "form-action 'none'",
        "frame-ancestors 'none'",
      ].join('; '),
    },
  });
}
