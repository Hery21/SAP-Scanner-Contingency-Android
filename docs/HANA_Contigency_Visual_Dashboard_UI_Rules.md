# HANA Contigency --- Visual Dashboard UI Rules

**Purpose:** Developer handoff for rebuilding the selected Concept 3
(Visual Dashboard) in the existing Expo / React Native application.

**Platform:** Android, portrait, 9:19.5 reference proportions, intended
for a rugged Zebra handheld scanner with an approximately 5-inch screen.

**Existing project assumptions:** Expo, React Native, Inter font,
Material 3 blue palette, Indonesian/English localization, and light/dark
themes are already implemented. This document describes the visual
system and screen presentation; it does not prescribe a new application
architecture.

> **Reference accuracy:** The HEX values, dimensions, typography
> metrics, and spacing below are reconstructed implementation values
> based on generated raster mockups. They are not verified original
> design tokens from a Figma file. Use them as a consistent starting
> specification and validate against the selected reference images
> during implementation.

------------------------------------------------------------------------

## 1. Design direction

Preserve the selected **Visual Dashboard** concept. Do not redesign it
into a plain pill-button menu or a conventional outlined form.

The visual language is characterized by:

-   Material 3-inspired tonal surfaces and rounded components.
-   Brand blue `#1A73E8` as the core identity colour.
-   Contextual warehouse / paper-roll photography on selected screens.
-   Blue operator identity card on Home.
-   Two-column task tiles with distinct icons.
-   White raised cards in light mode and layered navy cards in dark
    mode.
-   Grouped form sections rather than one long undifferentiated form.
-   A visible two-step progress indicator.
-   A dedicated hardware-scan instruction card.
-   Structured latest-first scanned-batch list.
-   Semantic success, warning, and error banners.
-   Large, high-contrast touch targets suitable for warehouse use.

### Operational principles

1.  Speed and clarity are more important than decoration.
2.  Keep text readable on a small handheld display.
3.  Design for one-handed use and gloved operation.
4.  Use large touch targets and clear primary actions.
5.  Maintain the same component geometry in light and dark themes.
6.  Support Indonesian and English labels throughout.
7.  Barcode scanning is performed by the Zebra hardware trigger. **Do
    not create a camera preview, camera button, or camera viewfinder.**

------------------------------------------------------------------------

## 2. Colour tokens

These values are reconstructed from the visual references. Keep them
centralized in the existing theme system.

### 2.1 Light theme

  Token               HEX
  ------------------- -----------
  Background          `#F4F8FE`
  Surface             `#FFFFFF`
  Card                `#FFFFFF`
  Raised card         `#FFFFFF`
  Primary             `#1A73E8`
  On-primary          `#FFFFFF`
  Primary container   `#DCEBFF`
  Text                `#172B4D`
  Secondary text      `#64748B`
  Border              `#D8E3F0`
  Disabled            `#E0E5EC`
  Success             `#16A34A`
  Success container   `#DCFCE7`
  Warning             `#F59E0B`
  Warning container   `#FEF3C7`
  Error               `#DC2626`
  Error container     `#FEE2E2`

### 2.2 Dark theme

  Token               HEX
  ------------------- -----------
  Background          `#0B1220`
  Surface             `#111827`
  Card                `#1E293B`
  Raised card         `#26364B`
  Primary             `#60A5FA`
  On-primary          `#081A33`
  Primary container   `#173A68`
  Text                `#F8FAFC`
  Secondary text      `#94A3B8`
  Border              `#334155`
  Disabled            `#475569`
  Success             `#22C55E`
  Success container   `#123D2A`
  Warning             `#FBBF24`
  Warning container   `#45330F`
  Error               `#EF4444`
  Error container     `#451B1B`

### 2.3 Colour usage rules

-   Use navy rather than pure black for dark backgrounds.
-   Keep cards visually distinct from the page background.
-   Use semantic colours consistently in both themes.
-   Use the soft semantic container for banners and the stronger
    semantic colour for icons and emphasis.
