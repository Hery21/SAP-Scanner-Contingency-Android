# Screen specs: one file for each menu

The mobile screens of the PRD (Loading IWI, Loading LCR Breakbulk, Loading LCR Container, and the menus that come after them) all have the same shape:
a header with a back arrow, a form, a table of batches under it, a Save or Cancel prompt, and a success message. So a screen is **data**: a
`ScreenSpec` in one small file. One generic screen component (unit 7.3) draws any of them, and one generic menu (unit 7.4) draws Home and every
category. This folder holds the vocabulary, the field library, and the rules. The component and the routes are added by later units.

## The files

| File | What it is |
| --- | --- |
| `src/spec/types.ts` | The vocabulary: `ScreenSpec`, `FieldDef`, `ScanList`, `MenuNode`. Types only. |
| `src/spec/fields.ts` | The field library. A field is defined **once** (Plant, SLoc, Material Number...) and used by every screen that has it. |
| `src/spec/engine.ts` | The rules, as pure functions: errors, when the list may be used, how a scan is accepted, what is posted, which menu a user sees. |
| `src/modules/<menu>/<name>.screen.ts` | **One file for each screen.** About 20 lines. |
| `src/modules/registry.ts` | The list of screens and the menu tree. The only file that is edited to add a menu. |

## Add a screen

1. Copy a `*.screen.ts` that is near to it, for example `src/modules/pulp/loadingLcrBreakbulk.screen.ts`, and change the id, the title, the list of fields, the scan list
   and the post.
2. A field that is already in `fields.ts` is used as it is: `F.plant`. A field that is a little different is spread: `{ ...F.sloc, default: '1300' }`.
3. A field that no other screen has is written inside the file, as `iwiNo` is in Loading LCR Container. Move it to `fields.ts` when a second screen needs it.
4. In `registry.ts`: import the screen, add it to `SCREENS`, and add a node to `MENU`.
5. Run `npm test`. The tests check the spec (`specIntegrity.test.ts`) and the registry (`registry.test.ts`). A new screen from the PRD also gets an entry in
   `prdExpectations.ts`, copied by hand from the PRD tables, so that the spec is compared with the document and not with itself.

There are three kinds of field, and the PRD's nine names for components come down to them: `text` (also numbers: a number that is typed is **text with a
numeric keyboard**, so that 00123 keeps its zeros, and a password is text that hides itself), `select` (a dropdown), and the barcode field (`scanList`).
A new kind (a date, a photo) is one new member of `FieldDef`, one component, and one test. Then every screen can use it.

## The rules

| # | Rule | Source |
| --- | --- | --- |
| B1 | WH Code and WH Location are filled from the logged-in user and are not typed. SLoc starts as 1201. | PRD field tables |
| B2 | The list under the form cannot be used until every field is valid **and** every server check has passed. A check that passed is only good for the values it was asked about: change the Plant and Material is checked again. | PRD "Batch Validation" uses WHCode, Plant, SLoc, Material, SpecialGrade |
| B3 | Quantity is a whole number above 0, and the operator scans until the count equals it. | PRD 3.1, 3.2 |
| B4 | A batch that the server does not know is refused with the message of the spec ("Batch not in inventory") and is not added. | PRD |
| B5 | **The same batch twice is refused** ("Batch already scanned"). The PRD does not say this. Without it the operator reaches the quantity with fewer physical batches. | decision |
| B6 | When the count is reached, the Save / Cancel prompt opens, and a further scan is refused. | PRD |
| B7 | Loading LCR Container does not scan: the server gives the batches of the IWI, and the prompt opens when there is at least one. | PRD 3.3 |
| B8 | Save sends the loading type, the header fields and the batches. The **server** makes the document number, fills the audit fields (user, date, time, DocStatus = A) and updates FGInventory. | PRD mapping tables |
| B9 | A typed number is text with a numeric keyboard. | PRD open question |
| B10 | A menu that the user may not see is removed, and a category with no visible child is removed too. Pulp needs WHCode = A01 and Loading = X. | PRD visibility rule |
| B11 | Every label has an English and an Indonesian text, in the spec. Codes (5100, MKW) are the same in both. A test fails on an empty one. | the app has two languages |
| B12 | When a field that a list depends on changes, the batches that were scanned or retrieved are dropped (`listSignature`). | decision: they were checked against other values |
| B13 | The form is drawn in three cards, Warehouse, Transaction, Storage (`section` of a field, `groupBySection`). The spec keeps the PRD order; inside a card the fields keep it. On LCR Container, Source Storage Type is in the Warehouse card, because IWI No and Material are checked against it and a check only uses fields drawn above it. | Visual Dashboard mockup (owner, unit 9.6) |

