<!-- Title: Conventional Commit, e.g. `feat(events): add a calendar export`. It becomes the squash commit on main. -->

## What and why

<!-- Link the issue: `Closes #123`. -->

## How it was verified

<!-- Commands run, pages checked, screenshots for UI changes (light + dark, mobile + desktop). Say what you could not verify. -->

## Checklist

- [ ] `pnpm format:check && pnpm typecheck && pnpm lint && pnpm test && pnpm build` pass locally
- [ ] Layout, type or grid changes: `pnpm audit:responsive` is clean (or findings are justified)
- [ ] UI follows START Munich UI (`.claude/skills/start-ui`, `docs/ui.md`); vendored files untouched
- [ ] New env vars are in `.env.example` and the README; nothing secret in `NEXT_PUBLIC_*`
- [ ] New image hosts are in `next.config.js` `remotePatterns`
- [ ] No secrets, member data or internal details in the diff, PR text or screenshots (public repo)