-   Use `on-primary` for text and icons on primary-filled controls.
-   Do not use colour alone to communicate success, warning, or error;
    include an icon and a text label.

------------------------------------------------------------------------

## 3. Typography

Use the existing **Inter** font family. Values are dp/sp implementation
recommendations reconstructed from the reference.

  Style       Size           Weight   Line height
  --------- ------ ---------------- -------------
  Title         24       700 / Bold            32
  Heading       18   600 / Semibold            24
  Body          14    400 / Regular            20
  Label         12     500 / Medium            16
  Caption       10    400 / Regular            14
  Button        14   600 / Semibold            20

### Typography usage

-   Screen title: Title or Heading depending on available width.
-   Greeting: 14, semibold.
-   Task name: 14, semibold.
-   Field label: 12, medium.
-   Field value: 14, medium.
-   Helper text: 11--12.
-   Status message: 14, semibold.
-   Batch ID: 12, medium.
-   Timestamp: 10--11, regular.
-   Use sentence case for normal labels. Avoid all-uppercase labels.

------------------------------------------------------------------------

## 4. Shape, spacing, elevation, and touch targets

### 4.1 Corner radii

  Component                       Radius
  ------------------------ -------------
  Screen cards                      16dp
  Raised cards                      16dp
  Dashboard tiles                   14dp
  Form section cards                14dp
  Input fields                      12dp
  Search / text fields              12dp
  Primary buttons                   14dp
  Secondary buttons                 14dp
  Language pill                     20dp
  Step indicator circles     12dp radius
  Feedback banners                  12dp
  Scan panel                        18dp
  Circular status icon               50%

### 4.2 Spacing

Use an 8dp base grid.

  Usage                              Spacing
  ------------------------------- ----------
  Horizontal screen padding             16dp
  Top content spacing                   16dp
  Card internal padding                 16dp
  Between dashboard tiles           10--12dp
  Between major cards                   16dp
  Between form fields                   12dp
  Between field label and input          4dp
  Between form sections                 16dp
  Between heading and content            8dp
  Between icon and label                 8dp
  Bottom safe-area padding              16dp

### 4.3 Elevation

  Element             Elevation
  ----------------- -----------
  Page background             0
  Standard card          1--2dp
  Dashboard tile            2dp
  Raised card               3dp
  Primary button            2dp
  Modal / overlay           8dp

Suggested React Native shadow:

``` js
{
  shadowColor: '#102A43',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.10,
  shadowRadius: 6,
  elevation: 2
}
```

### 4.4 Touch targets

-   Main action: minimum 56dp high.
-   Task tile: approximately 88--104dp high.
-   Standard button: minimum 48dp high.
-   Icon-only top-bar control: 48dp touch area.
-   Input: 48--52dp high.
-   Step indicator: approximately 28dp visual diameter; it is not an
    interactive control.

Use a generous hit area even when the visible icon is smaller.

------------------------------------------------------------------------

## 5. Shared application chrome

### Top bar

-   Approximately 48dp high.
-   Back arrow on the left when the screen has a parent.
-   Screen title next to the back arrow.
-   `ID | EN` language pill at the right.
-   Light-theme sun icon or dark-theme moon icon at the far right.
-   Maintain consistent alignment, spacing, and touch areas on every
    screen.
-   Use a 16dp horizontal screen inset.

### Theme consistency

-   Preserve component dimensions between themes.
-   Change surface, border, text, icon, and shadow colours only as
    needed.
-   Do not invert the whole screen as a single bitmap.
-   Dark mode uses layered navy surfaces, not black backgrounds.

### Bottom actions

-   Keep primary workflow actions reachable above the device safe area.
-   Use a fixed bottom action bar on Loading IWI Step 1 and Step 2.
-   Keep content scrollable behind/above the action bar as appropriate.
-   Apply keyboard avoidance so the active field and action button are
    not obscured.

