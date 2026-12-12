# Adding a menu: a category and the screens under it

For whoever adds APR, APR SMG, APY, BIN TO BIN or IHP, or one more screen under Pulp. Read `src/spec/README.md` first. This file is the checklist on top of it.

Where it comes from: the files of `main` at unit 7.4 (`src/spec`, `src/modules`, `src/screens/MenuScreen`, `src/app`) and `docs/PROGRESS.md`. Phase 9 changed how the menus look (icons, hero cards, form cards). Section 6 shows how to find the places that Phase 9 may have added to. Check section 6 before you start.

## 1. How a menu works

- A screen is **data**: a `ScreenSpec` in one small file, `src/modules/<category>/<name>.screen.ts`.
- One generic screen, `src/screens/SpecScreen`, draws any spec. Its behaviour (checks, scans, save) is `src/pulp/loadingController.ts`.
- The menu is a tree, `MENU` in `src/modules/registry.ts`. One generic screen, `MenuScreen`, draws Home and every submenu from it.
- The routes are generic too. `src/app/menu/[...path].tsx` draws any submenu (`/menu/apr`), and `src/app/loading/[id].tsx` draws any spec in `SCREENS` (`/loading/<screen id>`).

So you do **not** create a route file, a screen component or a controller. A node with `children` opens a submenu, a node with `screen` opens that screen, and a node with `soon: true` opens the "not available yet" page.

## 2. The three things you touch in a normal case

| Step | File | What |
| ---- | ---- | ---- |
| 1 | `src/modules/<category>/<name>.screen.ts` | **Create.** About 20 lines. |
| 2 | `src/modules/registry.ts` | **Edit.** One import, one line in `SCREENS`, one node in `MENU`. |
| 3 | `src/modules/<category>/prdExpectations.ts` | **Create or edit.** What the PRD says, copied by hand. |
| 4 | the tests (section 3, step 4) | **Create one, edit the ones that pin `soon`.** |

A normal case is a screen that uses the fields of `src/spec/fields.ts`, the existing server checks and the existing post. If it needs more, go to section 4.

## 3. Step by step

### Step 1: the screen file

Copy the nearest file (`src/modules/pulp/loadingLcrBreakbulk.screen.ts` for a screen that scans, `loadingLcrContainer.screen.ts` for one that retrieves its batches) and change it. Take every value from the PRD tables, in the order of the PRD.

```ts
import { F, lookup } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'

// <PRD section> <Screen name>.
export const loadingExample: ScreenSpec = {
  id: 'apr.loadingExample', // <category>.<name>. It is the end of the URL /loading/<id>.
  title: { en: 'Loading Example', id: 'Loading Example' },
  visibleWhen: [
    // Who may see it. Only what the PRD says. Pulp is { user: 'whCode', equals: 'A01' } and { user: 'loading', equals: 'X' }.
  ],
  fields: [
    F.whCode,
    F.whLoc,
    F.plant,
    { ...F.sloc, default: '7201' }, // a field a little different is spread
    // a field that no other screen has is written here, as iwiNo is in loadingLcrContainer.screen.ts
  ],
  scanList: {
    mode: 'scan',
    input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch },
    target: 'quantity',
  },
  post: {
    path: '/api/mobile/pulp/loadings', // see section 4 before another category uses this path
    loadingType: 1, // the type allows 1 to 5. The backend decides which number is yours
    success: { en: '...', id: '...' }, // copy the end of the text of a neighbour: the document number is put there
  },
}
```

Rules of the file:

- **Two languages everywhere.** Every title, label and message has `en` and `id`. A code (`5100`, `MKW`) is the same in both. A test fails on an empty text.
- **A field is defined once.** If the PRD has it on more than one screen, it goes to `src/spec/fields.ts` as `F.<name>` and is used everywhere. Move a field there when a second screen needs it.
- **A number that is typed is text with `keyboard: 'numeric'`**, so that `00123` keeps its zeros.
- **WH Code and WH Location** come from the logged-in user (`options: { from: 'user', ... }`) and are not typed.
- **The functional design lists the screens of each area** (Pulp, APR, APY SMG, APY, Sodium, print forms). It is the list to check the menu against, but the field tables are in the PRD, and the PRD extract has no table for the other categories yet.

### Step 2: the registry

In `src/modules/registry.ts`:

```ts
import { loadingExample } from './apr/loadingExample.screen' // 1. the import

export const SCREENS: readonly ScreenSpec[] = [
  loadingIwi,
  loadingLcrBreakbulk,
  loadingLcrContainer,
  loadingExample, // 2. the list of screens
]

// 3. in MENU.children: the category, which is a { ..., soon: true } line today, becomes a submenu
{
  id: 'apr',
  title: { en: 'APR', id: 'APR' },
  children: [
    {
      id: 'loadingExample', // unique among its brothers. It is the end of the URL /menu/apr/...
      title: loadingExample.title,
      visibleWhen: APR_ACCESS, // the same conditions as the spec, written once as a constant like PULP_ACCESS
      screen: loadingExample.id,
    },
  ],
},
```

- A node the user may not see is removed, and a category with no visible child is removed too (rule B10). Test with a user who may see it and one who may not.
- Keep `visibleWhen` of the node equal to the one of the spec, as Pulp does.

