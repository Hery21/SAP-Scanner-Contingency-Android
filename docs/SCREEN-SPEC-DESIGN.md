# Screen-spec design: one file per menu

Status: unit 7.0 (phase7.0-spec-core.plan.mjs) implements this. The rules, with their reasons, are in src/spec/README.md after that unit runs. This file is the reasoning behind it. It answers one question: *"the PRD screens all look the same, so can one small file describe each menu, as in the
resource-page project?"* The answer is **yes**, and this document shows why with code that was type-checked and run against the PRD.

Source: PRD.md (B.1 Login, B.2 Home, B.3 Pulp: Loading IWI, Loading LCR Breakbulk, Loading LCR Container). Screenshots are not in the PRD file.
The other five menus (APR, APR SMG, APY, BIN TO BIN, IHP) have no screens in the extract.

## 1. What the PRD asks for

Login, then Home with six category buttons, then a submenu, then a screen: a form, a table of scanned batches under it, and a Save or Cancel prompt when the
count is reached. Then the app posts the transaction and shows the document number.

## 2. The finding that makes it cheap

I read every field table of the PRD and counted:

| | |
| --- | --- |
| Fields in the four forms (Login and the three loadings) | **44** |
| Ways the PRD names their component type | 9 ("Dropdown", "Dropdown list", "Text field (String)", "Numeric input", "Numeric field", "Barcode scanning input", ...) |
| Kinds of field that those 9 names really are | **3**: free text, dropdown, barcode scan (and a password is text that hides itself) |
| Distinct field names | 23 |
| Field names used by two or more loading forms | **13** (Plant, SLoc, WH Code, WH Location, Trans ID, Material Number, Source Storage Type, Batch, Deliver To, OD Number, OD Item Number, Quantity, Special Grade) |
| Fields in one form only | 8 (Printer, Destination Storage Type, Nota No, Port Id, Container ID, Container Type, Seal No, IWI No) |
| Fields that are optional | **0**: every field of the PRD is mandatory |

So a field is defined **once** in a library, and a menu is a list of references to it. This is the same idea as the field config of the resource-page project.

## 3. The design

```
src/spec/types.ts        the vocabulary: ScreenSpec, FieldDef, ScanList, MenuNode      (pure types)
src/spec/fields.ts       the field library: Plant, SLoc, Material... defined once       (data)
src/spec/engine.ts       the rules: errors, when scanning is allowed, accept a scan     (pure code, tested)
src/modules/registry.ts  the menu tree and the list of screens: the ONLY file to edit   (data)
src/modules/pulp/*.screen.ts   ONE FILE PER MENU: a ScreenSpec                           (data, about 20 lines)
src/components/form/     FormField, SelectField, ScanField, ScanList, ConfirmSheet      (React, written once)
src/screens/SpecScreen   draws ANY ScreenSpec                                           (React, written once)
src/screens/MenuScreen   draws ANY menu node as buttons (Home, Pulp, ...)               (React, written once)
src/app/(app)/m/[...path].tsx   the only route for every menu and every screen          (one file)
```

**Adding a menu** = copy a `*.screen.ts`, change it, add one line to `registry.ts`. No route file, no component, no new test file (a test reads the
registry, and checks every spec). **Adding a new kind of field** (a date, a photo) = one union member, one component, one test, and then every
menu can use it.

How this differs from the resource-page project: there, a generator writes route files. Here Expo Router has **dynamic routes**, so one file serves every
menu and nothing needs generating. In the typed-routes feature, a dynamic route is written as an object with params, for example
`{ pathname: '/m/[...path]', params: { path: ['pulp', 'loadingIwi'] } }`.

### 3.1 One whole menu (this is the entire file for Loading IWI)

```ts
import { F, lookup } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'

// B.3.1 Loading IWI. This file is the whole menu.
export const loadingIwi: ScreenSpec = {
  id: 'pulp.loadingIwi',
  title: { en: 'Loading IWI', id: 'Loading IWI' },
  visibleWhen: [
    { user: 'whCode', equals: 'A01' },
    { user: 'loading', equals: 'X' },
  ],
  fields: [F.whCode, F.whLoc, F.plant, F.sloc, F.transId, F.quantity, F.material, F.specialGrade, F.sourceStorage, F.destStorage, F.printer],
  scanList: { mode: 'scan', input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch }, target: 'quantity' },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 1,
    success: { en: 'IWI successfully posted. IWI# {docId}', id: 'IWI berhasil diposting. IWI# {docId}' },
  },
}
```