------------------------------------------------------------------------

## 6. Screen-by-screen visual specification

All screen layouts below apply to both light and dark modes. Use the
colour tokens in Section 2 for the corresponding theme.

### 6.1 Sign In

**Top to bottom:**

1.  **Top bar**
    -   Approximately 48dp high.
    -   `ID | EN` pill and theme icon aligned to the right.
    -   16dp horizontal padding.
2.  **Brand area**
    -   HANA Contigency title.
    -   Two-line title, blue, bold, approximately 24dp.
    -   Subtitle: `Warehouse Operations at Your Fingertips`.
    -   Center aligned.
3.  **Illustration / warehouse visual**
    -   Contextual warehouse/paper-roll visual in the selected dashboard
        direction.
    -   Approximately 35--40% of screen height.
    -   Crop to fill the allotted area.
    -   No visible image border.
    -   The worker illustration can be used as an asset where the
        selected screen composition calls for it; do not replace the
        reference's warehouse image treatment indiscriminately.
4.  **Login card**
    -   Rounded card, approximately 16dp corners.
    -   Padding 12dp.
    -   Username field with user icon.
    -   Password field with lock icon and eye toggle.
    -   Approximately 8--10dp vertical gap between fields.
5.  **Masuk button**
    -   Full width.
    -   48--56dp high.
    -   Primary blue fill, white semibold label, 14dp radius.

**Dark mode:** navy background, darkened warehouse imagery, dark raised
login card, dark input surfaces, white input text, blue primary action,
moon icon.

The login card overlaps the lower portion of the illustration as in the
reference.

### 6.2 Home

**Top to bottom:**

1.  Header with `Home` title, language pill, and theme icon.
2.  Warehouse hero image:
    -   Full available width.
    -   Approximately 120--145dp high.
    -   Industrial warehouse / paper-roll photography.
    -   Rounded lower corners.
    -   Subtle dark overlay if required for contrast.
3.  Signed-in operator card:
    -   Blue surface or blue gradient.
    -   White circular user icon.
    -   `Signed in as` and `Example Operator`.
    -   Approximately 54dp high.
    -   14dp corners.
4.  Six task tiles in a two-column, three-row grid:
    -   10--12dp gaps.
    -   White individual cards in light mode.
    -   Approximately 80--88dp high.
    -   14dp corners.
    -   Centered icon above task label.

  Grid position   Label        Icon concept
  --------------- ------------ ----------------------
  Row 1, left     Pulp         Paper rolls
  Row 1, right    APR          Document
  Row 2, left     APR SMG      Factory
  Row 2, right    APY          Cylindrical material
  Row 3, left     BIN TO BIN   Transfer arrows
  Row 3, right    IHP          Storage box

5.  Sign out:
    -   Full-width outlined blue button.
    -   44--48dp high.
    -   At the bottom of the scrollable content.

**Dark mode:** navy page, darkened hero image, blue operator card, dark
raised task tiles, bright blue icons, white labels, blue-outlined Sign
out action.

### 6.3 Pulp submenu

**Top to bottom:**

1.  Top bar with back arrow, `Pulp`, language pill, and theme icon.
2.  Pulp hero card:
    -   Warehouse photograph.
    -   Rounded 16dp card.
    -   Approximately 120--140dp high.
    -   Pulp icon in a circular light-blue background.
    -   `Pulp` heading and `Select your task` subtitle.
3.  Three option cards:
    -   White raised cards in light mode.
    -   52--60dp high.
    -   10dp vertical spacing.
    -   Left icon, bold task name, right-facing blue chevron.
    -   14--16dp corners.

Options: - Loading IWI - Loading LCR Breakbulk - Loading LCR Container

**Dark mode:** navy page, dark hero card / darkened image, dark option
cards, blue icons and chevrons, white labels.

### 6.4 Loading IWI --- Step 1 of 2 (form)

