# Finish the mobile app: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** All 15 mobile screens of the PRD work against the mock backend.

**Architecture:** A screen is a `ScreenSpec` drawn by `SpecScreen` and driven by `src/pulp/loadingController.ts`. Tasks 1–7 widen that engine, each of the first three with one real screen; tasks 8–12 are the remaining screens; 13–14 wrap up.

**Tech Stack:** Expo SDK 57, TypeScript strict, expo-router, Jest + @testing-library/react-native, OpenAPI contract in `api/`.

**Spec:** [docs/superpowers/specs/2026-12-10-finish-mobile-app-design.md](../specs/2026-12-10-finish-mobile-app-design.md). Screen details: `docs/PRD-V1.2-full.md`.

## Global Constraints

- Read https://docs.expo.dev/versions/v57.0.0/ before writing code that touches Expo APIs.
- Follow `.github/copilot-instructions.md`, with one exception: tasks are run directly, not through `.phase-runner`.
- Commits are only `feat`, `test`, `fix` or `refactor`, as `<type>(<label>): <what>`. Implementation before test, every commit green; if the implementation alone would be red, commit both together. End each message with the session's `Co-Authored-By` line.
- Tests first, and seen failing. Every task ends with `npm run format` and then `npm run validate` passing.
- No new dependency except `expo-file-system` (Task 6, `npx expo install expo-file-system`).
- Every user-facing text exists in English and Indonesian.
- No raw colour, size or font in a component.
- Mock backend only. No change to sign-in beyond `contingencyActive`.

## Review Focus

1. The scanner fires while the Save prompt is open or a post is running: the batch must not be added (Task 3).
2. A saved draft no longer fits its screen (a field renamed, an option removed, a broken file): the screen opens with defaults, no crash (Task 7).
3. IHP Stock Transfer with the same source and destination: refused before posting (Task 8).
4. Contingency goes off while a user is signed in: the post is refused and the scans stay (Tasks 5 and 7).
5. The app is killed after a post is sent but before the answer: saving again gives the same document, not a second one (Task 7).

---

### Task 1: A posting says which screen it is

**Files:**
- Modify: `src/spec/types.ts`, `src/spec/engine.ts`, `src/api/mock/pulpMock.ts`, `api/components/schemas/LoadingRequest.yaml`, `api/components/examples/pulp.loadings.json`, `api/openapi.yaml` (version 0.4.0), `api/CHANGELOG.md`
- Delete: `api/components/schemas/LoadingHeader{Iwi,LcrBreakbulk,LcrContainer}.yaml`
- Modify: `src/devtools/menuBuilder/{validate,screenEdit,builderReducer,guide}.ts`, `src/modules/pulp/prdExpectations.ts`, the three `src/modules/pulp/*.screen.ts` (add `docPrefix`)
- Test: `src/pulp/{pulpContract,pulpClient}.test.ts`, `src/api/mock/pulpMock.test.ts`, `src/screens/SpecScreen/SpecScreen.test.tsx`

**Interfaces:**
- Produces: `type LoadingType = 1|2|3|4|5|6|7|8|9`; `ScreenSpec.post: { path; loadingType: LoadingType; docPrefix: string; success }`; `buildPostBody` returns `{ screen: spec.id, loadingType, header, batches }`.

- [ ] **Step 1:** Write failing tests: `buildPostBody(loadingIwi, …).screen === 'pulp.loadingIwi'`; the mock refuses (400) a body with an unknown `screen` or with a `loadingType` that is not that screen's; the mock takes the prefix from `post.docPrefix` (`IWI`, `LCR`, `LCRC`); posting is allowed when `holds(spec.visibleWhen, user)` and 403 otherwise; a check is allowed for any user with `loading` and their own `whCode`.
- [ ] **Step 2:** Run `npx jest src/api/mock src/pulp` and see them fail.
- [ ] **Step 3:** Implement. The contract becomes one request object: `screen` string, `loadingType` integer 1–9, `header` object with `additionalProperties: {type: string, minLength: 1}`, `batches` as now. Replace the per-header tests of `pulpContract.test.ts` with one that checks those four properties. In the menu builder allow 1–9, remove the "used by another screen" warning, and have it write `docPrefix`.
- [ ] **Step 4:** Make the `describe.each(SCREENS…)` blocks in `pulpMock.test.ts` and `SpecScreen.test.tsx` key by `screen.id`, and take plant, SLoc, prefix and signed-in user from the spec instead of assuming Pulp.
- [ ] **Step 5:** `npm run validate` passes, then commit `feat(engine): a posting says which screen it is`.

