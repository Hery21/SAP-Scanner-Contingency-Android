## Plan — Field scanner mobile app

What this is: an internal company app for field operators. A scanner device scans barcodes; the scanned data is shown and
managed in the app, sent to the backend, and works offline. Built with Expo (React Native) and TypeScript.

This file is the plan. docs/PROGRESS.md is what has actually been done. .github/copilot-instructions.md is how the work is
done. Only the next phase is planned in detail (YAGNI); later phases are outlines until they are next.

### Decisions

| Decision      | Choice                                                                                                                                                            | Why                                                                                                                        | Revisit when                                          |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Platforms | Android is the release target for now. iOS is deferred until it is needed. Web is for development only. | Said by the owner. | iOS or a web release is needed. |
| Framework     | Expo SDK 57, TypeScript strict, React Compiler on (already in app.json).                                                                                          | It is what the project already has.                                                                                        | SDK 58 is wanted for a feature.                       |
| Routing       | Expo Router (file-based). Route files in src/app are thin; the real screens live in src/screens.                                                                  | Login gate, tabs and deep links come with it. A test file inside src/app would become a route, so tests cannot live there. | Never expected.                                       |
| Tabs          | JavaScript tabs (React Navigation) with a custom raised Scan button in the middle.                                                                                | The Scan button needs a custom tab button. Native tabs are the platform bar and are marked unstable in the template.       | Native tabs become stable and can do a raised button. |
| UI            | Plain React Native components and our own typed theme. No UI library.                                                                                             | Said by the owner.                                                                                                         | A component is needed that is hard to write by hand.  |
| Imports       | Relative. The template's "@/" alias is dropped.                                                                                                                   | Same as the table template; one less thing for Jest and Metro to agree on.                                                 | Paths get deep enough to hurt.                        |
| Tests         | Jest + jest-expo + @testing-library/react-native (13 while on SDK 57). Tests sit next to the code.                                                                | What the template ships; Expo documents it.                                                                                | SDK 58 (RNTL 14).                                     |
| Lint / format | ESLint 9 (flat) with eslint-config-expo, Prettier, eslint-config-prettier last. `eslint .`, not `expo lint`.                                                      | Same rules as the table template (no semicolons, single quotes, trailing commas, 100 columns).                             | —                                                     |
| Look          | Tokens copied from the table template: navy primary, purple secondary, Inter, status colours, 8px grid, 8px radius. Light, dark and system, with a manual switch. | Said by the owner ("all of it").                                                                                           | A brand change.                                       |
| Build         | Local APK with Gradle (`expo prebuild`, then `gradlew assembleDebug`). No EAS needed. Needs the Netskope root certificate in the JDK 17 truststore.               | The first thing that breaks behind Netskope, so it is tried early (0.5).                                                   | —                                                     |
| Process       | Every change is a phase-runner plan (.phase-runner/plans). TDD. Four commit types only.                                                                           | The table template's workflow.                                                                                             | —                                                     |

### Why Expo Router (and not a single screen)

Expo Router is file-based navigation, not a single-screen starting point: each file in src/app is a screen with a URL.
A single-screen app (the Blank template) has no navigation until one is added by hand.

|      | Expo Router                                                                                                                                                | Single screen + React Navigation by hand                                                        |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Pros | Login gate, tabs and deep links are built in; screens are found by file name; typed routes (already on in app.json); the template and Expo docs assume it. | Fewer concepts at first; no file-name rules.                                                    |
| Cons | Every file in src/app becomes a route, so tests and helpers cannot live there (hence thin route files); one more thing to learn.                           | A login gate, tabs and back-button handling must all be written and kept by us (YAGNI says no). |

Decision: keep Expo Router. This app needs a login gate and bottom tabs from the start, which is what it is for.

### Open questions (the answers decide a phase; nothing before it is blocked)

| #   | Question                                                                                                                                                                                                                        | Blocks                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Q1 | Answered: a dedicated hardware scanner on a recent Android. It types each code into the focused field and ends it with Enter (the keyboard wedge), and the app reads it from a text field (unit 3.0). The camera and Android intents are not used. The exact device models are still open: the settings are checked on the device when it arrives. | - |
| Q2 | Answered in 1.0: the API is contract-first (api/openapi.yaml). Sign-in is a bearer token and is needed only to write; reading and scanning need no session. The remaining backend decisions are in api/README.md, Open items. | - |
| Q3 | Answered in 0.4: display name HANA Contigency, slug css-hana_contigency-mobile, URL scheme hana-contigency, Android package com.rapp.hana_contigency. The iOS bundle id is deferred. | - |
| Q4 | Partly answered: the same barcode can be scanned twice, with a pop-up warning (unit 3.2). Still open: what one scan record holds (its fields), who wins when the server and the device disagree, and when it syncs (a Sync button was mentioned earlier). | Phases 4 and 5. |
| Q5 | Answered: English and Indonesian, starting in Indonesian (unit 1.7). | - |

