/**
 * Stub of the members platform's public API (`GET /api/v1/public/{events,members,board}`), for
 * local development and the Playwright suite.
 *
 * Payloads match the documented response schemas exactly — note the event cover field is
 * `coverImage`, not `coverImageUrl`. Getting that name wrong is what made an earlier version of
 * this stub produce cards with no images. Members and boards are served from the anonymised
 * fixture in `tests/fixtures/members-platform/`, which the unit tests also read; portraits are
 * generated here so pages render without the real object storage.
 *
 *   node scripts/mock-members-platform.mjs                       # :4010
 *   STARTMUNICH_API_KEY=mock-key MEMBERS_PLATFORM_API_URL=http://127.0.0.1:4010 pnpm dev
 *
 * `MOCK_PLATFORM_FAIL=1` answers every request like a revoked key (401), to see the pages'
 * "unavailable" states.
 */
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';

const PORT = Number(process.env.MOCK_PLATFORM_PORT ?? 4010);

const HOUR = 3600 * 1000;
const NOW = Date.now();

/** Deterministic ids so repeated runs and the e2e suite agree on what exists. */
const ids = ['summit', 'hack', 'labs', 'fail-tales', 'info', 'legal', 'pitch', 'bbq'];

const COVERS = [
  'https://images.lumacdn.com/1/summit-9f3a2b.jpg',
  'https://images.lumacdn.com/2/hack-4c1d8e.jpg',
  'https://images.lumacdn.com/3/labs-77aa10.jpg',
  'https://images.lumacdn.com/4/fail-tales-2be5c9.jpg',
  'https://images.lumacdn.com/5/info-c31d07.jpg',
  'https://images.lumacdn.com/6/legal-9a04ff.jpg',
  'https://images.lumacdn.com/7/pitch-5f2b18.jpg',
  'https://images.lumacdn.com/8/bbq-8d0e64.jpg',
];

const seeds = [
  {
    title: 'Road to START Summit',
    inDays: 62,
    kind: 'public',
    tags: ['workshop'],
    highlighted: true,
  },
  { title: 'Road to START Hack', inDays: 43, kind: 'public', tags: ['hackathon'] },
  { title: 'START Labs', inDays: 200, kind: 'partner', tags: ['workshop'] },
  { title: 'Founder Fail Tales vol. 9', inDays: 25, kind: 'public', tags: ['monthly'] },
  { title: 'Info Event', inDays: 11, kind: 'public', tags: ['monthly'] },
  { title: 'Munich Hacking Legal', inDays: 80, kind: 'network', tags: ['hackathon'] },
  { title: 'PITCH & NETWORK', inDays: -18, kind: 'network', tags: ['fun'] },
  { title: 'Summer BBQ', inDays: -95, kind: 'public', tags: ['fun'] },
];

const events = seeds.map((seed, index) => ({
  id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
  title: seed.title,
  description: `${seed.title} — part of the START Munich programme.`,
  startAt: new Date(NOW + seed.inDays * 24 * HOUR).toISOString(),
  endAt: new Date(NOW + (seed.inDays * 24 + 3) * HOUR).toISOString(),
  timezone: 'Europe/Berlin',
  location: 'WERK1, Munich',
  isOnline: false,
  registrationUrl: `https://lu.ma/${ids[index]}`,
  coverImage: COVERS[index],
  kind: seed.kind,
  source: 'luma',
  tags: seed.tags,
  isHighlighted: seed.highlighted ?? false,
  lastSyncedAt: new Date(NOW - 2 * HOUR).toISOString(),
}));

const ORIGIN = `http://127.0.0.1:${PORT}`;
const STORAGE = 'https://nbg1.your-objectstorage.com/members-platform/profile-images/';

/** Fixture rows, with portrait URLs pointed at this server. */
function fixture(name) {
  const path = new URL(`../tests/fixtures/members-platform/${name}.json`, import.meta.url);
  return JSON.parse(readFileSync(path, 'utf8').replaceAll(STORAGE, `${ORIGIN}/portraits/`)).data;
}
const members = fixture('members');
const board = fixture('board');

/** A flat, deterministic portrait per id: initials-free so it can't be mistaken for real data. */
function portrait(id) {
  const hue = [...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="hsl(${hue} 30% 78%)"/><circle cx="48" cy="38" r="17" fill="hsl(${hue} 25% 58%)"/><path d="M14 96c4-22 18-32 34-32s30 10 34 32z" fill="hsl(${hue} 25% 58%)"/></svg>`;
}

function json(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');

  if (url.pathname.startsWith('/portraits/')) {
    res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'max-age=3600' });
    res.end(portrait(url.pathname));
    return;
  }

  if (!url.pathname.startsWith('/api/v1/public/')) {
    json(res, 404, { error: 'Not found' });
    return;
  }

  if (!req.headers.authorization?.startsWith('Bearer ')) {
    json(res, 401, { error: 'Missing or invalid Authorization header' });
    return;
  }
  if (process.env.MOCK_PLATFORM_FAIL) {
    json(res, 401, { error: 'Invalid or revoked API key' });
    return;
  }

  if (url.pathname === '/api/v1/public/members') {
    const wanted = (url.searchParams.get('batches') ?? '').split(',').filter(Boolean);
    if (wanted.length === 0) {
      json(res, 400, { error: 'Missing required query parameter: batches' });
      return;
    }
    json(res, 200, { data: members.filter((member) => wanted.includes(member.batch)) });
    return;
  }

  if (url.pathname === '/api/v1/public/board') {
    if (url.searchParams.get('current') === 'true') {
      json(res, 200, { data: board.filter((seat) => seat.termEnd === null) });
      return;
    }
    const years = (url.searchParams.get('termStartYears') ?? '').split(',').filter(Boolean);
    if (years.length === 0) {
      json(res, 400, { error: 'Missing required query parameter: termStartYears' });
      return;
    }
    json(res, 200, { data: board.filter((seat) => years.includes(seat.termStart)) });
    return;
  }

  if (url.pathname !== '/api/v1/public/events') {
    json(res, 404, { error: 'Not found' });
    return;
  }

  const scope = url.searchParams.get('scope') ?? 'all';
  const limit = Number(url.searchParams.get('limit') ?? 100);

  let data = [...events];
  if (scope === 'upcoming') data = data.filter((e) => Date.parse(e.startAt) > Date.now());
  if (scope === 'past') data = data.filter((e) => Date.parse(e.startAt) <= Date.now());
  if (url.searchParams.get('highlightedOnly') === 'true') {
    data = data.filter((e) => e.isHighlighted);
  }
  if (scope === 'past') data.sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt));
  else data.sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));

  res.writeHead(200, {
    'content-type': 'application/json',
    'cache-control': 'public, s-maxage=3600, stale-while-revalidate=86400',
  });
  res.end(JSON.stringify({ data: data.slice(0, limit) }));
});

server.listen(PORT, () => {
  console.log(
    `mock members platform on :${PORT} (${events.length} events, ${members.length} members, ${board.length} board seats)`,
  );
});