### Task 2: APR SMG Loading LCR, and one PRD check for all screens

**Files:**
- Create: `src/modules/aprSmg/loadingLcr.screen.ts`, `src/spec/access.ts`
- Move: `src/modules/pulp/prdExpectations.ts` → `src/modules/prdExpectations.ts`; `pulpScreens.test.ts` → `src/modules/screens.test.ts`
- Modify: `src/spec/fields.ts`, `src/modules/registry.ts`, `src/api/mock/mockScenarios.ts`, `tools/mock-api/scenarios.mjs`, `src/spec/userProfile.ts`

**Interfaces:**
- Produces, in `fields.ts`: `withOptions(field: SelectFieldDef, values: readonly string[]): SelectFieldDef`; `lookup.batchNoGrade` (check `batch`, params `whCode, plant, sloc, material`).
- Produces, in `access.ts`: `loadingIn(whCode?: string): readonly Condition[]` (the Loading flag, plus the warehouse when given). `PULP_ACCESS` becomes `loadingIn('A01')`.
- Produces: `PRD_SCREENS: readonly PrdScreen[]`; `PrdScreen.list: 'scan' | 'scan-open' | 'retrieve'`.

- [ ] **Step 1:** Add the PRD entry and a test that the `apr` mock user (`A04`, Loading) sees APR SMG and `operator` does not. Fields in order: `whCode, whLoc, plant [5700], sloc, transId, deliverTo, sourceStorage, odNumber, odItem, notaNo, quantity, material`. `loadingType` 2, prefix `LCR`, success `LCR posted. LCR# {docId}` / `LCR diposting. LCR# {docId}`, list `scan` to `quantity` with `lookup.batchNoGrade`.
- [ ] **Step 2:** Run `npx jest src/modules` and see it fail.
- [ ] **Step 3:** Write the spec. Replace the `aprSmg` `soon` node in `registry.ts` with a menu node holding it. Add the `apr` user to both mock scenario tables. The mock accepts the batch check with or without `specialGrade`; `BatchCheckRequest.yaml` requires only `whCode, plant, batch`.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(screens): APR SMG Loading LCR`.

### Task 3: Scan list with no target, and Bin to Bin

**Files:**
- Modify: `src/spec/{types,engine,fields}.ts`, `src/pulp/loadingController.ts`, `src/screens/SpecScreen/SpecScreen.tsx`, `src/i18n/messages.ts` and `locales/`, `src/modules/registry.ts`
- Create: `src/modules/binToBin/binToBin.screen.ts`

**Interfaces:**
- Produces: `ScanList` scan mode has `target?: string`; `LoadingController.askToSave(): void` sets phase `confirming` when the form is complete; `F.destBin` (`Destination Bin` / `Bin Tujuan`, text).

- [ ] **Step 1:** Failing tests, engine: with no target, `targetOf` is null, `acceptScan` adds without limit and `done` is false, `isComplete` is true from one batch. Controller: `scan` while phase is `confirming` or `posting` adds nothing. Screen: no progress bar, a count line instead; Save is disabled with no batch; Save opens the Save/Cancel prompt, and Cancel keeps the batches.
- [ ] **Step 2:** Run `npx jest src/spec src/pulp src/screens/SpecScreen` and see them fail.
- [ ] **Step 3:** Implement. Bin to Bin: fields `whCode, whLoc, plant, sloc, destBin, material`; `loadingType` 7, prefix `TP`, success `Bin had been changed. ID# {docId}` / `Bin sudah diubah. ID# {docId}`; `lookup.batchNoGrade`; visible with `loadingIn()`. The `binToBin` Home node opens the screen directly.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(screens): scan without a target, and Bin to Bin`.

### Task 4: Reasons for a refused batch, and APR Loading IWI

**Files:**
- Modify: `src/spec/{types,engine,fields}.ts`, `src/pulp/{pulpClient,loadingController}.ts`, `src/api/mock/pulpMock.ts`, `api/components/schemas/{BatchCheckRequest,ValidationResult}.yaml`, `src/modules/registry.ts`
- Create: `src/modules/apr/loadingIwi.screen.ts`

