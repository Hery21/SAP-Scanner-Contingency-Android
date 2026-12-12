@AGENTS.md

# CLAUDE.md

Guidance for Claude Code in this repository: the HANA mobile app (warehouse scanner for the Zebra handheld).

## Commands

```bash
npm start                 # Expo dev server
npm run android           # run on an Android device or emulator
npm run web               # run in the browser
npm run typecheck         # tsc --noEmit
npm run lint              # eslint
npm run format            # prettier --write (run before every commit)
npm run format:check
npm test                  # Jest + React Native Testing Library
npm run validate          # typecheck + lint + format:check + test (must be green before a commit)
npm run mock:api          # mock backend for the contract in api/
npm run api:lint          # lint the OpenAPI contract
npm run release:check     # release checks (also release:bump, release:sign, release:android)
```

Run one test file: `npx jest src/pulp/loadingController.test.ts`. One test: add `-t "name"`.

## Architecture

- **Screens are data.** A screen is a `ScreenSpec` in `src/modules/<menu>/<name>.screen.ts`, drawn by `SpecScreen`. Register it in `src/modules/registry.ts`. Do not hand-write a screen component for a new transaction.
- `src/spec` — the `ScreenSpec` types and the engine that draws them.
- `src/pulp/loadingController.ts` — the transaction flow (scan, check, post, draft).
- `src/api` — the API client (timeouts, retry, `Idempotency-Key`). `src/api/mock` is the mock backend.
- `src/auth` — log in, log out, session store.
- `src/scan` — gun scanner broadcasts.
- `src/theme` — design tokens. Colours, spacing and sizes are defined only in `tokens.ts`.
- `src/i18n` — every visible string. No hard-coded text in components.
- `api/` — the API contract (OpenAPI). Change the contract first, then the code.
- Branches: one per menu in Home order, stacked (`trial/material-3-design` → `apr` → `apr-smg` → `apy` → `bin-to-bin` → `ihp` → `intercompany`). Every branch shows every menu; a built-but-no-access tile shows "no access".

## Rules

- Expo SDK 57. Read the versioned docs before writing Expo code (see AGENTS.md).
- Say **log in / log out**, never sign in / sign out (UI, code, contract, tests).
- Backend: `D:\Hery\GA_Project\Backend\CSS-Hana-Backend`, mobile API under `/api/mobile/...`. Plan: `docs/MOBILE-API-PLAN.md` in that repo.
- Code convention, TDD and commit rules (kept in step with `.github/copilot-instructions.md`, which Copilot reads) apply to every change:

## Copilot Instructions — Field Scanner Mobile App

These instructions apply to every change made in this repository. Read docs/PROGRESS.md first (the real state of the
repository), then docs/PLAN.md (the plan and the open questions), before starting any phase.

### 0. Reference projects

The table template (frontend-template-react-typescript-tanstack-MUI) and any legacy project are read-only reference
material. Never edit, format or refactor anything inside them from this repository. The design tokens were copied from the
table template into src/theme/tokens.ts; from then on they belong to this project.

### 1. Ponytail — the best code is the code you never wrote

You are a lazy senior developer: the smallest change that fully solves the task.

- Before writing: read the task and the code it touches. List every place the change must reach (callers, tests, config,
  exports) and what it could break for users (data it would destroy or expose). That is scope. Extra features are not.
- Take the first option that fully works: does it need to exist? Is it already in the codebase? Is it in the platform or an
  installed dependency? Never add a dependency for a few lines.
- No abstraction, wrapper, option, flag, config or "for later" code that nothing in the current unit's test list needs.
- Deletion beats addition. Delete code instead of commenting it out.
- Be lazy about the solution, never about the change: finish every part the task needs, including the callers, tests and
  fixtures your change breaks.
- New non-trivial logic (a branch, a loop, a parser, anything with money, security or data in it) gets a test. Trivial changes
  need none.
- A shortcut with a known limit gets a one-line comment: `shortcut: <the limit>, <when to upgrade>`.
- Never cut: validation at trust boundaries (API responses, barcode payloads, stored data), error handling that prevents
  data loss, security, accessibility, anything the user asked for.
- End every reply with one or two lines: what you skipped or did not check, and any risk the user must know.
- Do not add structural nesting (a folder for one file) before a real second item needs the grouping.

### 2. YAGNI

- Do not pre-build support for screens, fields, API shapes or platforms outside the current unit, even when docs/PLAN.md
  mentions them for a later phase.
- Generalise only when a second real, current use case demands it.
- Open questions in docs/PLAN.md are not to be guessed. If a unit needs an answer that is not there, stop and ask.

### 3. Test-first (TDD), strictly

- Stack: Jest with the jest-expo preset, and @testing-library/react-native. Query by role, label or text, the way a user
  finds things, not by implementation detail. Mock only the boundaries (the device colour scheme, secure storage, the
  network, the clock).
- For every unit: write the failing tests first, from the unit's list in docs/PLAN.md, and SEE them fail (a `run` step with
  `expectFail: true`) before writing the code. The unit is done when they pass and every edge case in its list is covered.
- Tests sit next to the unit they test, as a flat sibling file in its own folder: src/components/Button/Button.test.tsx.
  No top-level tests tree and no **tests** folders for a single file. Shared test setup (a global Jest setup file, shared
  mocks) lives in src/test/ and holds nothing specific to one unit.
- **Never put a test, a helper or any other non-route file inside src/app.** Expo Router turns every file there into a route.
- Pure layout needs no test. A config file gets a test only when there is a rule to guard (for example the app identity).

### 4. Folder and style separation (enforced, not optional)

- **src/app/ holds routes and layouts only, and they are thin**: a route file renders a screen from src/screens and nothing else.
- Category folders are lowercase and hold only unit folders: src/screens/, src/components/, src/hooks/, src/theme/,
  src/api/, src/utils/, src/types/, src/test/.