### 3.2 The vocabulary

```ts
// The vocabulary of a screen. A screen is DATA (a ScreenSpec), and one generic screen component draws any of them. Nothing here knows what IWI or LCR is.

// A text in both languages. Codes and technical terms are written the same in both. (Not called Text: that is a React Native component.)
export type Localized = { readonly en: string; readonly id: string }

export type Option = { readonly value: string; readonly label: Localized }

// What the logged-in user brings: the warehouse code, the warehouse location and the Loading flag of MasterUser.
export type UserKey = 'whCode' | 'whLoc' | 'loading'
export type MasterTable = 'specialGrade'

// Where the choices of a dropdown come from.
export type OptionsSource =
  | { readonly from: 'static'; readonly options: readonly Option[] }
  | { readonly from: 'user'; readonly key: UserKey }
  | { readonly from: 'master'; readonly table: MasterTable }

// A check that only the server can answer (the data of FGInventory). params are the ids of the OTHER fields whose values are sent with it. The value
// of the field that the check belongs to is always sent too, so it is not listed.
export type CheckId = 'material' | 'materialInIwi' | 'iwi' | 'batch' | 'batchesByIwi'
export type Lookup = {
  readonly check: CheckId
  readonly params: readonly string[]
  readonly notFound: Localized
}

type FieldBase = {
  readonly id: string
  readonly label: Localized
  readonly default?: string
  readonly lookup?: Lookup
}

// Free text. A number that is typed is still TEXT here (keyboard: numeric), so that 0012 stays 0012.
export type TextFieldDef = FieldBase & {
  readonly kind: 'text'
  readonly keyboard?: 'default' | 'numeric'
  readonly secure?: true
  readonly min?: number
  readonly max?: number
  readonly pattern?: string
}
export type SelectFieldDef = FieldBase & { readonly kind: 'select'; readonly options: OptionsSource }
export type FieldDef = TextFieldDef | SelectFieldDef

// The barcode field. It is not a value of the form: every scan goes through its check and then into the list below the form.
export type ScanInputDef = { readonly id: string; readonly label: Localized; readonly lookup: Lookup }

export type ScanList =
  // The operator scans until the number of batches equals the number in the field named by target.
  | { readonly mode: 'scan'; readonly input: ScanInputDef; readonly target: string }
  // The server gives the list; nothing is scanned (LCR Container).
  | { readonly mode: 'retrieve'; readonly load: Lookup }

// "MasterUser.WHCode = A01 and MasterUser.Loading = X": every condition must hold.
export type Condition = { readonly user: UserKey; readonly equals: string }

export type ScreenSpec = {
  readonly id: string
  readonly title: Localized
  readonly visibleWhen?: readonly Condition[]
  readonly fields: readonly FieldDef[]
  readonly scanList: ScanList
  readonly post: {
    readonly path: string
    readonly loadingType: 1 | 2 | 3 | 4 | 5
    // {docId} is replaced by the document number that the server returns.
    readonly success: Localized
  }
}

export type MenuNode = {
  readonly id: string
  readonly title: Localized
  readonly visibleWhen?: readonly Condition[]
  readonly children?: readonly MenuNode[]
  // The id of a ScreenSpec: this node opens that screen.
  readonly screen?: string
}

export type UserProfile = { readonly whCode: string; readonly whLoc: string; readonly loading: string }
export type Values = Readonly<Record<string, string>>
```

### 3.3 The field library (the beginning of it)

