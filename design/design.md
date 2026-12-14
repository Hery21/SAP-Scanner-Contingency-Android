# Design spec: warehouse loading app (offline fallback), "Konsep C, professional"

Android app used by warehouse operators to scan and record loading of paper and pulp **when the main system is down**. UI language is Indonesian.

## 0. Instructions for the implementer (Claude Code)

1. **Look at the reference images first**: `reference/00-overview.png`, then `01-home.png`, `02-tasks.png`, `03-scan.png`. When this text and an image disagree on appearance, the image wins. When they disagree on behaviour, ask.
2. **Read the existing project before writing code.** Use its language, UI toolkit (Compose, XML views, Flutter, React Native...), architecture and navigation. This spec is toolkit-neutral. Values are in `dp` / `sp`.
3. **This is a visual theme.** Keep existing business logic, scanner integration, storage and sync. Do not invent APIs, batch formats or statuses. If something needed here has no data source, say so.
4. Build order: tokens and font, then shared components, then Home, Tasks, Scan. Compare a screenshot of each screen against its reference before moving on.
5. All text, IDs, counts and times in the images are **sample data**. Bind them to real state.
6. Reference screenshots are 412 x 896 dp at 2x. The status bar, camera hole and gesture bar in them belong to the system. Do not draw them.

## 1. Design principles

- Calm and professional. Flat surfaces, light shadows. No gloss, no 3D bevels, no decorative gradients.
- Navy header on every screen, light grey body, white cards.
- Each category has one identity colour (deep) and one tint (pale), plus one isometric illustration.
- Gloves and glare: large targets, bold text, high contrast, never colour alone to carry meaning.
- Vector art only. **No photos or raster images.**
- One signature element: the **loading floor** on the scan screen, which fills one bale per scan.

## 2. Tokens

### 2.1 Colours

```json
{
  "color": {
    "ink":              "#101828",
    "textMuted":        "#475467",
    "navy":             "#14233D",
    "onNavy":           "#FFFFFF",
    "onNavyMuted":      "#C5CEDD",
    "onNavyButton":     "#1CFFFFFF (white 11%)",
    "onNavyTrack":      "#33FFFFFF (white 20%)",
    "background":       "#EEF1F5",
    "surface":          "#FFFFFF",
    "divider":          "#EAECF0",
    "chipNeutralBg":    "#EAECF0",
    "trackInactive":    "#D0D5DD",
    "success":          "#0B7A4B",
    "successTint":      "#E7F4EE",
    "warning":          "#F5B82E",
    "warningTintOnNavy":"#24F5B82E (amber 14%)"
  }
}
```

Alpha colours are written Android style, `#AARRGGBB`.

| Category | id | Identity colour | Tint | Illustration |
|---|---|---|---|---|
| Pulp | `pulp` | `#8F5B0A` | `#F7E9CB` | `ill_pulp` |
| APR | `apr` | `#1F4A9E` | `#DCE6F8` | `ill_apr` |
| APR SMG | `apr_smg` | `#0F645F` | `#D5EAE7` | `ill_apr_smg` |
| APY | `apy` | `#85305A` | `#F3DDE8` | `ill_apy` |
| BIN TO BIN | `bin_to_bin` | `#473C8F` | `#E4E0F5` | `ill_bin_to_bin` |
| IHP | `ihp` | `#2A613C` | `#DCEBDD` | `ill_ihp` |
| Intercompany | `intercompany` | `#9A3F25` | `#F6E0D8` | `ill_intercompany` |

Model this as one `CategoryStyle(color, tint, illustration)` lookup. Screens inside a category take their accent from it.

The theme is **light only**. Disable Android dynamic colour (Material You) so these values are not overridden.

### 2.2 Type

Font: **Inter** (files in `font/`, SIL Open Font License; see `font/LICENSE.txt`). Copy only the `.otf` files into the app's font resources.

