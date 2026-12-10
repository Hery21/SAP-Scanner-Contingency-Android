# Design: finish the mobile app

**Date:** 2026-12-10 · **Status:** approved 2026-12-10

Related: [the audit](../../PRD-AUDIT.md), [PLAN.md](../../PLAN.md). Field lists, options, messages and rules of each screen come from the full PRD, copied to `docs/PRD-V1.2-full.md`.

## Intent

Mill operators scan barcodes with a hardware scanner and post loadings. The app should offer all 15 mobile screens of the PRD, running against the mock backend. The real backend is built later.

The PRD is a guide, not a contract. Where this document differs from it, this document wins.

## Goals

- All 15 screens, each of them one spec file in `src/modules` plus a line in the registry.
- Every screen works end to end against the mock in the app.
- A fix to scanning or to the screen layout is made once and reaches every screen.

## Non-goals

- The real backend and the real sign-in (PLAN Phase 10).
- Offline posting and sync.
- iOS, web release, and the legacy stock-take (it has no specification).
- Trying the app on a scanner, until there is one.

## Constraints

- Expo SDK 57; read the versioned docs before writing code (AGENTS.md).
- Android is the release target. English and Indonesian, light and dark.
- The mock runs only in development builds.
- No scanner is available, so nothing scanner-specific can be verified.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| A | Scanner trial first, then screens in groups | Finds device problems early; needs a device |
| **B (chosen)** | Engine first, then all screens | Little rework; no new screen for a while, and an engine feature can be built wrong |
| C | Category by category | A category is done early; APR, the hardest, comes first |

B was chosen by the owner. To limit its risk, each engine step includes one real screen that uses it.

## Step 1: engine

### 1.1 The posting says which screen it is

`loadingType` does not identify a screen: APR, APR SMG and Pulp all use types 1, 2 and 3, and Bin to Bin and IHP Stock Transfer share type 7. Today the mock and the menu builder assume one screen per type.

- The post body gains `screen` (the id of the spec).
- The mock finds the spec and the document prefix by `screen`.
- `loadingType` widens to 1–9, and the "one screen per type" rule leaves the menu builder.
- The contract describes `header` as a map of text values instead of one schema per screen. A new screen then needs no change in `api/`. The backend can tighten this later.

Screen that proves it: APR SMG Loading LCR (type 2, like Pulp).

### 1.2 Scan list with no target

`target` becomes optional. Without it, the operator scans as many as they like and presses Save, which needs at least one batch. This covers the PRD's "scan until F2".

Screen that proves it: Bin to Bin.

### 1.3 Server checks with parameters and reasons

- Aging (Product Aging, Aging Gap) and production line are decided by the server. The app sends them as parameters of the batch check.
- A "not valid" answer may carry a reason, and the lookup has a message for each ("Aging Batch is not valid", "Batch is not valid", "Batch not in inventory").
- The production line is checked on every batch, not only the first as the PRD says, so that a mixed load cannot pass. ALL accepts any line.
- The mock gets batches that fail each reason.

Screen that proves it: APR Loading IWI.

### 1.4 Fields

New fields in `src/spec/fields.ts`: Tare Weight, Target Quantity, Product Aging, Aging Gap, DO TRN, IWI TRN, Prod Line, Dest Plant, Destination Bin. A screen that needs other options spreads the field, as today. Numbers get a pattern; Tare Weight allows decimals.

### 1.5 Contingency block

- The sign-in answer gains `contingencyActive`.
- When it is false, Home says contingency is not active and offers no transaction screen. Settings and sign-out stay.
- The post is also refused with a `CONTINGENCY_INACTIVE` error, because a session lasts 24 hours and the flag can be old.
- The mock has a user for each state.

### 1.6 Saved draft

- The form values, the scanned batches and the idempotency key are written to the device on every change, one draft per user and screen.
- Opening the screen again restores them. A successful post and a sign-out delete them.
- Keeping the key means a post that is sent again after an app restart cannot make a second document.
- Storage: `expo-file-system`.
- PROGRESS.md notes a risk when a session expires during a post (the confirmation can be lost and the load posted twice). Reproduce it and fix it here.

## Step 2: screens

| Order | Screens | Who sees them |
|---|---|---|
| 1 | IHP Scan Receive, Surat Jalan, Stock Transfer (Bin to Bin is done in 1.2) | IHP: `A05` and Loading. Bin to Bin: Loading |
| 2 | APR LCR Truck, LCR Container (IWI is done in 1.3) | `A04` and Loading |
| 3 | APR SMG Packing List (Loading LCR is done in 1.1) | `A04` and Loading |
| 4 | APY LCR Breakbulk, LCR Container (two specs sharing one field list) | `A06` and Loading |
| 5 | Intercompany, with its own Home tile | Loading |

The mock gets a user for `A04`, `A05` and `A06`. Each screen gets an entry in the PRD expectations test.

## Step 3: wrap up

- Success and error messages large enough to read at arm's length, with a different vibration for each.
- Release APK steps (PLAN 6.1). A release build needs the real backend.
- When a scanner arrives: check that it types the code and ends with Enter, check the layout on its screen, and decide on F2.

## Departures from the PRD and the old plan

| Topic | Decision | Why |
|---|---|---|
| One endpoint per screen | One posting endpoint | One client and one mock path |
| F2 Save and F3 Back keys | On-screen Save and Android Back; F2 waits for a scanner | F2 likely needs native code and cannot be tested |
| Offline sync (PLAN Phase 5) | Dropped; the saved draft replaces it | Every scan is checked on the server, and queued posts could load a batch twice |
| Plant options that contradict each other | 5700 APR and APR SMG, 5900 APY, 5200 IHP | The mapping text and the API section agree |
| APR LCR Container with "OD Number" twice | OD Number and OD Item Number | Copy error |
| APR SMG Loading LCR says "LCR Container#" | "LCR#" | Copy error |
| Cancel on the confirm prompt | Returns to the form with everything kept | Not specified |

## Left to the builder

File layout inside `src/modules`, exact message wording where the PRD has none, the shape of the draft file, and the mock's test data.
