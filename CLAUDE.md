# CLAUDE.md

Working rules for Claude Code in this repository. This file only holds what stays true for months: progress and next steps live in the plan docs (see "Where things live"), never here.

## Nature of the project and how we work

XiaoTrack (package name `devhub`) is the owner's personal **learning sandbox**: the goal is for the owner to understand the whole codebase and to reason and code on their own.

- **The owner codes the logic.** Logic code (contexts, hooks, providers, state, API calls, Nest services) is given **in the chat**, file by file, with the why. The owner types it, then asks for a review. Claude writes logic into repo files only when the owner says so explicitly ("écris-le dans le fichier", "je te laisse faire"). "On passe au code" is not that.
- **Config and installs too:** give the commands and explain each term. Don't run installs or change config unless asked.
- **Tedious work** (markup, CSS/Tailwind, animations, boilerplate, file moves, docs): Claude writes it by default. When such a task brings a concept worth learning (a new CSS feature, a browser API...), say so *before* coding and let the owner choose: code it by hand with guidance, or let Claude code it and explain afterwards. After a batch of Claude-written code, offer a file-by-file walkthrough.
- **Design before code.** Before any code for a new feature or part, hold a design discussion and give no code until the owner has decided:
  1. the role of each piece, how the pieces talk to each other, and why it is split this way;
  2. the concepts and libraries involved and why they exist, with small standalone examples when that helps;
  3. at least two realistic options with their trade-offs, Claude's recommendation clearly marked as such;
  4. the owner chooses (an option, a mix, or their own way); Claude points out risks and respects the choice.
  If the owner already made a structural choice (e.g. created files), explain what it implies and what it could have been instead.

## Where things live

| What | Where |
|---|---|
| Status and next step | The plan of the domain being built: `docs/workouts/01-plan-v1.md` (current), `docs/widgets/05-plan-v2.md`. Find the current step and stay within it. |
| Specs (source of truth for intent) | Workouts: `docs/workouts/00-cadrage-v1.md`. Widgets: `docs/widgets/00-cadrage-v1.md` + `04-cadrage-v2.md` (V2 replaces the V1 rules listed in its §2). `docs/widgets/01-analyse.md` and `docs/vol-cookbook/05-widget-framework.md` are outdated. |
| Frontend architecture | `docs/workouts/02-architecture-front.md` |
| Data model | `docs/workouts/mcd-v1.md` and its visual version `mcd-v1.html` (published as an artifact): keep both in sync |
| Coding rules | `docs/coding-conventions.md`: read it before writing or reviewing front code. §10 lists legacy debt. |
| Design | Charter `docs/design/charte-graphique.md`, visual board `apps/web/planche-charte-v1.html` (`/planche-charte-v1.html` in dev). Mockups are made in Claude Design only and exported to `docs/design/maquettes/` once validated (workflow in its README). |
| Learning primers | `docs/widgets/prerequis/`, `docs/vol-cookbook/` (TS, React, Router, state, testing) |
| Session notes | `.claude/memory/session-log.md` (`/never-forget` writes, `/remember` reads). When it disagrees with a plan, the plan wins. |

Docs are written in French. Code, identifiers and UI text are in English (some French UI text remains as legacy).

## Repository layout

npm workspaces monorepo (`apps/*`, `packages/*`), Node 26.

- `apps/web`: React 19, Vite 7, Tailwind CSS v4, React Router v7, TanStack Query v5 (TypeScript). Dev server on `0.0.0.0:5173`; Vite proxies `/api` to `localhost:3000`.
- `apps/api`: NestJS 11 and Prisma 7 on Postgres. Every route is under `/api`. Port `3000` (`PORT` overrides).
- `packages/contracts` (`@xiaotrack/contracts`): the types shared by api and web, read as `.ts` with no build step.
- `apps/ai/XiaoBot`: a Python side experiment, outside the workspaces (`requirements.txt` is UTF-16 encoded).
- `scripts/setup.mjs` (`npm run setup`), `neon.ts` (Neon branch policy), `docker-compose.yml` (local Postgres only). `apps/api/Dockerfile` is a `# TODO`.
- `Claude outputs/`: old Claude notes. Not source.

## Commands

Root:
```bash
npm run dev                  # api + web in parallel (dev:api / dev:web for one)
npm run build                # every workspace
npm run setup                # new machine, Docker-based (see Database)
```
The root `npm test` is a stub that fails: tests run per workspace.

`apps/web`:
```bash
npm run build                # tsc -b && vite build: the type check is part of the build
npm run lint
npm test                     # vitest in watch mode; `npx vitest run <file>` for one file
```

`apps/api`:
```bash
npm run build | start:dev
npm run lint                 # eslint --fix: it rewrites files
npm test                     # jest, *.spec.ts under src/ (there are none yet)
npx prisma migrate dev       # new migration (uses DATABASE_URL_UNPOOLED)
npx prisma generate          # after any change to schema.prisma, including a pull
npx prisma db seed
```
`npm run test:e2e` only holds the outdated Nest scaffold test.