### Phase 0 — Foundations

| Unit | What                                                                                                                                | Status                                                              |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 0.1  | Clean baseline: the Expo demo and the web target removed; Prettier, ESLint, strict tsc, scripts; every check passes.                | done |
| 0.2  | Theme: tokens, light and dark themes, ThemeProvider with a system / light / dark preference and a manual switch, useAppTheme. TDD.  | done                                                                |
| 0.3  | Fonts (Inter) and the root layout: providers, status bar, the splash screen held until fonts are ready and always released.         | done                                                         |
| 0.4  | App identity in app.json and package.json (needs Q3). A test guards the format.                                                     | done                                                         |
| 0.5  | The first debug APK built locally behind Netskope and installed on a device. No code; the result and the steps go into PROGRESS.md. | done                                                         |

#### 0.1 — Definition of done

- `npm run typecheck`, `npm run lint`, `npm run format:check` pass with no warnings; `npx jest --passWithNoTests` runs.
- src/ holds only src/app/\_layout.tsx and src/app/index.tsx. No file imports a removed module.
- jest-expo matches the SDK. `npx expo-doctor` reports no problem (or the network blocked it, and that is written down).
- Not part of 0.1 and checked by hand: `npx expo start` opens on an Android emulator or device and shows "Baseline ready".

#### 0.2 — Test list (written first, red, then the code)

Tokens (src/theme/tokens.ts, raw values only):

1. The light and dark palettes have exactly the same keys.
2. In both schemes: text on background, text on surface and onPrimary on primary have a contrast ratio of at least 4.5;
   secondary text on surface at least 4.5 as well (a helper inside the test computes the WCAG ratio).
3. `resolveStatusKey` maps SUCCESS, WARNING and ERROR in any letter case and with spaces around; anything else
   (unknown string, empty string, null, undefined, a number, an object) is UNKNOWN. It never returns its input.
4. The spacing scale is a multiple of 4 and strictly increasing.

Theme (src/theme/theme.ts): 5. `lightTheme.dark` is false, `darkTheme.dark` is true; both themes have the same shape.

Provider and hook (src/theme/ThemeProvider.tsx, useAppTheme.ts): 6. With the preference "system" the theme follows the device scheme, light and dark. 7. A device scheme of null, undefined or "unspecified" gives the light theme. 8. The preference "light" or "dark" wins over the device scheme. 9. `toggleTheme` flips the theme that is on screen, including when the preference was "system". 10. When the device scheme changes while the preference is "system", the theme follows. 11. `useAppTheme` outside the provider throws an error that names ThemeProvider.

Not built in 0.2 (YAGNI): remembering the choice after the app closes, a per-screen theme, more than two schemes.

#### 0.6 — Dependency security baseline — done

- Applied only compatible npm remediation without --force.
- Kept Expo SDK 57 and Expo Router 57 aligned.
- Documented transitive findings that require incompatible SDK changes.

#### Phase 1 — Sign-in on demand (units 1.0 to 1.8)

The app needs a session to open anything: the screens of the app exist only for a signed-in user (unit 7.4a, AppStack). A cold start, a sign-out and an expired session all land on the sign-in. The sign-in modal of Phase 1 still serves a write that needs one. The API is contract-first: api/openapi.yaml is the source of truth (api/README.md).

