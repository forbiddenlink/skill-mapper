# Skill Mapper

Gamified skill-tree learning platform: an interactive node graph (React
Flow) where skills unlock based on mastered prerequisites, with XP,
achievements, and progress tracking.

## Stack

- Next.js 16, React 19, TypeScript 6, App Router (Server Components by
  default, `"use client"` only when needed)
- Tailwind CSS 4
- Client-side persistence via IndexedDB (`src/lib/indexeddb.ts`,
  `src/lib/stores/idb-storage.ts`), not a server database.
- `@t3-oss/env-nextjs` + zod for env var validation (`src/env.ts`)
- React Flow v11 (`reactflow`) for the skill tree, elkjs for
  layout, Motion (`motion/react`, the renamed Framer Motion; the `motion`
  package, not `framer-motion`) for animation
- Arcjet for rate limiting/bot protection, Upstash Redis, Sentry, Axiom,
  PostHog, Vercel Analytics/Speed Insights
- Groq SDK (AI)
- Testing: Vitest + Testing Library (unit), Playwright (e2e, with
  `@axe-core/playwright` for a11y)
- Lint/format: ESLint (`eslint-config-next`) is the `lint` script, but
  Biome and Prettier are also installed with their own scripts; there is
  no single enforced formatter, check which a file actually follows.
- pnpm (pnpm-lock.yaml present; no `packageManager` field pinned)

## Commands

```bash
pnpm dev                # next dev
pnpm build              # next build (sitemap.ts and robots.ts generate the sitemap)
pnpm start              # next start
pnpm lint               # eslint
pnpm biome:check        # biome check .
pnpm biome:fix          # biome check . --write
pnpm type-check         # tsc --noEmit
pnpm test               # vitest
pnpm test:coverage      # vitest --coverage
pnpm test:e2e           # playwright test
pnpm test:e2e:report    # playwright show-report
pnpm analyze            # ANALYZE=true next build
```

`prepare` runs `npx playwright install` on install.

## Layout

- `src/app/`: App Router routes, including `src/app/api/` and
  `src/app/showcase/`
- `src/components/`: UI components, with `src/components/skill-tree/`,
  `src/components/ui/`, `src/components/showcase/`
- `src/lib/`: `skill-data.ts` (skill content), `src/lib/stores/`
  (state, including the IndexedDB-backed store adapter)
- `src/hooks/`, `src/types/`, `src/test/` (unit tests)
- `src/env.ts`: the validated env schema, source of truth for which env
  vars this app actually reads
- `e2e/`: Playwright specs
- `scripts/`: `cleanup.sh`, `generate-icons.sh`

## Conventions

- Design system "Signal Atlas": semantic Tailwind tokens in
  `src/app/globals.css` (`signal` / `mastery` / `progress` / `reward` /
  `decay` naming). Avoid legacy neon/glassmorphism styling. Read
  `docs/DESIGN.md` and `.impeccable.md` before UI work if present.
- Prefer Server Components; add `"use client"` only when needed.

## Env vars

Validated in `src/env.ts` (all currently optional):
- Server: `AXIOM_TOKEN`, `GROQ_API_KEY`, `SENTRY_AUTH_TOKEN`
- Client: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_AXIOM_DATASET`,
  `NEXT_PUBLIC_POSTHOG_HOST`, `NEXT_PUBLIC_POSTHOG_KEY`,
  `NEXT_PUBLIC_SENTRY_DSN`
- `SKIP_ENV_VALIDATION` bypasses the schema entirely.

Used in source but not in the `src/env.ts` schema (unvalidated):
`ARCJET_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`,
`NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_VERSION`, and several
`NEXT_PUBLIC_ENABLE_*` / `NEXT_PUBLIC_DECAY_THRESHOLD_MS` /
`NEXT_PUBLIC_XP_PER_LEVEL` gamification feature flags.

## Gotchas

- There is no database. The strings `postgresql` / `drizzle-orm` you'll see in
  `src/lib/skill-data.ts`, `badges.ts`, `LearningPaths.tsx`, and
  `OnboardingModal.tsx` are skill-tree content (topics the app teaches
  about), not evidence the app itself uses them.

## Documentation

Version-matched Next.js docs are bundled locally in
`node_modules/next/dist/docs/`, always accurate for the installed version.