| Style | Size | Weight | Letter spacing | Used for |
|---|---|---|---|---|
| `countXL` | 58sp | 700 | -0.4 | scanned count |
| `displayPulp` | 40sp | 700 | -0.4 | Pulp tile name |
| `titleScreen` | 26sp | 700 | -0.4 | Tasks header, "Siap memindai" |
| `titleBar` | 23sp | 700 | -0.4 | Scan header |
| `titleSection` | 21-22sp | 700 | -0.4 | "Pilih kategori", "Pilih tugas" |
| `titleCard` | 20sp | 700 | -0.4 | tile bands, task names, save button, count caption |
| `userName` | 19sp | 700 | -0.4 | operator name |
| `batchCode` | 18sp | 700 | +0.2 | batch IDs |
| `sectionSmall` | 16sp | 700 | -0.4 | "Terakhir dipindai" |
| `body` | 14sp | 500-600 | 0 | captions, offline bar, times |
| `caption` | 13sp | 500 (chips 700) | 0 | header subtitle, chips |

Line height 1.1 for headings. Use tabular figures (`tnum`) for counts, times and batch codes.

### 2.3 Shape, spacing, elevation

- Screen side margin **16dp**. Gap between cards **10-12dp**.
- Radius: cards **16**, large buttons **14**, inner boxes **12**, offline bar **10**, chips and number badges **8**, progress segments **2**.
- Card shadow: `0 1 2 rgba(16,24,40,.12)` + `0 6 16 -8 rgba(16,24,40,.25)`. On Android about **2dp elevation**.
- No borders or outlines on cards.
- Touch targets **at least 56dp**. Whole tiles and whole task cards are tappable, not only the arrow.
- Pressed state: standard ripple (white 20% on dark, ink 8% on light).

## 3. Assets

`drawable/` holds Android VectorDrawables; `svg/` holds the same art for other toolkits.

| File | Intended size (dp) |
|---|---|
| `ill_pulp` | 160 x 126 |
| `ill_apr` | 120 x 94 |
| `ill_apr_smg` | 120 x 96 |
| `ill_apy` | 120 x 96 |
| `ill_bin_to_bin` | 132 x 94 |
| `ill_ihp` | 112 x 98 |
| `ill_intercompany` | 164 x 90 |
| `ill_loading_iwi` | 212 x 114 |
| `ill_lcr_breakbulk` | 212 x 112 |
| `ill_lcr_container` | 212 x 114 |

- Illustrations keep their aspect ratio (fit center). The viewport may not match the box ratio exactly, so never stretch.
- Never tint illustrations. They are decorative: `contentDescription = null`.
- Icons (`ic_user`, `ic_offline`, `ic_chevron`, `ic_back`, `ic_keyboard`, `ic_scan`, `ic_check`, `ic_save`): 24 viewport, 2.4 rounded stroke. Tint them. Use only this set; add new icons in the same style.

## 4. Shared components

Positions are inside the 412dp-wide reference. Implement with flexible layouts, not absolute coordinates.

**NavyHeader**: full width, `navy`, extends behind the status bar (edge to edge, light status icons). No rounded corners.

**HeaderButton**: 56 x 56, radius 14, white 11% fill, 28dp white icon. 16dp from the edge.

**OfflineBar**: 36dp high, full width minus margins, radius 10, amber 14% fill. `ic_offline` 18dp amber, 9dp gap, "Sistem utama tidak aktif" 14/600 amber (flex), trailing "Mode offline" 14/600 white. Padding 12dp horizontal. Not tappable. Show only while the main system is unavailable.

**Card**: white or tint, radius 16, card shadow, clips its content.

**ProgressSegments**: one segment per expected batch, gap 3dp, radius 2. Above 40 batches use a continuous bar.

## 5. Screens

### 5.1 Home (`reference/01-home.png`)

```
NavyHeader (to y=182, includes status bar)
  [avatar 52] Masuk sebagai / Example Operator
  OfflineBar (bottom padding 18)
"Pilih kategori"                       (18dp below header)
[ Pulp ............... art ... [>] ]   380 x 140
[ APR     ] [ APR SMG      ]           185 x 156 each
[ APY     ] [ BIN TO BIN   ]
[ IHP     ] [ Intercompany ]
```