| Unit | What | Status |
| --- | --- | --- |
| 1.0 | API contract for sign-in and sign-out, with a lint gate (npm run api:lint). | done |
| 1.1 | Sign-in response parser; its test fixtures are the contract examples. | done |
| 1.2 | Mock server that serves the contract examples; the scenario comes from the user name. | done |
| 1.3 | API config from EXPO_PUBLIC_API_URL, validated. | done |
| 1.4 | Sign-in and sign-out client over a small transport: 15 second timeout per attempt; a failed call (no answer, timeout, 5xx) is tried again twice (3 attempts in all); any 4xx, including 401 and 403, is called once and reported; typed errors. | done |
| 1.5 | Session store: expo-secure-store on a device, localStorage on the web (development only), so a restart or a reload keeps the session. Expired, corrupt and failing storage are handled without throwing. | done |
| 1.6 | Auth state and the write flow: on a 401, or with nobody signed in, the sign-in modal opens over the current screen; after a sign-in it closes first and the write is then replayed once as a new call; closing the modal cancels the write; a 403 is reported and not replayed. The state is restored in the background. | done |
| 1.7 | Languages: a typed dictionary (no library) in Indonesian, the default, and English, with a text for every error code the client can report; format for placeholders; a provider and hook with setLanguage and toggleLanguage. The language is kept in memory. | done |
| 1.8 | Button, TextField, PasswordField, a language switch and the sign-in screen (with the language switch on it); every text from the dictionary, every colour from the theme. | done |
| 1.9a | Wiring: the root layout moves from Slot to Stack with a native header; AppProviders puts I18nProvider and AuthProvider (real session store, real API client, and a presenter that pushes and leaves the sign-in modal route) inside AppBootstrap; the empty home page shows who is signed in, with two development-only buttons: a write that sends nothing, and sign out. | done |
| 1.9c | The fields of the sign-in look: a floating label, the legacy field look (pale fill, border, 8 point corner) and an eye icon inside the password field. | done |
| 1.9d | Field polish: the label moves up with an animation instead of jumping, and the browser focus rectangle is gone on the web. | done |
| 1.9e | The language switch and a theme switch (system, light, dark) as segmented controls. They are kept for Settings (Phase 2); the small menu button that held them on the sign-in page was replaced in 1.9e2. | done |
| 1.9e2 | Header controls: a back arrow instead of the Close button, and a small language toggle (ID, EN) at the right of the sign-in header. The theme follows the phone until Settings (Phase 2). | done |
| 1.9f | The sign-in look: the brand name HANA Contigency and the illustration in a card over the navy wave background (react-native-svg), a navy header with white controls, one column for a phone, as in the new resource page. The illustration is hidden while the keyboard is open. | done |
| 1.9f2 | A gap at the right end of the sign-in header, so that the language toggle does not touch the edge of the screen. | done |
| 1.9b | Dismissal: a swipe or the Android back button calls cancelSignIn(); runSignIn takes the waiting request before it closes the modal; checked by hand on web and on the emulator. | done |

The signed-in area: bottom tabs (Data, Scan in the middle with a larger icon, Settings), placeholder screens, the theme
switch in Settings, Android back-button behaviour, safe areas.

| Unit | What | Status |
| --- | --- | --- |
| 2.0 | The app shell: bottom tabs drawn by our own tab bar (the first tab, Scan raised in the middle as a round button, Settings) with icons drawn from paths; the old home page as the first tab; a Scan placeholder; the Settings screen with the language and theme switches; the Android back button goes to the first tab; the bottom safe area. | done |
| 2.0a | The first tab says Data in both languages. The dictionary test has a short allow list of texts that are the same in both languages on purpose. | done |
| 2.0b | The API mode: EXPO_PUBLIC_API_MODE is mock or live. In development it is mock by default, and the app answers sign-in and sign-out by itself from the contract examples, so it runs without a backend. A release build is always live. The README files say how. | done |

### Phase 3 — Scanner (outline; Q1)

Hardware scanner, keyboard wedge (Q1 answered). No camera permission is needed.

| Unit | What | Status |
| --- | --- | --- |
| 3.0 | The scan screen takes the codes that the scanner types (a focused field, the soft keyboard hidden, Enter ends a code), cleans them, and shows the last scan and the earlier ones. The scans are in memory only. | done |
| 3.1 | A short vibration when a scan is taken (the permission to vibrate is in app.json), and expo-camera removed: the package, its plugin and its permission text. Needs a native rebuild. | done |
| 3.2 | The same barcode can be scanned twice. The scan is taken, and a pop-up warns that the code was scanned before, with the time of the earlier scan. Only the codes of this run of the app are remembered. | done |
| 3.3 | What one scan record holds, who wins when the server and the device disagree, and what a duplicate is once scans are stored. Waits for the rest of Q4. | not started |

### Phase 4 — Scanned data as cards (outline; Q4)

Cards, not a table.

| Unit | What | Status |
| --- | --- | --- |
| 4.0 | The Data tab shows the scans of this run of the app as cards (a card, a list with an empty state, one store that the scan screen puts each scan into). In memory only. | done |
| 4.0a | The development tools of the Data tab are one card (a badge, a title, the API line, the buttons) with short labels, and the Button has a minimum height instead of a fixed one, so that a label that wraps has room. The design rules are in docs/DESIGN-RULES.md. | done |
| 4.1 | Loading and error states, and opening a card. Needs the scans in storage (Phase 5) and the scan record (Q4). | not started |

### Phase 5 — Offline storage and sync (outline; Q4)