## What the PRD says that does not agree with itself, and what is used meanwhile

| PRD | Used |
| --- | --- |
| WH Location in 3.2 and 3.3 says `MasterUser.WHCode` | `WHLoc`, as in 3.1 |
| Destination Storage Type (3.1) says "source" in its validation | the same four values |
| "SLoc is included in the scanned batch list" (3.1, 3.2) | the update is by `Batch` (the server's work) |
| Printer is in the 3.2 mapping but not on its form | no Printer field on Loading LCR Breakbulk |
| 3.3 has a Batch scan input and also retrieves the list | the list is retrieved, and nothing is scanned (B7) |
| 3.3 columns: Number + Batch in the table, Batch + Quantity in the text | Number, Batch, and Quantity when the server sends one |
| 3.3 error: "Material not Valid" or "Material not found" | "Material not Valid" on that screen |
| 3.3 maps **Quantity** and has no Quantity field | the number of retrieved batches |
| Container ID and SLoc are "Numeric field" | text with a numeric keyboard (B9) |

## Not here yet

- The field components are in `src/components` (`FormField`, `SelectField`, `ScanField`, unit 7.2) and a development preview of a form is `src/screens/FormPreviewScreen`. The screen that draws a whole spec is `src/screens/SpecScreen` (unit 7.3), and its behaviour, with the server checks and the post, is `src/pulp/loadingController.ts`.
- The server checks (`material`, `materialInIwi`, `iwi`, `batch`, `batchesByIwi`) and the post (`/api/mobile/pulp/loadings`) are in the API contract (`api/openapi.yaml`, 0.2.0), and the client for them is `src/pulp` (unit 7.1). The mock inside the app answers them (`src/api/README.md`). The backend is built from the contract, by the same team, after the mobile app.
- Login is unit 7.5, and the navigation (a login gate, the menu screen, one dynamic route) is unit 7.4.
- APR, APR SMG, APY, BIN TO BIN and IHP are not in the PRD extract. Each is one spec file for each screen under it.

## Questions for the System Analyst

These do not block unit 7.0. The defaults are what the code does now.

| # | Question | Default |
| --- | --- | --- |
| Q1 | Replace the bottom tabs by Home, submenus and a back arrow, as the PRD wireframe shows? | yes |
| Q2 | Where does the legacy stock-take live: one of the six categories, or a seventh? | a seventh, visible to every user |
| Q3 | Are material and batch checked on the server at each scan, or against a copy of FGInventory on the device? | on the server, one call for each check (the spec supports both: a check is an id with parameters) |
| Q4 | Who builds the backend for the checks and the post, and when? | the mock answers until then |
| Q5 | What does a batch barcode hold: only the batch number, or several lines like the legacy QR? | only the batch number, one line |
| Q6 | Do the operators read English or Indonesian? | both |
| Q7 | Is a draft wanted: the form and the scanned batches kept on the device against a crash or a flat battery? | yes (unit 7.7) |
| Q8 | The document number: prefix and plant (IWI5100), or with a running number? | the server decides |
| Q9 | Is there an offline user? The PRD says "online user". The legacy stock-take works offline. | the stock-take stays usable without logging in |
| Q10 | Screenshots of B.1, B.2 and B.3: the PRD file has none. | |