- Avatar: 52 x 52, radius 14, white 11% fill, `ic_user` 28. Label 13/500 `onNavyMuted`, name `userName` white.
- **Pulp tile**: tint background, 8dp stripe of the identity colour down the left edge. "Pulp" `displayPulp` at x=28, y=30. "3 tugas muat" 14/600 muted at y=84. Art 160 x 126 at x=170, y=8. Arrow box 48 x 56, radius 12, identity fill, white chevron 26, at x=320, y=42.
- **Category tile**: tint background; illustration centred in the top 104dp; bottom band 52dp of identity colour with the name (`titleCard`, white, start padding 16) and `ic_chevron` 22 (end padding 12). "Intercompany" uses 19sp. Names never wrap.

**All seven categories must be visible without scrolling.** The reference is a tall phone, and warehouse handhelds are often about 360 x 640dp, so size by available height:

- Tile rows share the remaining height equally (weight), 10dp gaps.
- If usable height is under 760dp: header 120dp (avatar 44, offline bar 32), Pulp tile 96dp with art scaled to fit, band 44dp, illustrations scale down.
- If a tile would have under 40dp left for art, hide the art and keep the band and tint.
- Verify at 360 x 640, 360 x 800 and 412 x 915, and at font scale 1.3.

### 5.2 Tasks for a category (`reference/02-tasks.png`)

Header (to y=216): back button; "Pulp" `titleScreen` with "3 tugas muat" 13/500 below; OfflineBar; "Pilih tugas" `titleSection`.

Body: task cards, 380 x 204, 12dp gap, scrollable if they do not fit.

- Top 118dp: category tint with the task illustration (212 x 114) centred.
- Bottom, white: task name `titleCard` at x=18, y=132; status row at y=164; arrow button 56 x 56, radius 14, at x=310, y=134.
- **In progress**: arrow filled with identity colour, white chevron. Status row is ProgressSegments (6 x 10dp, filled = identity colour, rest `trackInactive`) plus "7/20" 14/700.
- **Not started**: arrow filled with tint, chevron in identity colour. Chip "Belum dimulai" (`chipNeutralBg`, `textMuted`, 13/700, padding 4 x 10). *The status is an addition to the design; drop the chip if the data has no such state.*

| Task | Illustration |
|---|---|
| Loading IWI | `ill_loading_iwi` |
| Loading LCR Breakbulk | `ill_lcr_breakbulk` |
| Loading LCR Container | `ill_lcr_container` |

On short screens reduce the illustration area to 84dp.

### 5.3 Scan (`reference/03-scan.png`)

Header (to y=216):
- Back button left, keyboard (manual entry) button right.
- "Loading IWI" `titleBar`, "Pulp, mode offline" 13/500 below.
- Count row: "7" `countXL`, "dari 20 batch" `titleCard` (baseline aligned), "13 lagi" 15/600 `onNavyMuted` at the end.
- ProgressSegments 8dp high, filled = `warning`, rest = white 20%.

Body, top to bottom:
1. **LoadingFloor** card, white, 380 x 206; floor drawing about 332 x 194, centred.
2. **ReadyBanner**, 92dp, `success` fill, radius 16. White box 64 x 64 (radius 12) with `ic_scan` 44 in `success`. "Siap memindai" `titleScreen` white, "Arahkan pemindai ke barcode" 14/500 white.
3. "Terakhir dipindai" `sectionSmall`.
4. **Recent list**, one white card, 60dp rows, 1dp `divider` between. Each row: number badge 32 x 32 (radius 8, navy, white 15/700), batch code `batchCode` (flex), time 14/600 muted, `ic_check` 22 `success`. Newest row first with `successTint` background.
5. **Save button**, pinned to the bottom: 72dp, navy, radius 14, `ic_save` 28 + "Simpan {n} batch" 20/700 white. 16dp margins, 30dp from the bottom of the reference.

Short screens: the save button stays pinned, ReadyBanner stays visible, the floor hides first, then the recent list scrolls.

## 6. LoadingFloor specification

Draw it in code (Compose `Canvas`, custom `View`, or equivalent). It is a count indicator, **not** a map of physical positions on the truck.

**Projection** (isometric):
```
screenX = (x - y) * 0.8660
screenY = (x + y) * 0.5 - z
```

