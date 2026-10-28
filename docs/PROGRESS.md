## Project Progress

Last updated: 2026-09-15
Last updated by: the phase-runner (plans in .phase-runner/plans/)
Read this file FIRST in every session, before any other context file. It reflects the actual state of the repository,
not a conversation summary. The plan it tracks is docs/PLAN.md.

### How to keep this file accurate

Every plan that finishes a unit of work records it here in the SAME run (the `progress` step), then commits it with
`fix(housekeeping): record ... in docs/PROGRESS.md`. Do not let this file fall out of sync with the repo. Say plainly what
was NOT verified (a device, an emulator, a real backend) instead of leaving it out.

### Overall status

- Total tests passing: 0
- Test files: 0
- npm run typecheck: not run since the template was copied (it has known errors in the demo files that 0.1 removes)
- npm run lint: same
- npm run format:check: not set up yet (0.1 adds it)
- Last build of an APK: never (0.5)

### Project

- What it is: an internal company app for field operators. A scanner device scans barcodes; the scanned data is managed in
  the app and sent to the backend, and it must work offline.
- Platforms: Android and iOS. No web.
- First screen to build: Login. First screen to view data: cards, not a table.
- Visual identity: the same as the table template (navy and purple, compact enterprise feel, Inter, light and dark mode
  with a manual switch, status colours). Values are copied into src/theme/tokens.ts in 0.2.

### Phase 0 — Foundations

Status: in progress. Units 0.1 to 0.5 are in docs/PLAN.md. A unit appears below once it is done.

### Phase 1 — Login

Status: not started. Blocked on the answers in docs/PLAN.md, "Open questions".

### Phase 2 — App shell and bottom tabs

Status: not started.

### Phase 3 — Scanner

Status: not started. Blocked on the scanner question in docs/PLAN.md, "Open questions".

### Phase 4 — Scanned data as cards

Status: not started.

### Phase 5 — Offline storage and sync

Status: not started.

### Phase 6 — Release

Status: not started.

### Deferred and known gaps

- The manual light/dark choice is not remembered after the app is closed. It needs a storage decision that belongs to
  Phase 5 (offline storage); until then 0.2 keeps the choice in memory only.
- Scanner hardware (a dedicated scanner device) versus the phone camera is undecided (docs/PLAN.md, "Open questions").
- App identity (name, slug, URL scheme, Android package, iOS bundle id) is still the experiment's: react-camera-app-native.
  Unit 0.4.
- The Expo SDK is 57. SDK 58 exists. Staying on 57 is a decision (docs/PLAN.md), not an accident.