**Interfaces:**
- Produces: `Lookup.reasons?: Readonly<Record<string, Localized>>`; `CheckAnswer` invalid is `{ kind: 'invalid'; reason?: string }`; `acceptScan(list, values, batches, raw, inInventory, reason?: string)`; `lookup.batchAged` (params `whCode, plant, sloc, material, prodLine, prodAging, agingGap`; reasons `AGING` = `Aging Batch is not valid` / `Umur batch tidak valid`, `PRODUCTION_LINE` = `Batch is not valid` / `Batch tidak valid`).
- Produces fields: `doTrn` (`DO TRN`), `tareWeight` (`Tare Weight` / `Berat Tara`, pattern `^[0-9]+([.][0-9]+)?$`), `targetQuantity` (`Target Quantity` / `Target Jumlah`, same pattern as `quantity`), `prodLine` (`Prod Line` / `Lini Produksi`, `1,2,3,4,ALL`), `prodAging` (`Product Aging` / `Umur Produk`) and `agingGap` (`Aging Gap` / `Selisih Umur`), both `^[0-9]+$`.

- [ ] **Step 1:** Failing tests. Mock rule for a `batchAged` check: batch `Bnnn` is `nnn` days old, on line `((nnn-1) % 4)+1`; valid when `age <= prodAging` and `age >= prodAging - agingGap`; `prodLine` `ALL` accepts any line. With aging 20 and gap 15: `B010` on `ALL` is valid, `B004` and `B021` answer `AGING`, `B010` on line 1 answers `PRODUCTION_LINE`. The controller shows the reason's message; an unknown reason shows `notFound`.
- [ ] **Step 2:** Run `npx jest src/api/mock src/pulp src/spec` and see them fail.
- [ ] **Step 3:** Implement. Screen fields: `whCode, whLoc, plant [5700], sloc (default 7201), portId, transId, doTrn, containerId, containerType, sealNo, tareWeight, targetQuantity, quantity, material, sourceStorage, destStorage [MRW,MRC,SRC,SRW], prodLine, prodAging, agingGap`. `loadingType` 1, prefix `IWI`, success as Pulp Loading IWI, visible with `loadingIn('A04')`. The `apr` node becomes a menu.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(screens): APR Loading IWI with aging and production line checks`.

### Task 5: Contingency block

**Files:**
- Modify: `src/auth/{parseSignInResponse,errorCodes}.ts`, `api/components/schemas/{SessionUser,ErrorCode}.yaml`, `api/components/examples/{auth.sign-in,errors}.json`, both mock scenario tables, `src/api/mock/{mockFetch,pulpMock}.ts`, `src/i18n/locales/`, `src/screens/MenuScreen/MenuScreen.tsx`, `src/screens/SpecScreen/SpecScreen.tsx`

**Interfaces:**
- Produces: `SessionUser.contingencyActive: boolean` (required by the parser, so an older stored session signs in again); error code `CONTINGENCY_INACTIVE` (403); mock user `nocontingency`.

- [ ] **Step 1:** Failing tests: a sign-in answer without `contingencyActive` is rejected; for `nocontingency` Home shows no tiles, the text `Contingency is not active. Transactions are blocked.` / `Kontingensi tidak aktif. Transaksi diblokir.`, and still Sign out; a screen opened by its route shows the same text and no form; the mock answers a post from that user with `CONTINGENCY_INACTIVE` and the controller keeps the batches.
- [ ] **Step 2:** Run `npx jest src/auth src/screens src/api/mock` and see them fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(engine): block transactions when contingency is not active`.

### Task 6: Draft store

**Files:**
- Create: `src/pulp/draftStore/{draftStore,fileDraftAdapter,webDraftAdapter,defaultDraftStore}.ts`, `draftStore.test.ts`

**Interfaces:**
- Produces: `type Draft = { values: Values; batches: readonly string[]; scannedAt: Readonly<Record<string, number>>; key: { value: string; body: string } | null; posted?: string }`.
- Produces: `DraftStore = { load(user, screen): Promise<Draft | null>; save(user, screen, draft): Promise<void>; clear(user, screen): Promise<void>; clearAll(): Promise<void> }`; `createDraftStore(adapter)`; `defaultDraftStore`. `user` is `employeeId`.