**Top to bottom:**

1.  Header: back arrow, `Loading IWI`, language pill, theme icon.
2.  Step indicator:
    -   Two numbered circles connected by a horizontal line.
    -   Step 1 filled blue.
    -   Step 2 white with blue outline.
    -   Caption `Step 1 of 2`.
    -   Approximately 48dp total height.
3.  Form section cards, in this order:

#### Section A --- Warehouse Information

White raised card in light mode; dark raised card in dark mode. 14dp
radius, 16dp internal padding.

  Field         Initial / example value   Behaviour
  ------------- ------------------------- -------------------------------------------
  WH Code       A01                       Read-only; helper `From your account`
  WH Location   L01                       Read-only; helper `From your account`
  Plant         Select Plant              Dropdown
  SLoc          1201                      Prefilled / account-derived if applicable

#### Section B --- Transaction Information

Same section-card appearance and spacing.

  Field             Example / placeholder   Behaviour
  ----------------- ----------------------- ---------------
  Trans ID          Empty                   Text input
  Quantity          Empty                   Numeric input
  Material Number   Empty                   Text input

#### Section C --- Storage Information

Same section-card appearance and spacing.

  Field                      Example / placeholder   Behaviour
  -------------------------- ----------------------- -----------
  Special Grade              Select Grade            Dropdown
  Source Storage Type        Select Source           Dropdown
  Destination Storage Type   Select Destination      Dropdown
  Printer                    Select Printer          Dropdown

4.  **Next button**
    -   Fixed at the bottom above the safe area.
    -   Full width.
    -   Approximately 48--56dp high.
    -   Disabled grey treatment until required fields are complete.
5.  **Helper message**
    -   Red warning icon.
    -   `Complete the form before scanning.`
    -   11--12dp text.
    -   Positioned near the bottom action area, without overlapping it.

**Dark mode:** dark navy page, dark raised section cards, dark input
backgrounds, white labels and values, blue active step, muted disabled
Next action, semantic red helper message.

**Scrolling:** all three sections must remain accessible on the small
display. The bottom action stays accessible while the form scrolls.

### 6.5 Loading IWI --- Step 2 of 2 (scan)

**Top to bottom:**

1.  Header: back arrow, `Loading IWI`, language pill, theme icon.
2.  Step indicator:
    -   Step 1 shown as completed with check.
    -   Step 2 highlighted blue.
    -   Caption `Step 2 of 2`.
3.  Scan card:
    -   Large rounded card, approximately 180--210dp high.
    -   Large blue scan illustration centered.
    -   Text: `Ready to scan, press the scan button on the device`.
    -   Center aligned.
    -   No camera preview, no camera shutter, and no camera viewfinder.
4.  Batch progress:
    -   Label such as `2 of 3`.
    -   Blue progress fill over light grey track.
    -   Track 6--8dp high.
5.  Scanned Batches card:
    -   Header `Scanned Batches`.
    -   Right-aligned `Latest first`.
    -   Newest first:
        -   `B002` --- `10:24:17`
        -   `B001` --- `10:23:50`
    -   Structured rows with subtle dividers.
6.  Bottom action bar:
    -   Back: outlined blue.
    -   Save: filled blue.
    -   Both approximately 48dp high.
    -   Save receives stronger visual emphasis.

**Dark mode:** navy page, dark raised scan card, bright blue scan
symbol, white instruction text, dark progress track with blue fill, dark
batch card, blue Save, outlined Back.

**Hardware behaviour:** the scan panel is an instruction/status surface.
The Zebra hardware scan trigger reads the barcode. A successful trigger
adds the batch to the list. Do not implement an on-screen camera
workflow.

### 6.6 Success feedback

-   Keep the Loading IWI header and scanning content.
-   Show a green success banner near the top of the content.
-   Soft green container, 12dp corners.
-   Green circular check icon.
-   Primary text: `IWI posted.`
-   Secondary text: `IWI# IWI5100-000001`.
-   Keep scan panel, progress, and batch list visible where the workflow
    requires them.