```ts
import type { FieldDef, Lookup, Option, Localized } from './types'

// The field library. A field is defined ONCE here and used by every screen that has it (13 of the 23 field names of the PRD are on more than one
// form). A screen that needs it a little different spreads it: { ...F.sloc, default: '1300' }.
const same = (v: string): Localized => ({ en: v, id: v })
const code = (value: string, label?: Localized): Option => ({ value, label: label ?? same(value) })

export const lookup = {
  material: {
    check: 'material',
    params: ['whCode', 'plant'],
    notFound: { en: 'Material not found', id: 'Material tidak ditemukan' },
  },
  batch: {
    check: 'batch',
    params: ['whCode', 'plant', 'sloc', 'material', 'specialGrade'],
    notFound: { en: 'Batch not in inventory', id: 'Batch tidak ada di inventori' },
  },
} satisfies Record<string, Lookup>

export const F = {
  whCode: { id: 'whCode', kind: 'select', label: same('WH Code'), options: { from: 'user', key: 'whCode' } },
  whLoc: { id: 'whLoc', kind: 'select', label: { en: 'WH Location', id: 'Lokasi WH' }, options: { from: 'user', key: 'whLoc' } },
  plant: {
    id: 'plant',
    kind: 'select',
    label: same('Plant'),
    options: { from: 'static', options: ['5100', '5103', '5120'].map((v) => code(v)) },
  },
  sloc: { id: 'sloc', kind: 'text', label: same('SLoc'), keyboard: 'numeric', default: '1201' },
  transId: { id: 'transId', kind: 'text', label: same('Trans ID') },
  deliverTo: { id: 'deliverTo', kind: 'text', label: { en: 'Deliver To', id: 'Dikirim ke' } },
  odNumber: { id: 'odNumber', kind: 'text', label: same('OD Number'), keyboard: 'numeric' },
  odItem: { id: 'odItem', kind: 'text', label: same('OD Item Number'), keyboard: 'numeric' },
  quantity: { id: 'quantity', kind: 'text', label: { en: 'Quantity', id: 'Jumlah' }, keyboard: 'numeric', pattern: '^[1-9][0-9]*$' },
  material: { id: 'material', kind: 'text', label: same('Material Number'), lookup: lookup.material },
// ... and one entry for each remaining field of the PRD
```

A screen that needs a field a little different spreads it: `{ ...F.material, lookup: {...} }`. LCR Container does exactly that for Material, because the PRD
validates it more strictly there.

## 4. Behaviours that I decided (each one is in the tested engine)

| # | Behaviour | Source |
| --- | --- | --- |
| B1 | WH Code and WH Location are filled from the logged-in user and are not typed. SLoc starts as 1201. | PRD field tables |
| B2 | **Scanning is blocked until every field is valid and the server has accepted Material** (and, in LCR Container, IWI No.). The batch check needs those fields. | PRD "Batch Validation" uses WHCode, Plant, SLoc, Material, SpecialGrade |
| B3 | Quantity is a whole number above 0. The operator scans until the count equals it. | PRD 3.1 and 3.2 |
| B4 | A batch the server does not know is refused with "Batch not in inventory" and is not added. | PRD |
| B5 | **The same batch twice does not count twice**: it is refused with "Batch already scanned". The PRD does not say this. Without it the operator can reach the Quantity with fewer physical batches. | my decision |
| B6 | When the count is reached, a Save / Cancel prompt opens. A further scan is refused. | PRD |
| B7 | LCR Container has **no scanning**: the server returns the batches of the IWI, and the prompt opens when there is at least one. | PRD 3.3 behaviour |
| B8 | Save sends one request: the loading type, the header fields and the batches. **The server** makes the document number, fills the audit fields (user, date, time, DocStatus = A) and updates FGInventory. The success text shows the number it returns. | PRD mapping tables |
| B9 | A number that is typed (SLoc, Container ID, OD Number, IWI No.) is **text with a numeric keyboard**. 00123 stays 00123. | PRD open question about leading zeros |
| B10 | A menu a user may not see is removed, and a category with no visible child is removed too. Pulp needs WHCode = A01 and Loading = X. | PRD "visibility rule" |
| B11 | Every label has an English and an Indonesian text, in the spec file. Codes (5100, MKW) are the same in both. A test fails on an empty one. | app has two languages |

## 5. What this changes in what exists

