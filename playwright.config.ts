import { defineConfig, devices, type PlaywrightTestConfig } from '@playwright/test';

const isCI = Boolean(process.env.CI);

// Fixture mode (`pnpm test:e2e:fixtures`, after `pnpm build`): Playwright starts
// the fake members platform (scripts/mock-members-platform.mjs) and a
// production server pointed at it, so events, boards and batches are the
// deterministic fixtures rather than live data. Its own port, so it never
// reuses a dev server on :3000 that is reading the real platform.
const fixtures = Boolean(process.env.E2E_FIXTURES);
const FIXTURE_APP_PORT = 3100;
const MOCK_PLATFORM_PORT = 4010;

// In CI: PLAYWRIGHT_TEST_BASE_URL is the Vercel preview URL, set by the
// workflow from the deployment_status event payload.
// Locally: defaults to a dev server you started yourself with `pnpm dev`.
const baseURL =
  process.env.PLAYWRIGHT_TEST_BASE_URL ??
  (fixtures ? `http://localhost:${FIXTURE_APP_PORT}` : 'http://localhost:3000');

const webServer: PlaywrightTestConfig['webServer'] = fixtures
  ? [
      {
        command: 'node scripts/mock-members-platform.mjs',
        // Without a bearer token the stub answers 401, which counts as up.
        url: `http://127.0.0.1:${MOCK_PLATFORM_PORT}/api/v1/public/events`,
        env: { MOCK_PLATFORM_PORT: String(MOCK_PLATFORM_PORT) },
        reuseExistingServer: false,
      },
      {
        command: `pnpm start --port ${FIXTURE_APP_PORT}`,
        url: `http://localhost:${FIXTURE_APP_PORT}/`,
        // Process env wins over .env.local, so a real key there is never used.
        env: {
          STARTMUNICH_API_KEY: 'mock-key',
          MEMBERS_PLATFORM_API_URL: `http://127.0.0.1:${MOCK_PLATFORM_PORT}`,
        },
        reuseExistingServer: false,
        timeout: 60_000,
      },
    ]
  : undefined;

// Vercel preview deployments are protected by default. The bypass secret is
// generated in Vercel (Project Settings → Deployment Protection → Protection
// Bypass for Automation) and stored in the GitHub repo's Actions secrets.
// The set-bypass-cookie header makes the cookie stick for the whole session
// so in-page navigations and fetches also bypass — without it, only the
// initial goto() works.
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const extraHTTPHeaders = bypassSecret
  ? {
      'x-vercel-protection-bypass': bypassSecret,
      'x-vercel-set-bypass-cookie': 'samesitenone',
    }
  : undefined;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: isCI ? 2 : undefined,
  // One retry, not two. This is a 2-assertion smoke suite against an
  // already-deployed preview, so a failure on the first attempt is almost
  // always real rather than flake — and each extra retry is a full extra
  // pass (plus a fresh browser context) on an already-slow job.
  retries: isCI ? 1 : 0,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  forbidOnly: isCI,
  webServer,
  use: {
    baseURL,
    extraHTTPHeaders,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