-   Preserve the bottom action area according to the app's posting flow.

**Dark mode:** deep green container, bright green check, white primary
status text, muted green secondary text.

### 6.7 Warning feedback

-   Keep the Loading IWI header and scanning content.
-   Show an amber warning banner near the top.
-   Pale amber container, 12dp corners.
-   Orange warning triangle.
-   Text: `Batch already scanned`.
-   Do not add the duplicate batch to the list.
-   Preserve the current scan state and existing batch list.

**Dark mode:** deep amber/brown container, bright amber icon, white
warning text.

### 6.8 Error feedback

-   Keep the Loading IWI header and scanning content.
-   Show a red error banner near the top.
-   Pale red container, 12dp corners.
-   Red circular exclamation icon.
-   Text: `Cannot reach the server`.
-   Preserve scanned batch data.
-   Provide a retry path without clearing the current list.

**Dark mode:** deep red container, bright red icon, white error text.

------------------------------------------------------------------------

## 7. SVG icon assets

Use these standalone SVGs with a 24 × 24 viewBox, 2px rounded strokes,
and `currentColor`. They can be rendered with `react-native-svg`. Set
the rendered icon size to 24dp unless a screen specifies otherwise.

### 7.1 Pulp --- paper rolls

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <ellipse cx="7" cy="7" rx="4" ry="2.5"/>
  <path d="M3 7v9c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5V7"/>
  <ellipse cx="17" cy="12" rx="4" ry="2.5"/>
  <path d="M13 12v7c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5v-7"/>
</svg>
```

### 7.2 APR --- document

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M6 2h8l5 5v15H6z"/>
  <path d="M14 2v5h5M9 12h7M9 16h7M9 19h5"/>
</svg>
```

### 7.3 APR SMG --- factory

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 21V10l6 4v-4l6 4V5h5v16z"/>
  <path d="M15 5V2h3v3M7 18h2M12 18h2M17 18h2"/>
</svg>
```

### 7.4 APY --- cylindrical material

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="5" width="18" height="14" rx="7"/>
  <circle cx="8" cy="12" r="3"/>
  <path d="M8 9v6M11 9v6"/>
</svg>
```

### 7.5 BIN TO BIN --- transfer

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 8a8 8 0 0 1 14-3l2 2"/>
  <path d="M20 3v4h-4M20 16a8 8 0 0 1-14 3l-2-2"/>
  <path d="M4 21v-4h4"/>
  <path d="M8 12h8M13 9l3 3-3 3"/>
</svg>
```

### 7.6 IHP --- storage box

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m3 7 9-5 9 5-9 5z"/>
  <path d="M3 7v10l9 5 9-5V7M12 12v10"/>
  <path d="m9 5 9 5"/>
</svg>
```

### 7.7 Back

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M19 12H5M12 19l-7-7 7-7"/>
</svg>
```

### 7.8 Language

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>
</svg>
```

### 7.9 Light theme

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
  <circle cx="12" cy="12" r="4"/>
  <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>
</svg>
```

### 7.10 Dark theme

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/>
</svg>
```

### 7.11 Eye on

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/>
  <circle cx="12" cy="12" r="3"/>
</svg>
```

### 7.12 Eye off

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
  <path d="M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a14 14 0 0 1-3 3.8M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10 10 0 0 0 4-.8"/>
</svg>
```

### 7.13 Scan --- hardware scan indicator

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>
  <path d="M8 9v6M11 8v8M14 9v6M17 8v8"/>
</svg>
```

### 7.14 Success

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="m7 12 3.5 3.5L17 9"/>
</svg>
```

### 7.15 Warning

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.8 3h15.4a2 2 0 0 0 1.8-3l-7.8-14.1a2 2 0 0 0-3.4 0Z"/>
  <path d="M12 9v4M12 17h.01"/>