`packages/contracts`: `npm run typecheck -w @xiaotrack/contracts`.

Before calling a change done: build, lint and tests of every workspace it touches.

## Database

- Postgres is hosted on **Neon** (project linked in the git-ignored `.neon`, policy in `neon.ts`). Branches: `production` (default) and `dev` (local development, exempt from the 7-day TTL that `neon.ts` gives other branches).
- `apps/api/.env` holds the `dev` branch's `DATABASE_URL` (pooled, used by `PrismaService`) and `DATABASE_URL_UNPOOLED` (direct, used by the Prisma CLI through `apps/api/prisma7.config.ts`), plus `JWT_SECRET` and the seed accounts. Refresh the URLs with `neon env pull --file apps/api/.env` from the root.
- `PrismaService` and the seed use `@prisma/adapter-neon` (Neon's WebSocket driver), which a plain Postgres does not speak. The Docker Postgres (`xiaotrack-db`, env in `apps/api/.env.docker`) and `npm run setup`, which assumes it, will not give a working API without an adapter change.
- `src/generated/prisma` is git-ignored: every machine runs `prisma generate`.
- What Prisma cannot declare (CHECK constraints, partial indexes) is added by hand to the migration SQL, with a comment.

## Frontend (`apps/web/src`)

**Layers.** Each layer imports only the layers below it (details: coding conventions §7.4).
- `app/`: assembly only. `app/routing/` (guard `RequireAuth`, route lists `routes.ts`, router `router.tsx`) and `app/providers/` (technical providers, e.g. `query/`).
- `layout/`: the shell. It sits above the features because it shows the logged-in user (it imports `features/auth` through its barrel). It never imports `app/`: `MainLayout` receives `sidebarRoutes` as a prop.
- `features/<domain>/` (`auth`, `dashboard`, `workouts`, `nutrition`, `habits`, `notes`, `planning`): all business code, by file kind (`api/`, `queries/`, `context/`, `utils/`, `components/`, `screens/`, plus `<domain>.routes.ts`, `<domain>.labels.ts`, `index.ts`). A feature imports another one only through its `index.ts`. Inside a feature, imports are relative and never go through its own barrel (circular import).
- `components/`: generic UI with no domain knowledge (`widgets/` engine, `toast/`, `modals/`, `icons/`...).
- `shared/`: no UI, imports nothing from the app (`api/` is only `request` / `ApiError` / `NetworkError`; `errors/`, `styles/`, `types/`, `utils/`).

**Routing is config-driven.** Each feature exports its route, a `RouteConfig` (`id`, `path`, `Component`, `handle: { icon, title, displayMode }`, optional `children`) declared `as const satisfies RouteConfig`. `app/routing/routes.ts` lists them in `sidebarRoutes` (its order is the sidebar's) and `authRoutes`. The same list feeds the router (`/` renders `MainLayout`, the index redirects to `/dashboard`), the sidebar (top level only, never `children`) and `MainHeader` (title of the deepest matched route that has one). A new domain needs a `features/x/` folder (screen, `x.routes.ts`, `index.ts`), a `MainDomain` value (`shared/types/domain.types.ts`) and an entry in `sidebarRoutes`.

**Server data goes through TanStack Query.**
- The single `QueryClient` comes from `app/providers/query/queryClient.ts` (`staleTime` 30 s, no retry on a 4xx).
- `features/<domain>/api/`: one file per Nest controller, one object per file, one function per route, typed by the contracts. Reads pass the `signal` on.
- `features/<domain>/queries/`: one `xxx.queries.ts` per controller. Cache keys come only from `queryKeys.ts`, never written by hand. Every write invalidates and refetches.
- The web receives `Jsonify<T>` of the contract types: dates are strings.

**Errors.** User-facing text always comes from `getErrorMessage(error, situation)` (`shared/errors`), never hard-coded; logging goes through `reportError` only. A failed discreet write shows a toast (`toast.error`, `components/toast`); a failed write in a dialog shows its error in the dialog, which stays open.

**Layout.** `MainLayout` is a CSS grid, exactly `h-dvh` with `overflow-hidden`. The window never scrolls; only `MainContent` (`<main>`, `min-h-0 overflow-y-auto`) does, so `position: sticky` in a page sticks relative to it.

**Styling.** The charter is applied in `assets/css/index.css` (`@theme` tokens, `@utility`, `@layer components`).
- Tokens only: no raw colour in components (`rgb()`, `oklch()`, `gray-*`, `sky-*`...), so dark mode stays possible. Text sizes are `text-caption|label|body|title|heading|display` only. `rounded-sm|md|lg` are overridden (6/10/14px).
- `bg-brand` / `text-brand` (the gradient): the logo and ONE primary action per screen. Domain icon tiles: `tone-tile` with `domainToneMap` (`shared/styles`).
- Every button uses `.btn` and a variant (`.btn-primary|accent|soft|secondary|ghost|danger`, `.btn-lg`, `.btn-icon`).
- Component-specific styles go in a sibling CSS file in `@layer components`, imported by the component. Tailwind utilities stay in the JSX for one-off layout.
- Shadows are `shadow-card|card-hover|float|brand`, all tinted by `--shadow-tint`. Durations are `--motion-fast|base|slow` (150/250/400ms).
- Motion: a global `prefers-reduced-motion` rule neutralises CSS animations. JS animations (WAAPI, rAF, smooth scroll, exit timers) must check `prefersReducedMotion()` from `@/shared/utils`.

**Widget system** (`components/widgets/`, used by `features/dashboard`). Invariants:
- Domain-agnostic, three levels: the *archetype* (rendering: `Body`, `defaultSize`, `minSize`), the *catalog entry* (code, never persisted; its optional `tone` is presentation only), the *instance* (`{ id, type, size, position }` in grid units, persisted). The default size is copied into the instance when a widget is added, never applied at render time.
- The grid owns placement: `<Widget>` / `WidgetCard` never read size or position and just fill their cell.
- No Tailwind grid utilities on `.widget-grid-frame`, `.widget-grid` or `.widget-cell`: the `utilities` layer would override `widget-grid.css`.
- Durations shared by TS and CSS live in `widget-grid.constants.ts`: keep them in sync with `widget-grid.css`.
- The layout engine is home-made (pure functions in `engine/`, tested with Vitest). No global store (Redux, Zustand), by design.

## API (`apps/api/src`)

- One Nest module per resource (`auth`, `users`, `exercises`, `workout-sessions`), plus `prisma/` (`PrismaService`).
- **Auth**: a JWT (7 days) in an `httpOnly` cookie, checked by `AuthGuard`, which is global (`APP_GUARD`): every route is private unless marked `@Public()`. Controllers read the user with `@CurrentUserId()`.
- **Ownership**: every query is filtered by the token's user, and an id from the client is never used without that check. Someone else's resource gets the same 404 as a missing one. For sessions, `SessionAccessService` does the owned lookups, and `assertAllowed(session, action)` answers 409 when the status forbids the action (`ALLOWED_STATUSES`, `session-access.constants.ts`).
- **Validation**: a global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`): unknown fields give a 400. Route ids go through `ParseUUIDPipe`.
- **Responses**: services annotate their return type with the contracts. `omit: SESSION_OMIT` keeps `ownerId` out of every session response. `Decimal` weights become numbers in one place (`toSetView`). Transitions answer 200 (`@HttpCode`), DELETE answers 204.
- Provided exercises (`ownerId: null`, seeded by `slug`) are read-only: editing one gives a 403.

## Shared contracts (`packages/contracts`)

- Workouts enums (const-object pattern), response types (`ExerciseView`, `SessionView`, `SessionSummary`, `SessionDetail`, `SessionExerciseView`, `SessionSetView`, written with `Date`), request payloads, and `Jsonify<T>` (Date → string).
- The API imports them with `import type` only: a value import would load the `.ts` file at runtime. DTOs `implements` their payload. `apps/api/src/contracts.guard.ts` fails the build if a Prisma enum and its contract drift.

## Code rules

- Strict TS in the web: `strict`, `noUnusedLocals/Parameters`, `verbatimModuleSyntax` (types need `import type`), `erasableSyntaxOnly` (no TS `enum`), `noUncheckedSideEffectImports`. A violation breaks `npm run build`.
- "Enums" are a `const` object plus a same-named type: `export const X = {...} as const; export type X = typeof X[keyof typeof X];` (see `DisplayMode`, `MainDomain`).
- `type`, not `interface`. Props are `readonly` and named `XxxProps`. One default-exported component per file. Barrel `index.ts` files contain re-exports only.
- `@/` (= `src/`, defined in both `vite.config.ts` and `tsconfig.app.json`: keep them in sync) for cross-folder imports, relative paths for siblings.
- SVGs are imported as components with `?react` (svgo strips `stroke-width` and `class`), centralised in `components/icons/library.ts` with an `Icon` suffix, and rendered through `<Icon>` / `<IconButton>`. `Icon` / `Avatar` sizes come from `sizeMapTW` (`sm | md | lg | custom`; with `custom` the caller sizes through `className`).
- **Comments never cite the design docs**: no `§`, `(cadrage V2)`, `(decision B)`, `(V1)`, `step 2`, phase numbers or `docs/...` paths in code, CSS, Prisma schema or tests (test names included). They mean nothing to a reader and go stale. Say the why in plain words, or write no comment. Pointing to code is fine (`see domainToneMap`).

## Repo notes

- `.gitignore` excludes `package-lock.json`. Only `apps/api/package-lock.json` is tracked (committed before the rule). Don't force-add other lockfiles.
- The root `package.json` still lists `react-grid-layout` and `react-router-dom`; neither is used from there.
- `apps/web` declares `react-router-dom`, but most of the code imports `react-router` (its transitive dependency). Import from `react-router` in new code.
- Work happens on `develop`; `main` is still the initial commit.