**Grid**: 5 columns (x), `rows = ceil(total / 5)` (y). Cell 40 x 40, pitch 47. Slot `i`: `col = i % 5`, `row = i / 5`, origin `(col*47, row*47, 0)`.

**Platform**: box from `(-12, -12, -12)`, size `(5*47+17) x (rows*47+17) x 12`. Top `#D0D5DD`, front-left face `#98A2B3`, front-right face `#767E8B`.

**Box faces** (only three are visible): front-left is the plane `y = origin+depth`; front-right is `x = origin+width`; top is `z = origin+height`.

**Draw order**: platform, then slots by index 0, 1, 2 ... (back to front).

**Slot states**, with `scanned = s`:
- `i < s`, **bale**: box 40 x 40 x 28. Top `#F3E8CA`, front-left `#EEDCAE`, front-right `#B9AB87`. Two straps `#4A4538`, width 1.8, at 30% and 70% of x, running over the top and down the front-left face. Two thin layer lines `#CCBD95`, width 0.8, at 1/3 and 2/3 of the height on both front faces.
- `i == s`, **next**: flat square, fill `#0B7A4B`, white outline 2.5, number `s+1` centred (Inter 700, 23, white).
- `i > s`, **empty**: flat square, fill `#E4E7EC`, outline `#667085` 1.2, dash 5/4.

Fit the drawing's bounds into the card with 4dp padding. If `total > 40`, omit the floor and give the space to the recent list. When `s == total`, there is no next slot.

## 7. Copy (put in string resources)

| Key | Text |
|---|---|
| `logged_in_as` | Masuk sebagai |
| `main_system_down` | Sistem utama tidak aktif |
| `offline_mode` | Mode offline |
| `choose_category` | Pilih kategori |
| `load_task_count` | %d tugas muat |
| `choose_task` | Pilih tugas |
| `not_started` | Belum dimulai |
| `of_total_batches` | dari %d batch |
| `remaining` | %d lagi |
| `ready_to_scan` | Siap memindai |
| `point_scanner` | Arahkan pemindai ke barcode |
| `recently_scanned` | Terakhir dipindai |
| `save_batches` | Simpan %d batch |

Category and task names are proper names; keep their spelling exactly.

## 8. States not in the mockups

These are **proposals** that follow the same system. Confirm the wording and behaviour against the app's existing rules before building them.

| State | Proposal |
|---|---|
| Nothing scanned | All slots empty, slot 1 marked next; list shows "Belum ada batch dipindai"; save disabled (40% opacity) |
| Successful scan | Bale drops into place (150ms), count updates, new row on top, short beep and vibration |
| Duplicate batch | ReadyBanner turns `#F5B82E` with ink text "Batch sudah dipindai" for 2s; long vibration; count unchanged |
| Invalid barcode | ReadyBanner turns `#B42318` with white text "Barcode tidak dikenal" for 2s; long vibration |
| Scanner not ready | ReadyBanner grey `#475467`, "Pemindai tidak siap". Never show "Siap memindai" unless a scan will be accepted |
| All scanned | ReadyBanner "Semua batch sudah dipindai"; save button becomes `success` |
| Saved | Confirm "Tersimpan di perangkat", then return to the task list |
| Leaving with unsaved scans | Ask before discarding, unless the app already persists each scan |

Manual entry (keyboard button) is also an addition. Remove the button if the app must only accept scanned barcodes.

## 9. Acceptance checklist

- [ ] Each screen matches its reference at 412 x 896dp.
- [ ] All 7 categories visible without scrolling at 360 x 640dp.
- [ ] No photos or raster art; no dynamic colour; Inter is applied.
- [ ] Every tappable element is at least 56dp.
- [ ] Indonesian strings come from resources and are spelled as in section 7.
- [ ] Offline bar reflects real system state.
- [ ] "Siap memindai" reflects real scanner state.
- [ ] Count, segments, floor, list and save label all come from the same state.
- [ ] TalkBack reads tiles, task status and scan results.
- [ ] Existing scanning, storage and sync behaviour is unchanged.