- [ ] **Step 1:** Failing tests with a fake adapter: save then load round-trips; other user or screen gives null; broken JSON and wrong types give null and remove the file; a failing adapter never throws; `clearAll` empties it.
- [ ] **Step 2:** Run `npx jest src/pulp/draftStore` and see them fail.
- [ ] **Step 3:** Implement, following `src/auth/sessionStore.ts`. Device: `expo-file-system`, one `drafts` directory in the document directory. Web (development): `localStorage`.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(engine): a store for drafts`.

### Task 7: Keep the draft while the operator works

**Files:**
- Modify: `src/pulp/loadingController.ts`, `src/screens/SpecScreen/useLoadingForm.ts`, `src/screens/MenuScreen/MenuScreen.tsx`

**Interfaces:**
- Consumes: `Draft`, `defaultDraftStore`.
- Produces: `LoadingDeps.draft?: { load(): Promise<Draft | null>; save(draft: Draft): Promise<void>; clear(): Promise<void> }`.

- [ ] **Step 1:** Failing controller tests:
  - a second controller on the same draft shows the values and batches of the first, and `start()` runs the server checks again;
  - values whose field is gone or whose option no longer exists are dropped, and the user's own fields come from the user, not the draft;
  - a retrieve screen restores values only;
  - the draft, with its key, is saved before `post` is called, and a second controller sends the same key;
  - success clears the draft; if no listener is left, it saves `posted` instead, and the next controller shows that document number once;
  - a refused post (`CONTINGENCY_INACTIVE`, `TOKEN_INVALID`) keeps the draft.
- [ ] **Step 2:** Add a failing test for the note in `docs/PROGRESS.md` about a session that expires during a post: with the real `AuthProvider`, sign in again and save again, and exactly one document exists.
- [ ] **Step 3:** Run `npx jest src/pulp src/screens/SpecScreen` and see them fail.
- [ ] **Step 4:** Implement. Sign out calls `defaultDraftStore.clearAll()` before `signOut()`; an expired session does not.
- [ ] **Step 5:** `npm run validate` passes, then commit `feat(engine): scans survive leaving the screen and restarting the app`.

### Task 8: IHP, three screens

**Files:**
- Create: `src/modules/ihp/{scanReceive,suratJalan,stockTransfer}.screen.ts`
- Modify: `src/spec/{types,engine,fields}.ts`, `src/modules/{registry,prdExpectations}.ts`, both mock scenario tables, `src/api/mock/pulpMock.ts` and `BatchCheckRequest.yaml` (accept the two new parameter sets, same `Bnnn` batches)

**Interfaces:**
- Produces: `SelectFieldDef.differsFrom?: string` (error `Choose a different <label>` / `Pilih <label> yang berbeda`); `lookup.batchByPlant` (params `whCode, plant`); `lookup.batchAtSource` (params `whCode, plant, sourceStorage`); mock user `ihp` (`A05`).

All use plant `[5200]`, `whCode, whLoc, plant` first, a scan list with no target, and `loadingIn('A05')`.

| Screen | Extra fields | Type, prefix | Lookup and "not found" | Success (`… Document ID# {docId}`) |
|---|---|---|---|---|
| IHP Scan Receive | none | 8, `SR` | `batchByPlant`, `Batch not in inventory` | `Scan Received processed completely.` |
| IHP Surat Jalan | `sourceStorage [IHP]`, `destStorage [APY,BM1,CY,PACK,PULP]` | 9, `SJ` | `batchByPlant`, `Batch not in inventory / not grading` | `Surat Jalan processed completely.` |
| IHP Stock Transfer | `sourceStorage` and `destStorage [2403,2404,2407,2408,2409,2501,2504]`, destination `differsFrom` source | 7, `TP` | `batchAtSource`, `Batch not in source location / not grading yet` | `Transfer posting processed completely.` |

- [ ] **Step 1:** Failing tests: the three PRD entries, and the `differsFrom` rule (equal values block scanning and saving).
- [ ] **Step 2:** Run `npx jest src/modules src/spec` and see them fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(screens): IHP`.

### Task 9: APR LCR Truck and LCR Container

**Files:** Create `src/modules/apr/{loadingLcrTruck,loadingLcrContainer}.screen.ts`; modify `registry.ts`, `prdExpectations.ts`.

Both: plant `[5700]`, scan to `quantity`, `loadingIn('A04')`.

| | LCR Truck | LCR Container |
|---|---|---|
| Fields | `whCode, whLoc, plant, sloc, transId, deliverTo, sourceStorage, odNumber, odItem, quantity, material, iwiTrn, notaNo` | `whCode, whLoc, plant, sloc (7201), transId, odNumber, odItem, containerId, containerType, sealNo, quantity, material, sourceStorage, destStorage [MRW,MRC,SRC,SRW], prodLine, prodAging, agingGap` |
| Type, prefix | 2, `LCR` | 3, `LCRC` |
| Lookup | `batchNoGrade` | `batchAged` |
| Success | `LCR Truck successfully posted. LCR# {docId}` | `LCR Container posted. Container# {docId}` |

New field: `iwiTrn` (`IWI TRN`).