</svg>
```

### 7.16 Error

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="M12 7v6M12 17h.01"/>
</svg>
```

### 7.17 Step check

``` svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="12" cy="12" r="10"/>
  <path d="m7 12 3.5 3.5L17 9"/>
</svg>
```

------------------------------------------------------------------------

## 8. Illustration and decorative assets

### 8.1 Hard-hat warehouse worker illustration

Intended appearance:

-   Waist-up warehouse operator.
-   Yellow hard hat.
-   Blue work shirt.
-   Fluorescent yellow safety vest with reflective bands.
-   Black rugged handheld tablet.
-   Friendly, professional expression.
-   Clean illustrated shading and crisp edges.
-   No text, logos, or additional people.

Asset specification:

  Property        Value
  --------------- -------------------
  Format          PNG
  Background      Transparent alpha
  Canvas target   1024 × 1024
  Subject         Waist-up
  Placement       Centered
  Safe margin     5--8%
  Tablet          Included
  Text / logo     None

**Asset verification:** a generated preview may visually show a
checkerboard without containing a real alpha channel. Verify the PNG
alpha channel before shipping it as transparent. Do not use a
checkerboard baked into the image.

### 8.2 Decorative blue footer shape

Use only where the reference shows the curved blue footer treatment.

``` svg
<svg viewBox="0 0 400 120" xmlns="http://www.w3.org/2000/svg">
  <path d="M0 75C100 35 220 45 400 0V120H0Z" fill="#1A73E8"/>
  <path d="M0 95C130 55 260 65 400 28V120H0Z" fill="#0B5FC6"/>
</svg>
```

------------------------------------------------------------------------

## 9. What is different from a plain menu and outlined form?

  -----------------------------------------------------------------------
  Component               Plain UI                Visual Dashboard
  ----------------------- ----------------------- -----------------------
  Home menu               Vertical pill buttons   Two-column illustrated
                                                  tile grid

  Task identity           Text-only               Individual icon and
                                                  label

  Home header             Plain title             Warehouse hero image

  User identity           Small text              Blue signed-in operator
                                                  card

  Pulp submenu            Outlined list           Contextual hero card
                                                  plus raised option
                                                  cards

  Form                    One long outlined form  Grouped section cards

  Workflow                Single page             Two-step progress
                                                  indicator

  Scanning                Camera or manual entry  Dedicated
                                                  hardware-trigger scan
                                                  card

  Batch records           Plain text              Structured latest-first
                                                  list

  Feedback                Toast notification      Persistent semantic
                                                  status banner

  Background              Flat colour             Subtle contextual
                                                  imagery and tonal
                                                  surfaces
  -----------------------------------------------------------------------

The following elements are defining features and should not be removed:

1.  Two-column task tile grid.
2.  Contextual industrial photography.
3.  Blue signed-in operator card.
4.  Raised section cards for form grouping.
5.  Prominent two-step indicator.
6.  Dedicated scan instruction card.
7.  Structured scanned-batch list.
8.  Persistent success, warning, and error banners.
9.  Consistent light/dark component geometry.
10. Hardware-trigger scanning with no camera UI.

------------------------------------------------------------------------

## 10. Suggested React Native component hierarchy

This is a suggested visual component breakdown, not a requirement to
replace the existing app architecture.

``` text
App
└── ThemeProvider
    ├── AppHeader
    │   ├── LanguageSelector
    │   └── ThemeToggle
    │
    ├── SignInScreen
    │   ├── BrandHeader
    │   ├── WarehouseIllustration
    │   └── SignInCard
    │
    ├── HomeScreen
    │   ├── WarehouseHero
    │   ├── OperatorCard
    │   ├── TaskGrid
    │   │   └── TaskTile
    │   └── SignOutButton
    │
    ├── PulpScreen
    │   ├── PulpHero
    │   └── SubmenuCard
    │
    └── LoadingIWIScreen
        ├── StepIndicator
        ├── WarehouseInformationCard
        ├── TransactionInformationCard
        ├── StorageInformationCard
        ├── HardwareScanCard
        ├── BatchProgress
        ├── BatchList
        ├── FeedbackBanner
        └── BottomActionBar
```

