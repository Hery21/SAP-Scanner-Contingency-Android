# Audit: PRD V1.2 (mobile section) vs `hana-mobile`

**Date:** 2026-12-10 · **Branch:** `trial/material-3-design`

**Source:** "SAP HANA Contingency V1.2" PRD, mobile parts (mockups B.1–B.10, 5.2, 6.2, 7.2, section 11). [PRD.md](PRD.md) holds only Login, Home and Pulp, so most requirements below are not in this repo.

## Summary

- 3 of the 15 mobile screens are built (Pulp).
- The screen engine cannot yet express much of what the other 12 need.
- The app's API contract differs from the PRD's proposed one.
- The contingency gate, which blocks mobile transactions when contingency is not active, is missing.
- [PLAN.md](PLAN.md) includes offline sync and legacy stock-take, which the PRD does not ask for.

## 1. Done and matching the PRD

| PRD | Status in app |
|---|---|
| B.1 Login (username, password, eye toggle, required-field errors) | Done. Username and password lengths (3–30 and 6–50) are not enforced, by owner decision in unit 7.5. |
| B.2 Home with 6 tiles | Done, but only Pulp opens screens. The other 5 open a "not available yet" page. |
| 3.1 Loading IWI, 3.2 LCR Breakbulk, 3.3 LCR Container | Done as spec files. Field lists, defaults and options match; a test (`prdExpectations.ts`) guards them. |
| Pulp needs `WHCode = A01` and `Loading = X` | Done. |
| Server checks for material, batch, IWI and material-in-IWI | Done. |
| Confirm Save/Cancel, post, success message with document ID | Done. |
| Special grades from a master table | Done. |

Also built, though the PRD does not mention them: English and Indonesian, light and dark theme, release tooling, mock API and a menu builder tool.

## 2. Not yet built

### Screens (12 of 15)

| Category | Screens |
|---|---|
| APR | Loading IWI (TRN by Container), LCR Truck, LCR Container |
| APR SMG | Loading LCR, Packing List |
| APY | LCR Breakbulk, LCR Container (one form, two titles) |
| Bin to Bin | Bin to Bin |
| Intercompany | Intercompany. It is not in the PRD's Home tile list, so its entry point is unclear. |
| IHP | Scan Receive, Surat Jalan, Stock Transfer |

### Gaps in the screen engine (`src/spec/types.ts`)

1. **Aging validation.** Product Aging and Aging Gap are checked against the batch's `QDatu` date ("Aging Batch is not valid"). Needed by APR IWI and APR LCR Container.
2. **Production line check.** The first scanned batch must match the chosen line (1–4), otherwise "Batch is not valid".
3. **Scan list with no target quantity.** Bin to Bin and the IHP screens scan until F2. Only "scan until quantity" and "retrieve" exist.
4. **F2 Save and F3 Back hardware keys.** No key handler exists.
5. **Loading types 6–9.** `loadingType` is limited to `1 | 2 | 3 | 4 | 5`.
6. **Actions other than posting a loading.** Bin to Bin updates `FGInventory.BIN`; IHP Stock Transfer changes the SLoc.
7. **Option lists.** The field library fixes plants 5100/5103/5120 and storage types MKW/MKC/PFW/PFC. Also needed:
   - Plant 5700 (APR, APR SMG), 5900 (APY), 5200 (IHP)
   - Destination types MRW/MRC/SRC/SRW
   - IHP destinations APY/BM1/CY/PACK/PULP
   - IHP SLocs 2403, 2404, 2407, 2408, 2409, 2501, 2504
   - Production line 1–4 and ALL
   - Destination plant 5200/5220/5230/5700
8. **Fields.** Tare Weight, Target Quantity, Product Aging, Aging Gap, DO TRN, IWI TRN, Prod Line, Dest Plant.
9. **Batch validation without a material.** IHP checks by WH code, plant and batch only ("not grading", "not in source location").
10. **Access rules.** Only Pulp's exists. The `Condition` mechanism supports the rest:

| Category | Rule |
|---|---|
| APR, APR SMG | `A04` and Loading |
| APY | `A06` and Loading |
| IHP | `A05` and Loading |
| Bin to Bin, Intercompany | Loading only |

### Cross-cutting behaviour

- **Contingency gate (most important).** Mobile menus and transactions must be available only when `ContingencyStatus.ActiveStat = 'X'`. The login response is meant to carry `contingencyActive`. Nothing in `src` or `api` reads it, so the app would allow posting while contingency is off.
- **Sign-in with `Loading` not set.** Whether such a user is rejected was not verified.
- **A batch cannot be loaded twice.** The PRD relies on the server's blank-status check. The app's duplicate warning covers only the current run.

## 3. Differences

| Topic | PRD | App |
|---|---|---|
| Login | `POST /api/v1/mobile/auth/login`; user has `userId, username, role, department, whCode, whLocation, loadingAuthorized, contingencyActive` | `/api/v1/auth/sign-in`; user has `employeeId, userName, name, roles, whCode, whLoc, loading`. No department or contingency flag. |
| Posting | One endpoint per screen, e.g. `/mobile/transactions/pulp-iwi`, with `{plant, loadingType, batches, parameters, material, sloc, sourceStrg, …}` | One `/api/v1/pulp/loadings` with `{loadingType, header, batches}` and an idempotency key |
| Validation endpoints | None | Material, batch, IWI, material-in-IWI, IWI batches, plus special grades |
| Menu | `GET /mobile/menus` returns the allowed menus | Built in the app from the user profile |
| Forgot password | Web only | Also on the mobile sign-in screen (extra) |
| Sign-in method | Not specified | PLAN Phase 10 assumes LDAP or Keycloak behind the backend, with a 24-hour token |
| Offline | Online user; validation against the central contingency database | PLAN Phases 4–5 add local storage and an outbox; Q9 on offline use is open |
| Legacy stock-take | Not mentioned | PLAN says it stays required |

The PRD calls its endpoints proposed and still to be confirmed, so the app's contract is a legitimate choice. It needs agreement with the backend team, or the app needs re-pointing.

## 4. Questions to settle in the PRD

1. **Document IDs.** `IWI5100-<YYMM>-<HHMM>` is only precise to the minute, so two postings at one plant in the same minute collide. The web sample (`IWI5700-2610-023701`) uses another format.
2. **APR SMG Loading LCR** success message says "LCR Container#"; it looks copied.
3. **APR LCR Container** lists "OD Number" twice and omits OD Item.
4. **Field types.** SLoc and OD Number are "numeric" in places and "text" in others. In "LCR Container", WH Location is said to come from `WHCode`.
5. **Plant options.** Form tables list 5100/5103/5120 for APR, APY and IHP; the mapping text and API section say 5700, 5900 and 5200.
6. **Bin to Bin.** The functional text updates only `FGInventory.BIN`; the API section writes a MasterLoading row (type 7, `TP`).
7. **Intercompany.** `SourceStrg` comes from `MasterUser` in the mapping but is a dropdown in the form.
8. **Confirm popup.** Behaviour after Cancel is not specified.
9. **API examples.** Several validation errors are labelled 401 but carry status 400.

PRD comment MM7 also asks the batch table to show "(NO)" and quantity in descending order. `BatchList` was not checked against this.

## 5. Suggested order

1. Settle the contingency gate and the API contract with the backend team.
2. Extend the engine: loading types, F2-save scan list, non-loading actions, aging and production line checks, hardware keys.
3. Build the screens: Bin to Bin and IHP, then APR, APR SMG and APY, then Intercompany.
4. Decide whether offline (PLAN Phases 4–5) and legacy stock-take stay.

## Limits of this audit

- Based on reading the PRD, [PLAN.md](PLAN.md), [PRD.md](PRD.md), `src/spec`, `src/modules`, `src/pulp`, `src/auth` and `api/`. The app and tests were not run.
- Pulp screens were compared by eye, not by diffing the PRD text.
- Details for the 12 missing screens come from the PRD text alone.