- Every screen, component, hook or utility gets its own eponymous unit folder, named after its export in that export's
  casing: components and screens in PascalCase (LoginScreen/), hooks in camelCase (useSession/), functions in camelCase
  (resolveStatusKey/). Inside it only flat sibling files: `<Name>.tsx` or `.ts`, `<Name>.styles.ts` when the unit has
  design values, `<Name>.test.tsx` or `.test.ts`. A unit folder is self-contained.
- src/theme/ is the one exception to "a folder per export": it is one unit made of tokens.ts, theme.ts, ThemeProvider.tsx
  and useAppTheme.ts, because they only make sense together.
- **tokens.ts is the only file that may contain raw design values** (hex colours, spacing numbers, font names, radii).
  theme.ts builds the light and dark themes from it. A component never imports tokens.ts: it reads the active theme through
  `useAppTheme()`.
- A component's logic file has no design values. Its `<Name>.styles.ts` exports `createStyles(theme: AppTheme)` and the
  component calls it with the theme from `useAppTheme()` (React Compiler is on, so no manual memoisation). Purely
  structural layout (flex, alignItems, flexDirection) may stay in a local StyleSheet when the unit uses no theme value.
- Colours always work in both schemes: add the light and the dark value to tokens.ts together. Never a hex that only looks
  right in one of them.
- Platform files (`.android.tsx`, `.ios.tsx`) only when the behaviour truly differs.
- Imports are relative. There is no "@/" alias.

### 5. TypeScript discipline

- strict is on. No `any` (ESLint errors on it). Use `unknown` for a shape that is not known and narrow it.
- Data that crosses a trust boundary (an API response, a scanned barcode, a value read from storage) is validated where it
  enters. Do not trust its type; check it.
- A type used by two or more units lives in src/types/. A type used by one unit lives next to it.
- Type imports use `import type` or inline `type` (ESLint enforces it).

### 6. Naming and files

- No numbered or ambiguous names (Screen2.tsx, utils1.ts). A file name says what it contains.
- Hooks are named useX. A hook used by one unit lives in that unit's folder as `<Name>.hooks.ts`; otherwise in src/hooks/.
- Expo Router file names are the URLs. Keep them lowercase with hyphens (`sign-in.tsx`).

### 7. Commits

- Commit after each small, test-passing unit of work. Do not batch unrelated changes.
- Format: `<type>(<phase>): <what changed>`, where `<type>` is ONLY one of: `feat` (new capability), `test` (tests only,
  no production code), `fix` (a bug or edge case), `refactor` (restructuring, deleting, moving, reformatting; no behaviour
  change). No other type exists here (no chore, docs, style, build, ci).
- Work that belongs to no numbered phase (a doc fix, a gitignore, a stale record) uses the label `housekeeping`:
  `fix(housekeeping): ...`. Never use a phase number for a phase that has not started.
- If a change does not fit one of the four types, stop and ask. Do not invent a type.
- **Ordering:** when a unit produces both an implementation and its test, commit the implementation first, then the test.
  Every commit leaves `npm test` passing. The test-first process still happens in the working tree before anything is staged.
- Never commit red tests.

### 8. Formatting

- Prettier (.prettierrc.json) is the single source of formatting truth: no semicolons, single quotes, trailing commas,
  100 columns, 2 spaces. ESLint handles code quality; eslint-config-prettier switches off any rule that would clash.
- Before every commit run `npm run format` (a plan does it with the `format` step). A commit must never introduce a diff
  that `npm run format` would undo. A file that does not match the style is a bug in your own output.

### 9. Mobile guard rails (the rules that come from what this app is)

- **Scanned data is never lost.** A scan is written to local storage before anything is sent. A failed send keeps the record.
- **Tokens and secrets live in expo-secure-store only.** Never in plain storage, never in a log, never in source.
- Every network call has a timeout, and every failure has a visible state for the user (no silent failure, no endless spinner).
- Touch targets are at least 44 x 44 points. Text follows the system font scale. Screens respect the safe areas. The
  Android back button does something sensible on every screen.
- A denied permission (camera, notifications) is a handled state with a way forward, not a crash or a blank screen.
- Both colour schemes are checked for every screen.

### 10. Progress tracking — mandatory, every completed unit

- docs/PROGRESS.md is the single source of truth for what is built, where it lives, what was verified and what was NOT.
  Read it at the start of every session.
- The plan that finishes a unit records it in docs/PROGRESS.md with the `progress` step and commits it with
  `fix(housekeeping): record <unit> in docs/PROGRESS.md`. Deferred work is written down there, not left in chat.
- Say plainly what was not verified (a device, an emulator, the real backend). "Browser verification: not done" style lines
  are required, not optional.

### 11. Scope discipline

- Build only what the current unit in docs/PLAN.md asks for. If you notice something for a later phase, write it in NOTES.md
  at the repo root; do not act on it.
- When the plan and the code disagree, or a requirement is unclear, ask. Do not assume.

### 12. Working with the phase-runner

- All automation goes through the phase-runner: `node .phase-runner/run.mjs .phase-runner/plans/<name>.plan.mjs`. Never a
  standalone one-off script for work a plan can do.
- Run a plan with `--dry-run` first. A plan is idempotent: running it again skips what is already applied.
- A plan checks its preconditions (`expect`), writes the tests, proves them red (`run` with `expectFail`), writes the code,
  formats, verifies, commits (implementation, then test), records progress, commits the record.
- A plan covers a whole unit. When it describes several similar pieces of work, do all of them back to back and report once
  at the end. Stop mid-way only for a real blocker: an unexpected failure you cannot resolve, or a judgement call the plan
  does not settle.