| Built | Effect |
| --- | --- |
| **Log-in on demand** (Phase 1) | The PRD says login first, then Home. A **login gate** is needed. Expo Router has `Stack.Protected` with a `guard` prop for it (from SDK 53). Keep the existing log-in modal for **session expiry**, so that an operator in the middle of a scan is not thrown to the login page and does not lose the screen. The gate uses "has logged in this run", not "has a session now". |
| **Bottom tabs** (Phase 2) | The PRD wireframe has no tabs: Home, then submenus, then the screen with a back arrow ("< Pulp / Loading IWI"). Recommend **replacing the tabs by a stack**. Settings (language, theme) moves to a button on Home. `AppTabs`, `AppTabBar` and `TabIcon` are removed. |
| **Scan field** (3.0), **vibration** (3.1) | **Reused.** A batch barcode is one line, so a keyboard-style scanner typing into a focused field works. `ScanInput`, `cleanScan`, the focus handling, and `scanFeedback` become the `ScanField`. |
| **Duplicate pop-up** (3.2) | Its idea is reused for B5, as a refusal message and not a pop-up. |
| **Scan cards, scan store** (4.0) | Replaced by the scanned-batch table of the `SpecScreen`. `ScanCard` may be reused for the rows. |
| **TextField, PasswordField, Button, theme, languages, release scripts, design rules** | Reused as they are. The Button already wraps (4.0a). |
| **API client, mock API, log-in contract** | Kept and extended: the user needs `whCode`, `whLoc` and `loading`; new checks and one post are added to the contract; the mock answers them (7.1). |
| **Legacy stock-take features** (the 5.x roadmap) | They stay required. Each is a node of the menu that opens a **custom screen** instead of a spec screen (the registry allows both). Where it goes is question Q2. |

## 6. The units

| Unit | What | Needs from outside |
| --- | --- | --- |
| **7.0 Spec core** | `types`, `fields`, `engine`, the three Pulp specs, the registry. Tests: the specs equal the PRD (labels, order, options), the engine rules B1 to B11, and a **mutation-style set** that proves the tests catch a missing field, a swapped order, a lost option. Pure code. **Written as unit 7.0** (274 tests). | nothing |
| **7.1 Contract and mock** | The user profile (`whCode`, `whLoc`, `loading`). The lookups: material, material in IWI, IWI, batch, batches by IWI, special grades. One post: `POST /api/mobile/pulp/loadings`. Mock scenarios for found and not found, and for a failed post. | the backend design: Q3, Q4 |
| **7.2 Field components** | `FormField` (picks the component by `kind`), `SelectField` (a list sheet, big touch rows, the current value shown), `ScanField`, inline errors, accessibility. Text and password reuse the existing fields. | nothing |
| **7.3 SpecScreen** | The header with the back arrow, the fields, the server checks on blur, the scan gating, the batch table (Number, Batch), the Save / Cancel sheet, the post through the existing `runWrite`, the success text, and "start a new one". | 7.0 to 7.2 |
| **7.4 Navigation** | The login gate, `MenuScreen`, the dynamic route, menu access (B10), Settings on Home. Tabs removed. | Q1 |
| **7.5 Login to the PRD** | Username 3 to 30 characters and Password 6 to 50, an inline error on blur and on submit ("Username is required"), the show / hide eye. The existing log-in screen is reused. | nothing |
| **7.6 The other menus** | APR, APR SMG, APY, BIN TO BIN, IHP: **one spec file each**, plus one component for any new kind of field. | their PRD sections |
| **7.7 Draft (recommended)** | The form and the scanned batches are kept on the device, so that a crash or a flat battery in the middle of 50 scans does not lose them. | Q7 |
| Stock-take | The 5.x units of the legacy roadmap, as a menu node. | Q2, and what was asked before |

Order: 7.0, then 7.2, 7.3 (with the mock from 7.1), then 7.4 and 7.5. Everything except the real backend and the real scanner can be checked on a computer
and the emulator.

## 7. Questions

The first five block nothing in 7.0, so I will start with these defaults. Please pass the whole list to the System Analyst.