Local database (a scan is written to the device before anything is sent), an outbox of unsent records, sending with
retry and idempotency, connectivity detection, what the user sees while records wait. This also gives the theme
preference a place to be stored.

### Phase 6 — Release (outline)

Versioning, release signing, a release APK, how the APK reaches the devices.

| Unit | What | Status |
| --- | --- | --- |
| 6.0 | The release: a versionCode, release signing with our own upload key (the key is in the gradle.properties of the user, and a script puts the signing back after every prebuild), a check before the build, one command that builds the APK and looks at its signature, and the runbook (docs/release/README.md). | done |
| 6.1 | How the APK reaches the devices (adb, a file share, or the mobile device management of the company), and the first real release on the scanner. Waits for the owner. | not started |

#### Phase 7 — The screens of the PRD (outline)

Login, Home, a menu for each category and the screens under it, all drawn from one spec file for each screen (src/spec/README.md). The legacy stock-take stays required and becomes one menu node that opens a screen of its own.

| Unit | What | Status |
| --- | --- | --- |
| 7.0 | The spec core: the vocabulary, the field library, the rules, the three Pulp screens and the registry. Pure code, checked against the PRD. | done |
| 7.1 | The API contract 0.2.0 and the mock: the profile of the user in the sign-in answer, the special grades, four checks, the batches of an IWI and the posting (idempotent), the client for them (src/pulp), and the mock in the app. | done |
| 7.2 | The field components (FormField, SelectField, ScanField), the rules of a field (formModel), and a development preview of a form on the Data tab. | done |
| 7.3 | The loading screens: SpecScreen draws a spec with the real fields, the server checks, the scan, the table of batches, the prompt to save and the posting; the behaviour is src/pulp/loadingController.ts. Opened from the development card on the Data tab until 7.4. | done |
| 7.4a | The login gate: the screens of the app exist only for a signed-in user (Stack.Protected in AppStack); signed out, only the sign-in exists. | done |
| 7.4 | Navigation, the rest: the menu screen, one dynamic route, menu access, Settings on Home. Replaces the bottom tabs (Q1). | done |
| 7.5 | Login to the PRD: a field that is left empty says that it is required (the lengths have no error, by decision of the owner; the show / hide eye was there already), and the reason under the title is switched off. | done |
| 7.6 | The other categories (APR, APR SMG, APY, BIN TO BIN, IHP): one spec file for each screen. Needs their PRD sections. | not started |
| 7.7 | A draft: the form and the scanned batches kept on the device. Needs Q7. | not started |

#### Phase 10 — The real sign-in (outline)

The app signs in against the HANA backend, and the backend checks the user in the company directory (LDAP) or in Keycloak. The app never talks to Keycloak and never draws a Keycloak page.
A session is the one access token of 24 hours: there is no refresh token. A locked account is unlocked by an administrator in the web app.

| Unit | What | Status |
| --- | --- | --- |
| 10.0 | The API contract 0.3.0: a forgot-password call. An e-mail for a Keycloak account, nothing for a directory account, the same answer for both. | done |
| 10.1 | The client for it (`forgotPassword`) and the answer of the mock inside the app. | done |
| 10.1b | The same answer on the mock server (tools/mock-api). | done |
| 10.1c | Forgot password tells a directory account (409) and a locked account (403): the contract, the code and its texts. | done |
| 10.1d | The two mocks answer the same: `ldap` gets 409, `locked` gets 403, every other user name gets 202. | done |
| 10.2 | The "Forgot password?" link on the sign-in screen, its texts in both languages, and what it tells a directory user and a Keycloak user. | done |

### Rules for every unit (the checklist a plan must satisfy)

1. The tests come from the unit's test list, are written first, and are seen failing (`run` with `expectFail`) before the code.
2. The smallest code that passes them. Nothing for a later phase (YAGNI, Ponytail).
3. No raw colour, size or font in a component: values come from the theme, the theme from tokens.ts.
4. Both colour schemes work.
5. `npm run validate` passes. The plan's final `verify` runs it.
6. The unit's row in docs/PROGRESS.md is written by the plan, with what was NOT verified.
7. Commits: only feat, test, fix, refactor. The implementation is committed before its test.

### Running a plan

    node .phase-runner/run.mjs .phase-runner/plans/<plan>.plan.mjs --dry-run   # read this first
    node .phase-runner/run.mjs .phase-runner/plans/<plan>.plan.mjs

A failed step restores every file changed since the last commit and writes `.phase-runner/reports/<plan>-<time>.json`;
send that file back. The working tree must be clean (kit files committed) before a plan runs.