### Step 3: what the PRD says

`src/modules/pulp/prdExpectations.ts` holds `PRD_PULP`: the PRD tables copied **by hand**, and `compareToPrd(spec, prd)`, which lists every difference between a spec and the PRD. This is so that the spec is compared with the document and not with itself.

For a new category, add `PRD_<CATEGORY>` in the same way, in `src/modules/<category>/prdExpectations.ts`. `compareToPrd` is in the Pulp folder today. The second category that uses it is the time to move it to `src/spec/`.

If the PRD changes, change `prdExpectations.ts` first.

### Step 4: the tests

- `registry.test.ts` keeps `SCREENS` equal to the `*.screen.ts` files on disk and every screen reachable from the menu. It fails if you forget step 2.
- `specIntegrity.test.ts` checks every spec.
- Add `<category>Screens.test.ts`, copied from the test of the Pulp screens, which compares each spec with its `PRD_...` entry.
- A test that says "APR opens the not available page" will fail now. Find them with `git grep -n "soon" -- src` and change them to the new shape.

### Step 5: try it

- In development the app runs on the mock inside the app (`EXPO_PUBLIC_API_MODE=mock`). Log in as `operator`. The table of users is in `src/api/README.md`.
- The mock inside the app answers the **Pulp** calls only (`src/api/mock/pulpMock.ts`, which reads `SCREENS`). A screen that uses the Pulp checks and the Pulp post works with it. Anything else gets no answer until section 4 is done.
- Run `npm run validate`, then follow the "do by hand" list on an emulator or the scanner. Nothing in the menus has been tried on a device yet.

## 4. When the screen needs more than the library has

Do these as **separate units**, one at a time, and test first.

| The screen needs | Change | Also |
| ---------------- | ------ | ---- |
| A field that no screen has | `src/spec/fields.ts` | a test |
| A new kind of field (a date, a photo) | one member of `FieldDef` in `src/spec/types.ts`, one component, one test | then every screen can use it |
| A new server check | `api/` first: the path, its examples and the changelog. Then `CheckId` in `src/spec/types.ts`, `CHECK_PATHS` in `src/pulp/pulpClient.ts`, and the answer in `src/api/mock/pulpMock.ts` | `pulpContract.test.ts` keeps `api/` and the app equal, so it tells you what is missing |
| Another post path or another loading type | `api/` first, then the same files | the backend is built from the contract, so it needs it too |
| Another condition for who sees a menu (not `whCode`, `whLoc` or `loading`) | `UserKey` in `src/spec/types.ts`, `src/spec/userProfile.ts`, the `user` of the log-in answer in `api/`, the parser and the mock | ask first: the log-in contract carries these three only |

The contract comes first. `api/README.md` says how a change to it is made and when its version changes.

## 5. The rules, short

The full list is in `src/spec/README.md`.

- B1: WH Code and WH Location are filled from the user. SLoc starts as 1201 unless the PRD says another.
- B2: the list under the form cannot be used until every field is valid **and** every server check has passed. A check is good only for the values it was asked about.
- B4, B5, B6: a batch the server does not know is refused. The same batch twice is refused. When the count is reached, the Save or Cancel prompt opens and a further scan is refused.
- B7: a screen that retrieves its batches (Loading LCR Container) does not scan.
- B10: a menu the user may not see is removed, and so is a category with no visible child.
- B11: every label has an English and an Indonesian text.
- B12: when a field that a list depends on changes, the batches are dropped.

## 6. What Phase 9 may have added (check before you start)

Phase 9 gave the menus a look: Home has tiles with an icon each, a submenu opens with a hero card (an icon in a circle, the name, "Pilih tugas") and rows with an icon, the form has three cards and two steps, and Home and Pulp have a photo. The notes say the icon set holds only the icons that were drawn so far, that one generic icon is used for all three Pulp options, and that the fields of the forms are grouped into cards.

I have not seen the files that do this, so I cannot say where a new category needs an entry. Find them:

```powershell
# every place that names Pulp outside the spec, the client and the API: a new category may need an entry in each
git grep -n -E "'pulp'|pulp\." -- src ':!src/modules/pulp' ':!src/pulp' ':!src/api'
# every place that names a screen by its id: a new screen may need an entry in each (a card of the form, an icon, a text)
git grep -n "loadingLcrBreakbulk" -- src docs
# every place that treats a category as not available yet
git grep -n "soon" -- src
```

Each line that is not the registry, the spec itself or a test is a place to read before you add a category. If an icon or a hero text is missing for the new category, the screen falls back or draws nothing, and you will see it in the web build.

## 7. Checklist

- [ ] The PRD table of the screen is in front of you, and the area is in the functional design.
- [ ] `<name>.screen.ts` created, with `en` and `id` for every text.
- [ ] `registry.ts`: import, `SCREENS`, the `MENU` node (the `soon` line is gone), the access constant.
- [ ] `prdExpectations.ts` has the PRD table, copied by hand.
- [ ] The new test of the category is written first and was seen failing.
- [ ] The tests that pinned `soon` are changed.
- [ ] The places of section 6 are read, and each one has its entry.
- [ ] Anything from section 4 is its own unit, with the contract first.
- [ ] `npm run validate` passes. `docs/PROGRESS.md` says what was not verified (a device, a real backend).