| # | Question | Default |
| --- | --- | --- |
| Q1 | **Navigation.** Replace the bottom tabs by Home, submenus and a back arrow, as the PRD shows? | yes |
| Q2 | **Where does the legacy stock-take live?** One of the six categories (which?), or a seventh? | a seventh node, "Stock Take", visible to all users |
| Q3 | **Where do the checks run?** Is each material and batch checked on the server at the moment of the scan, or against a copy of FGInventory that the device downloads? | on the server, one call per check. The spec supports both: a check is an id with params |
| Q4 | **Who builds the backend** for the lookups and the post, and when? The PRD names MasterUser, MasterLoading, FGInventory and SpecialGrade, so it is the SAP HANA side. | the mock answers until then |
| Q5 | **What does a batch barcode contain?** Only the batch number, or text with several lines like the legacy QR? | only the batch number, one line |
| Q6 | **Language of the labels.** Do the operators read English or Indonesian? The PRD is in English. | both languages; the Indonesian text is the English text where the term is technical |
| Q7 | **Is a draft wanted** (section 6, 7.7)? | yes |
| Q8 | **Document number.** Is it `IWI5100` (prefix and plant, as the PRD says), or with a running number? The server makes it either way. | the server decides |
| Q9 | **Offline.** The PRD says menus are for an "online user". Is there an offline user? The legacy stock-take works without a network and needs no log-in. | the stock-take stays usable without logging in |
| Q10 | Screenshots of B.1, B.2 and B.3: the PRD file has none. | |

### The PRD's own open questions, and what I do meanwhile

| PRD inconsistency | What I use |
| --- | --- |
| WH Location in 3.2 and 3.3 says `MasterUser.WHCode` | `WHLoc`, as in 3.1 |
| Destination Storage Type (3.1) says "source" in its validation | the same four values |
| "SLoc is included in the scanned batch list" (3.1, 3.2) | `Batch`: the update is by the scanned batches |
| Printer is in the 3.2 mapping but not on its form | no Printer field; the server maps it |
| 3.3 has a Batch scan input but also retrieves the list | the list is retrieved, nothing is scanned (B7) |
| 3.3 list columns: Number, Batch (table) or Batch, Quantity (text) | Number, Batch, and Quantity when the server sends one |
| 3.3 error: "Material not Valid" or "Material not found" | "Material not Valid" on that screen, as in its validation section |
| 3.3 maps **Quantity** but has no Quantity field | the number of retrieved batches |
| 3.3 `NotaNo ← FGInventory.Stock` | the server maps it |
| Container ID and SLoc are "Numeric field" | text with a numeric keyboard, so leading zeros stay (B9) |

## 8. What was checked, and what was not

Checked, with a prototype of this delog in a scratch folder (types, field library, engine, three screen files, the registry):

- **Strict TypeScript** compiles all of it. `satisfies` is used for the field library, so a field with a wrong kind is a type error.
- **A script read the PRD tables** (7 tables, 44 fields) and compared each spec: every field present and none extra, the same order, the same dropdown or text
  kind, every field mandatory, and the option lists equal to the PRD (plants, storage types, printers, ports, container types).
- **The engine was run** through the rules B1 to B11: a new form lists its missing fields; scanning is blocked until Material is accepted; Quantity refuses 0,
  2.5, abc and -1; three valid batches reach a quantity of 3; a fourth, a repeat and an unknown batch are refused; a post body is built; LCR Container is complete
  only when the server gave a batch; 00123 keeps its zeros; a user from another warehouse sees no Pulp menu.
- **52 checks passed.** I then broke the specs and the engine in 13 ways (a dropped field, a swapped order, a missing plant, a list that can overfill, a lost
  duplicate check, a menu that stays when all its children are hidden...) and **each was caught**.

Not checked:

- **No React component exists yet** (7.2 and 7.3), so how the screen looks, the focus after a scan, and the select list on a small phone are untested.
- **The prototype is not in your repository.** Unit 7.0 will carry this code in with its tests, written first as in the other units.
- **The server side is unknown** (Q3, Q4), so the check ids and the post path are my proposal, not a contract.
- **The PRD extract has 3 of the 6 categories.** A kind of field that the other five need and that is not in the three kinds above would add one member to the union. Nothing else changes.
