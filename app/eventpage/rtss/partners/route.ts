// Prerender the self-contained guide so partner visits are served by START Munich.
// Keep its contact details out of this public repository and its URL out of the sitemap.
export const dynamic = 'force-static';

const guideSource = 'https://rtss-munich-partners-2026.wutzi240801.chatgpt.site/?version=7';

export async function GET() {
  const response = await fetch(guideSource, {
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
    throw new Error(`Could not load the RTSS partner guide (HTTP ${response.status}).`);
  }

  const html = await response.text();
  if (!html.includes('id="team"') || !html.includes('id="timetable"')) {
    throw new Error('The published RTSS partner guide is missing its expected sections.');
  }

  return new Response(html, {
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