- [ ] **Step 1:** Failing PRD entries. **Step 2:** `npx jest src/modules` fails. **Step 3:** Write the specs. **Step 4:** `npm run validate`, commit `feat(screens): APR LCR Truck and LCR Container`.

### Task 10: APR SMG Packing List

**Files:** Create `src/modules/aprSmg/packingList.screen.ts`; modify `registry.ts`, `prdExpectations.ts`.

Fields `whCode, whLoc, plant [5700], sloc, transId, odNumber, odItem, quantity, material`; type 5, prefix `PACK`; `batchNoGrade`; success `Packing List successfully posted. Pack No. {docId}`; `loadingIn('A04')`.

- [ ] **Step 1:** Failing PRD entry. **Step 2:** `npx jest src/modules` fails. **Step 3:** Write the spec. **Step 4:** `npm run validate`, commit `feat(screens): APR SMG Packing List`.

### Task 11: APY LCR Breakbulk and LCR Container

**Files:** Create `src/modules/apy/{lcrFields.ts,loadingLcrBreakbulk.screen.ts,loadingLcrContainer.screen.ts}`; modify `registry.ts`, `prdExpectations.ts`, both mock scenario tables (user `apy`, `A06`).

`lcrFields.ts` exports the one list both use: `whCode, whLoc, plant [5900], sloc (9201), transId, containerId, containerType, sealNo, tareWeight, sourceStorage [MYW,MYC], destStorage [916], specialGrade, odNumber, odItem, quantity, material`. Both: type 3, prefix `LCRC`, `lookup.batch`, success `LCR APY successfully posted. LCR# {docId}`, `loadingIn('A06')`. Titles `Loading LCR Breakbulk` and `Loading LCR Container`.

- [ ] **Step 1:** Failing PRD entries. **Step 2:** `npx jest src/modules` fails. **Step 3:** Write the files. **Step 4:** `npm run validate`, commit `feat(screens): APY`.

### Task 12: Intercompany

**Files:** Create `src/modules/intercompany/intercompany.screen.ts`; modify `registry.ts`, `prdExpectations.ts`, `src/components/Icon/Icon.tsx` (an `intercompany` icon).

Fields `whCode, whLoc, plant, destPlant, sloc, transId, deliverTo, sourceStorage, specialGrade, odNumber, odItem, quantity, notaNo, material`; new `destPlant` (`Dest Plant` / `Plant Tujuan`, `5200,5220,5230,5700`). Type 6, prefix `INT`, `lookup.batch`, success `Intercompany Breakbulk successfully posted. LCR# {docId}`, `loadingIn()`. The Home node opens the screen directly.

- [ ] **Step 1:** Failing PRD entry and a test that `operator` sees the tile. **Step 2:** `npx jest src/modules src/screens/MenuScreen` fails. **Step 3:** Implement. **Step 4:** `npm run validate`, commit `feat(screens): Intercompany`. No `soon` node is left in `registry.ts`.

### Task 13: Feedback an operator notices

**Files:** Modify `src/screens/SpecScreen/SpecScreen.tsx`, `src/components/FeedbackBanner/FeedbackBanner.tsx`.

- [ ] **Step 1:** Failing tests with `Vibration.vibrate` mocked: a posted notice vibrates `[0, 80, 80, 80]`; a refused or failed one `600`; the same notice vibrates once.
- [ ] **Step 2:** Run `npx jest src/screens/SpecScreen` and see them fail.
- [ ] **Step 3:** Implement; the banner's main text uses `theme.typography.size.titleSmall`.
- [ ] **Step 4:** `npm run validate` passes, then commit `feat(screens): a result you can feel and read`.

### Task 14: Records

**Files:** Modify `docs/PROGRESS.md`, `docs/PLAN.md`, `src/spec/README.md`, `src/api/README.md`.

- [ ] **Step 1:** `docs/PLAN.md`: mark the units done, drop Phases 4.1 and 5 (replaced by the saved draft), and point to the design.
- [ ] **Step 2:** `docs/PROGRESS.md`: what was built, and what was not verified (no device, no scanner, no real backend; F2 not built; APK distribution, PLAN 6.1, waits for the backend). List the checks for when a scanner arrives: it types the code and ends with Enter, the layout fits its screen, and F2.
- [ ] **Step 3:** The two READMEs: the new mock users (`apr`, `apy`, `ihp`, `nocontingency`) and the posting body.
- [ ] **Step 4:** Open the app (`npm run web`) and post one loading as each of `operator`, `apr`, `apy` and `ihp`; write the result into PROGRESS.md.
- [ ] **Step 5:** Commit `fix(housekeeping): record the finished screens`.