### Layout behaviour

-   Step 1: form content scrolls; Next stays accessible at the bottom.
-   Step 2: scan instruction, progress, and batch list are visible;
    batch list can scroll if it grows.
-   Bottom action bar stays above the safe area.
-   Keyboard avoidance must prevent the keyboard from obscuring active
    fields or actions.
-   Preserve existing app navigation and backend behaviour.

------------------------------------------------------------------------

## 11. Final implementation checklist

### Brand and themes

-   [ ] HANA Contigency brand identity is consistent across screens.
-   [ ] Inter is used for all text.
-   [ ] Light and dark themes use the same component geometry.
-   [ ] ID / EN language control is present in the top bar.
-   [ ] Theme control is present in the top bar.
-   [ ] Blue `#1A73E8` is the light-theme brand primary.

### Sign In and navigation

-   [ ] Sign-in illustration / warehouse visual follows the reference.
-   [ ] Username and password fields have leading icons.
-   [ ] Password visibility toggle has eye-on and eye-off states.
-   [ ] Masuk is the primary action.
-   [ ] Home contains six task tiles in a two-column grid.
-   [ ] Each task has its own icon.
-   [ ] Sign out is at the bottom of Home content.
-   [ ] Pulp submenu contains all three Loading options.

### Loading IWI Step 1

-   [ ] Step 1 of 2 indicator is visible.
-   [ ] Warehouse Information contains WH Code, WH Location, Plant, and
    SLoc.
-   [ ] Transaction Information contains Trans ID, Quantity, and
    Material Number.
-   [ ] Storage Information contains Special Grade, Source Storage Type,
    Destination Storage Type, and Printer.
-   [ ] Read-only fields are visually distinguishable.
-   [ ] Dropdowns have clear selection affordances.
-   [ ] Next is disabled until required fields are complete.
-   [ ] Helper text says `Complete the form before scanning.`

### Loading IWI Step 2

-   [ ] Step 2 of 2 indicator is visible.
-   [ ] Scan instruction card is visible.
-   [ ] Instruction says
    `Ready to scan, press the scan button on the device`.
-   [ ] Zebra hardware trigger is used for barcode scanning.
-   [ ] No camera preview or camera viewfinder exists.
-   [ ] Batch progress is visible.
-   [ ] Scanned batches appear newest first.
-   [ ] Back and Save actions are accessible at the bottom.

### Feedback states

-   [ ] Success: `IWI posted.` and `IWI# IWI5100-000001`.
-   [ ] Warning: `Batch already scanned`.
-   [ ] Error: `Cannot reach the server`.
-   [ ] Semantic icons and colours are used.
-   [ ] Existing batch data is retained after a server error.
-   [ ] Duplicate batches are not added.

### Device usability

-   [ ] Main actions are at least 56dp high where specified.
-   [ ] Standard controls are at least 48dp high.
-   [ ] Icon-only controls have 48dp touch areas.
-   [ ] Text remains legible on the approximately 5-inch display.
-   [ ] Scroll and keyboard behaviour are tested on the actual Zebra
    device.
-   [ ] Light and dark themes are checked on-device.

------------------------------------------------------------------------

## 12. Reference board interpretation

The generated screen board is a visual reference, not a set of
production-ready screen assets or a pixel-perfect Figma specification.
Use this document for consistent reconstruction and validate the
implementation against the original selected Concept 3 images.

Where a generated board omits details or compresses text, follow the
explicit field lists, screen requirements, and component rules in this
document. In particular, Step 1 must contain all eleven fields across
the three named sections, and Step 2 must use the Zebra hardware trigger
rather than a camera.
