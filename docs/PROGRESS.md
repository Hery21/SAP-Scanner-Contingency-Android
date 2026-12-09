## Project Progress

Last updated: 2026-11-30
Last updated by: the phase-runner (plans in .phase-runner/plans/)
Read this file FIRST in every session, before any other context file. It reflects the actual state of the repository,
not a conversation summary. The plan it tracks is docs/PLAN.md.

### How to keep this file accurate

Every plan that finishes a unit of work records it here in the SAME run (the `progress` step), then commits it with
`fix(housekeeping): record ... in docs/PROGRESS.md`. Do not let this file fall out of sync with the repo. Say plainly what
was NOT verified (a device, an emulator, a real backend) instead of leaving it out.

### Overall status

- Total tests passing: 2816
- Test files: 119
- npm run typecheck: pass, 0 errors
- npm run lint: pass, 0 problems
- npm run format:check: pass
- Last build of an APK: 2026-10-28, debug, local Gradle build; SHA-256 bb38df09847f89a813275c4bdf2d487d0e430defc1bb6c2ea2f7c2de0dacdcb9; 248027061 bytes

### Project

- What it is: an internal company app for field operators. A scanner device scans barcodes; the scanned data is managed in
  the app and sent to the backend, and it must work offline.
- Platforms: Android is the release target for now. iOS is deferred (no bundle id). Web is for development and quick UI checks only.
- First screen to build: Login. First screen to view data: cards, not a table.
- Visual identity: the same as the table template (navy and purple, compact enterprise feel, Inter, light and dark mode
  with a manual switch, status colours). Values are copied into src/theme/tokens.ts in 0.2.

### Phase 0 — Foundations

Status: complete. Units 0.1 through 0.5 are done. The first Android debug APK builds locally.

#### 0.1 — Clean baseline — done
| Unit | Location | Commits |
| --- | --- | --- |
| Expo demo and web target removed; two-route app | src/app/_layout.tsx, src/app/index.tsx, app.json | 7f87c67 (refactor) |
| Prettier, ESLint, strict tsc, scripts (typecheck, lint, format, format:check, validate); web and demo scripts and packages dropped | .prettierrc.json, .prettierignore, eslint.config.js, tsconfig.json, package.json | c8fa844 (feat) |
- The demo and the web script were removed (web development was restored afterwards). Imports are relative; the "@/" alias is dropped.
- Dropped as demo-only (react-dom and react-native-web were restored later, for web development): expo-device, expo-image, expo-symbols, expo-web-browser, expo-glass-effect, expo-linear-gradient, @expo/ui, @expo-google-fonts/press-start-2p. Kept on purpose: expo-camera (the scanner phase decides), expo-router and its peers, react-native-reanimated/worklets/gesture-handler (template infrastructure), expo-font and expo-splash-screen (0.3).
- jest-expo was ^54 on an SDK 57 project; it is now the version "expo install" gives for this SDK.
- The splash screen is not held any more (the demo's animated overlay was what released it); 0.3 adds the font and theme gate and the release.
- Not verified here: the app on a device or emulator. Run "npx expo start" and open it on Android and iOS.
- Automated checks: typecheck, lint, format:check clean; jest runs with no tests yet (the first tests are 0.2).

#### 0.2 — Typed light/dark theme foundation — done
| Unit | Location | Commits |
| --- | --- | --- |
| Raw design tokens, semantic status resolver, typed light and dark themes | src/theme/tokens.ts, src/theme/theme.ts | 74b6ea8 (feat), 08822cf (test) |
| System/light/dark preference, manual toggle API and guarded hook | src/theme/ThemeProvider.tsx, src/theme/useAppTheme.ts | 74b6ea8 (feat), 08822cf (test) |
- The theme carries the table template's navy/purple enterprise identity, Inter family names, semantic colours, spacing, radii, layout sizes, opacity and elevation. Raw visual values exist only in tokens.ts.
- System mode follows the device; null, undefined and unspecified device schemes fall back to light. Light and dark may be selected explicitly, and toggleTheme flips the theme currently on screen.
- Contrast tests guard the normal-text combinations used by the future screens at WCAG AA 4.5:1.
- Deliberately deferred: loading Inter and wiring ThemeProvider into the root layout (0.3); persisting the manual preference (Phase 5, when storage is chosen); a visible switch (Phase 2 Settings screen).
- Device verification: not done. Nothing consumes the provider yet; 0.3 wires it into the app.
- Automated checks: npm run validate passes.

#### 0.3 — Inter fonts and root app bootstrap — done
| Unit | Location | Commits |
| --- | --- | --- |
| Static Inter 400/500/600/700 faces, splash lifecycle, ThemeProvider and theme-aware StatusBar | src/components/AppBootstrap/AppBootstrap.tsx, package.json | 61f205f (feat), c539e8c (test) |
| Thin Expo Router layout and route; minimal themed device-check screen | src/app/_layout.tsx, src/app/index.tsx, src/screens/BaselineScreen/ | 61f205f (feat) |
- The splash is held at module load and is released only after the ready root has laid out. A font-load error still renders the app and releases the splash instead of leaving the operator stuck.
- SDK 57 uses four static Inter faces; no variable font is used. The themed baseline screen proves the family names that 0.2 declared are now loaded.
- The root layout remains route-only: startup behavior lives in AppBootstrap and screen behavior in BaselineScreen.
- Deliberately deferred: preference persistence (Phase 5), a visible theme control (Phase 2), auth (Phase 1), tabs (Phase 2), app identity (0.4).
- Device verification: not done. Check Android and iOS in both system colour schemes; splash visuals must ultimately be checked on a release build.
- Automated checks: npm run validate passes.

#### 0.4 — App identity — done
| Unit | Location | Commits |
| --- | --- | --- |
| Display name, project name and slug, URL scheme, Android package, splash blue | app.json, package.json, package-lock.json | ff46e6c (feat), 40850e4 (test) |
| Guard test for the format of each value | src/config/appIdentity/appIdentity.test.ts | 40850e4 (test) |
- Display name: HANA Contigency. The spelling is as given by the owner ("Contingency" is the usual English spelling); change it in app.json and in the test if it is a typo.
- Project name and Expo slug: css-hana_contigency-mobile. URL scheme: hana-contigency.
- Android package: com.rapp.hana_contigency. The requested com.rapp.hana-contigency is not valid, because an Android package allows only letters, digits and underscores; a test rejects hyphens. A different package is a different app on a device, so confirm it before the first APK is handed out.
- iOS: no bundle identifier is set. iOS is deferred until it is needed; the template's ios icon entry is untouched.
- The splash background is the theme's primary blue, and a test keeps it equal to lightPalette.primary. There is no dark splash variant and no logo: the Expo placeholder icon and splash image remain.
- The camera permission text is unchanged; Phase 3 sets it once Q1 (camera or hardware scanner) is answered.
- Not verified: the app label, the splash colour and a deep link on a device or emulator, and the first Gradle build (0.5). Restart Expo with "npx expo start --clear" after this change.
- Automated checks: npm run validate passes.

#### 0.5 — First local Android debug APK — done
| Unit | Result |
| --- | --- |
| Source validation | npm run validate and expo-doctor passed before native generation |
| Native generation | npx expo prebuild --platform android --clean --no-install |
| APK build | android\gradlew.bat :app:assembleDebug --no-daemon --stacktrace |
| Artifact | android/app/build/outputs/apk/debug/app-debug.apk — 248027061 bytes — SHA-256 bb38df09847f89a813275c4bdf2d487d0e430defc1bb6c2ea2f7c2de0dacdcb9 |
- Build environment: Java 17; Android SDK at D:\Local\Android\Sdk.
- The android/ directory and APK are generated artifacts and remain ignored. app.json is the source of native identity and splash configuration.
- The APK is a debug build signed with the generated debug keystore. It is for local verification, not production distribution.
- Device installation was not automated. Install with "adb install -r android/app/build/outputs/apk/debug/app-debug.apk" and verify the label "HANA Contigency", launch, blue splash, "Baseline ready", light/dark appearance and no startup crash.
- If Gradle later fails behind Netskope, import the Netskope root CA into the JDK 17 truststore used by Gradle; do not disable TLS verification.

#### 0.6 — Dependency security baseline — done

| Unit | Result |
| --- | --- |
| Compatible remediation | Ran npm audit fix without --force; the critical shell-quote finding was cleared |
| SDK compatibility | Expo SDK 57 and Expo Router 57 remained selected; expo-doctor passed |
| Project verification | npm run validate passed after lockfile remediation |
| Deferred findings | decode-uri-component through Expo Router, and deepmerge/zod through Expo/Jest tooling, require incompatible forced changes and were not force-fixed |
| Deprecation warnings | inflight/glob 7 and jsdom-related abab/domexception/whatwg-encoding are transitive test/tooling dependencies and are deferred to a compatible SDK/tooling upgrade |

- npm audit fix --force was deliberately not run because its proposed changes cross the selected Expo SDK boundary.
- No Expo, React Native, Router, Reanimated, Screens or Worklets major-version upgrade was performed.
- The audit is a dependency baseline, not proof that the application is secure; authentication and backend security controls belong to Phase 1 and the backend contract.
- Not verified here: a new Android APK. Phase 0.5 already verified the same SDK family locally; rebuild after a future native dependency change.

### Phase 1 — Login

Status: in progress. Units 1.0 to 1.8 are in docs/PLAN.md. A unit appears below once it is done.

#### 1.0 — API contract — done

| Unit | Location |
| --- | --- |
| OpenAPI 3.1 contract: sign-in and sign-out, problem-details errors, shared 400/401/403/500 responses | api/openapi.yaml, api/paths/, api/components/ |
| Conventions, versioning, change rules, backend notes and open decisions | api/README.md, api/CHANGELOG.md |
| Lint gate (Redocly CLI, examples validated against their schemas) | api/redocly.yaml, npm run api:lint |

- Contract version 0.1.0, a draft. Commit: 6de7194.
- The contract is new, not a copy of the legacy API: camelCase fields, one bearer access token with an expiresAt, HTTP status codes that mean what they say, and RFC 9457 error bodies with a stable code. The legacy signInMobile answers 201 for every outcome and has no code, so the backend needs a new handler (api/README.md, Notes for the backend).
- npm run api:lint runs Redocly CLI through npx, so it is not a project dependency and adds nothing to npm audit. It needs Node 22.12 or newer and downloads on first use. It is not part of npm run validate; every plan that edits api/ runs it.
- Not verified: the backend does not implement the contract yet, and the app is not written against it yet. Open decisions (operatorGroup, local accounts, refresh, lockout numbers, CORS) are listed in api/README.md.
- Automated checks: npm run api:lint and npm run validate pass.

#### 1.1 — Sign-in response parser — done

| Unit | Location | Commits |
| --- | --- | --- |
| Error code list, kept equal to the contract | src/auth/errorCodes.ts | 75c9ffc (feat), 94e5f52 (test) |
| Pure parser: HTTP status and body in, a session or a typed failure out | src/auth/parseSignInResponse.ts | 75c9ffc (feat), 94e5f52 (test) |
| Tests driven by the contract examples | src/auth/errorCodes.test.ts, src/auth/parseSignInResponse.test.ts | 94e5f52 (test) |

- The parser reads only the contract. A success needs accessToken, tokenType Bearer, an expiresAt with a time zone, and a user with employeeId, userName, name and a roles array; anything else is UNEXPECTED_RESPONSE. It builds a new object, so unknown fields from the server are never kept.
- A failure is the contract code and the HTTP status. The text of the server (title, detail) is dropped on purpose: the app shows its own English and Indonesian text for each code (unit 1.7). A code the app does not know is UNEXPECTED_RESPONSE, as the contract requires.
- The legacy signInMobile body is not understood and is reported as UNEXPECTED_RESPONSE. The backend gets a new handler (api/README.md).
- Every error example in api/components/examples is run through the parser, so a new example or a new code in the contract that the app cannot handle fails a test. errorCodes.test.ts reads api/components/schemas/ErrorCode.yaml and keeps the app's list equal to it.
- The contract now lives in this repository and the backend copies it from a tag (api/README.md, Using the contract from the backend repository). Tag the 0.1.0 commit once: git tag -a api-v0.1.0 -m "API contract 0.1.0" <commit that added api/>.
- Not verified: nothing calls the parser yet (the client is 1.4), and no real backend answers according to the contract yet.
- Automated checks: npm run api:lint and npm run validate pass.

#### 1.2 — Mock API server — done

| Unit | Location | Commits |
| --- | --- | --- |
| Mock server for sign-in and sign-out, started with npm run mock:api | tools/mock-api/server.mjs | 670d0e6 (feat), 5379836 (test) |
| The scenario table and the answers, built from the contract examples | tools/mock-api/scenarios.mjs | 670d0e6 (feat), 5379836 (test) |
| How to run it and what each user name does | tools/mock-api/README.md | 670d0e6 (feat) |
| Tests: the real server on a free port, over HTTP, every answer through the 1.1 parser | tools/mock-api/mockApi.test.ts | 5379836 (test) |

- Dependency-free Node (no new package, nothing for npm audit). The port is 8003, so it does not clash with the backend on 8002. It listens on 127.0.0.1; a phone needs --host 0.0.0.0 (tools/mock-api/README.md).
- The user name picks the scenario: a success (operator, admin, noroles, slow), each error code of the sign-in contract, a 502 HTML page and the legacy sign-in shape. The legacy and the HTML answers exist to prove that the app refuses what the contract does not allow.
- The bodies are the contract's examples. The server stops at start-up if a scenario uses an example that the contract no longer has, and a test fails if a contract error example cannot be reached from any scenario, or if a scenario is missing from the README.
- It answers the CORS preflight, because the app is developed on web, and it logs the method, the path and the status only, never a body.
- GET /__mock/scenarios lists the scenarios. It is outside the contract on purpose.
- Not verified: the mock is not a real backend, and nothing in the app calls it yet (the client is 1.4). A device or an emulator reaching it was not tried.
- Automated checks: npm run api:lint and npm run validate pass.

#### 1.3 — API configuration — done

| Unit | Location | Commits |
| --- | --- | --- |
| Pure resolver: raw value in, a clean base URL or the kind of problem out | src/config/apiConfig/resolveApiBaseUrl.ts | 177d48b (feat), ea36be5 (test) |
| Thin reader of EXPO_PUBLIC_API_URL, the platform and the development flag | src/config/apiConfig/apiConfig.ts | 177d48b (feat), ea36be5 (test) |
| The development value (the mock API) and a documented example | .env.development, .env.example | 177d48b (feat), ea36be5 (test) |
| Tests for the rules, the Android emulator host, the literal variable name and the env files | src/config/apiConfig/*.test.ts | ea36be5 (test) |

- No host is hardcoded in the app. The value comes from EXPO_PUBLIC_API_URL; .env.development is committed and holds the mock API (http://localhost:8003). Use .env.local, which git ignores, for a different value on one machine. Restart Expo with "npx expo start --clear" after changing an env file.
- .gitignore ignored every .env.* file except .env.example, which would also have hidden .env.development. 1.3 adds "!.env.development" after the ignore line; .env.local and .env.development.local stay ignored. A test keeps the order and fails if the machine-specific files are ever un-ignored.
- The rules: the value must be set, an absolute http or https URL with a valid host and port, with no user name or password, and no query or hash. A release build (development false) accepts https only. The result ends without a slash, so a path such as /api/v1/auth/sign-in is added to it. A rejected URL is reported as a kind of problem and never repeats the text it was given.
- Android emulator: from the emulator the computer is 10.0.2.2, not localhost. In development on Android the hosts localhost and 127.0.0.1 are rewritten to 10.0.2.2, so one value serves the web and the emulator. Other hosts, including a phone's network address, are left alone. A release build never rewrites.
- Resolution is lazy and returns a result instead of throwing, because viewing and scanning work offline and need no API: a missing or wrong URL must not stop the app from starting. The client (1.4) turns a rejected URL into a typed error.
- Expo inlines the value into the bundle only when it is written as process.env.EXPO_PUBLIC_API_URL. A test keeps it that way and fails on process.env[name] or a destructuring.
- Anything named EXPO_PUBLIC_ can be read by anyone who has the app. A test keeps the env files to EXPO_PUBLIC_ variables and the value free of credentials.
- A release build needs an https URL in .env.production, which is not created: the real address is not known yet. Until then a release build reports MISSING and cannot reach a backend. Android also refuses plain http in a release build.
- Not verified: the app does not read the URL yet (the client is 1.4), and neither the web page nor the emulator reached the mock. The mock must be started with npm run mock:api.
- Automated checks: npm run validate passes.

#### 1.4 — API client — done

| Unit | Location | Commits |
| --- | --- | --- |
| One attempt: timeout, network failure, JSON or text body | src/api/sendOnce.ts | 2f3a54b (feat), c17048e (test) |
| Retry rule | src/api/retryPolicy.ts | 2f3a54b (feat), c17048e (test) |
| callApi and performCall: base URL, request, retries; typed failures | src/api/callApi.ts, src/api/apiErrors.ts | 2f3a54b (feat), c17048e (test) |
| What the app uses: fetch, the wait, 15 seconds, the API config | src/api/defaultDeps.ts | 2f3a54b (feat), c17048e (test) |
| signIn and signOut | src/auth/authClient.ts | 2f3a54b (feat), c17048e (test) |
| Tests, driven by the contract examples, and their helper | src/api/*.test.ts, src/api/testSupport.ts, src/auth/authClient.test.ts | c17048e (test) |

- Retry rule, decided with the owner: a failed call is tried again twice, so 3 attempts at most, waiting 0.5 and 1 second. Failed means no answer (network failure, a timeout of 15 seconds) or a server error (5xx). Any 4xx is reported at once and the call is made exactly once; 401 and 403 are named in the tests. To change the count, change MAX_RETRIES and the test that names it.
- The longest a call can take is about 47 seconds: three attempts of 15 seconds and 1.5 seconds of waiting. onRetry lets a screen say "trying again (2 of 3)". The mock scenario slow (20 seconds) therefore takes about 47 seconds to give up.
- The one replay of a write after the user signed in again is not a retry. It is a new call that requireSignIn() starts in 1.6, once, and a 403 is never replayed. The client only reports the 401 or 403 (isSignInRequired, isForbidden).
- A wrong password is answered 401 and called once, so it counts once towards a lockout. A timeout that reaches the server but loses the answer is retried and can count twice; the backend decides what to do about that.
- A write that is retried can reach the server twice. A write endpoint must be idempotent (for example an idempotency key chosen by the app) before the app sends it with this client. Phase 5 decides this together with the sync contract.
- Failures are typed: the contract codes, plus API_NOT_CONFIGURED, NETWORK_ERROR, TIMEOUT and UNEXPECTED_RESPONSE, which the server never sends. A result holds a code and a status only: no password, no token and no text from the server.
- Not included: cancelling a call that is under way (for example when the sign-in screen closes), and a retry-after header. Add them when a screen needs them.
- Not verified: a real fetch on the web or on the Android emulator against the mock. The tests use a fake fetch built from the contract examples. Start npm run mock:api and try signing in as operator, locked and directory once 1.8 has a screen.
- Automated checks: npm run validate passes.

#### 1.4a — Three attempts in all — done

- "3 retries" was meant as the call being tried again twice after the first attempt. 1.4 had built three retries, so four attempts. The policy is now MAX_RETRIES = 2 with waits of 0.5 and 1 second, so a failed call is made 3 times at most. Commits: 05b3c18 (fix), 23d5417 (test).
- Unchanged: no answer (network failure, timeout) and server errors (5xx) are tried again; any 4xx, including 401 and 403, is called once.
- The longest a call can take is now about 47 seconds: three attempts of 15 seconds and 1.5 seconds of waiting.
- Automated checks: npm run validate passes.

#### 1.5 — Session store — done

| Unit | Location | Commits |
| --- | --- | --- |
| Store logic over a three-call adapter: load, save, clear; expiry, corrupt values, call order | src/auth/sessionStore.ts | bb0e8fd (feat), 3d3b1ca (test) |
| Adapter for a device (expo-secure-store) | src/auth/secureStoreAdapter.ts | bb0e8fd (feat), 3d3b1ca (test) |
| Adapter for the web (localStorage), development only | src/auth/webStorageAdapter.ts | bb0e8fd (feat), 3d3b1ca (test) |
| The store the app uses: secure storage on a device, localStorage on the web | src/auth/defaultSessionStore.ts | bb0e8fd (feat), 3d3b1ca (test) |
| New dependency: expo-secure-store 57.0.4, installed with expo install | package.json, package-lock.json | bb0e8fd (feat) |

- The session survives an app restart on a device and a reload on the web: the operator signs in once a day, not on every start. A stored session is read back through the sign-in parser, so it is as strict as a fresh answer. Only the known fields are written.
- Where it is kept: a device uses expo-secure-store (the platform's encrypted storage); localStorage does not exist in React Native. The web, which is for development only, uses localStorage, as decided with the owner. A token in localStorage can be read by any script on the page; that is accepted because the web build is not released. A test keeps a device from ever touching the browser storage.
- A session that is expired, or expires within a minute (EXPIRY_MARGIN_MS), is treated as absent and removed, so a token is not sent just to be refused. The clock is passed in, so a test can let a session expire while the app is open.
- Nothing throws. A corrupt or foreign value (including the legacy sign-in answer) is removed and load returns null. A storage that fails, is full, is blocked by the browser or is missing gives null (load) or false (save, clear); the app then asks the operator to sign in again. Neither a result nor a failure repeats the token.
- Calls run one after the other. A sign-out right after a sign-in always ends with no session, and the reverse. A test proves both with a slow write.
- The sign-in flow that 1.6 and 1.8 build on this: on a 401 the sign-in opens as a modal over the current screen; after a successful sign-in it closes and the user is back on the same screen with its state, and the write is replayed once as a new call. Closing the modal cancels the write. A 403 is shown and not replayed. The rows of the plan say so.
- SecureStore is a native module. An Android build made before 1.5 does not have it: run the Phase 0.5 steps again (expo prebuild, then assembleDebug) from the short path before trying the app on the emulator. Expo Go already includes it.
- Not verified: a real device or emulator, the encryption of the value, and that the session survives a restart there; a real browser keeping it over a reload. The tests use fake storages. The store is not used by the app yet (auth state and requireSignIn are 1.6).
- Automated checks: expo-doctor and npm run validate pass.

#### 1.6 — Auth state and the write flow — done

| Unit | Location | Commits |
| --- | --- | --- |
| State (unknown, signedOut, signedIn), sign-in, sign-out, restore, and runWrite; plain TypeScript | src/auth/authController.ts | 89127df (feat), 998c9af (test) |
| Thin React side: provider over useSyncExternalStore, context, useAuth | src/auth/AuthProvider.tsx, authContext.ts, useAuth.ts | 89127df (feat), 998c9af (test) |
| Tests, run against the real client with a fake fetch routed by URL and the contract examples | src/auth/authController.test.ts, AuthProvider.test.tsx, authTestSupport.ts | 998c9af (test) |

- The write flow, as decided with the owner. runWrite(call) makes the call with the stored token. On a 401, or when nobody is signed in, the sign-in modal opens over the current screen. After a successful sign-in the modal is closed first, so the user is back on the screen they were on with its state, and only then is the call made again, once, as a new call. If the user closes the modal the write is cancelled and nothing is sent. A 403 is reported and never replayed. The result is done (with the answer, a failure included) or cancelled.
- No second ask: a token that was issued a moment ago and is refused is reported, not asked for again; a second 401 after the replay is reported and the session is dropped. Several writes that need a sign-in at once share one modal and are each replayed once. A session that expired while the app was open is not sent; the modal opens first. A session is dropped only if it is the one the server refused, so a sign-in that happened meanwhile is kept and used for the replay without a modal.
- The modal is a presenter that is passed in (open, close). The controller closes only a modal that it opened and waits for close() to settle before the replay. If the modal cannot be opened the write is cancelled; if it cannot be closed the write still goes on, because the user is signed in. The sign-in screen must call cancelSignIn() when it is dismissed without a sign-in.
- A second signIn while one is under way gets the same answer, so a double tap counts once towards a lockout. A sign-in that is saved but cannot be stored leaves the user signed in until the app closes. signOut ends the session here first and tells the server afterwards; a failure there changes nothing.
- The stored session is restored in the background when the provider mounts. The app never waits for it, so a slow or failing store cannot delay the first screen; a write that needs it waits for it, and a sign-in or sign-out that happens first wins over a late restore. The state is unknown until then.
- Not wired yet. Nothing uses the state until 1.8, and src/app/_layout.tsx is unchanged. 1.8 must: move the root layout from Slot to Stack so that the sign-in route can be presented as a modal; put AuthProvider inside AppBootstrap with the real sessionStore, defaultApiDeps and a presenter (open pushes the route, close goes back and settles when the screen below is showing); and call cancelSignIn() when the modal is dismissed.
- Not included (YAGNI): a timer that signs out when the session expires while nobody writes (the state is corrected at the next write), cancelling a write that is waiting for the modal when its screen unmounts, and token refresh.
- Not verified: a router, a device or an emulator; the tests use a fake presenter and a fake fetch.
- Automated checks: npm run validate passes.

#### 1.7 — Languages — done

| Unit | Location | Commits |
| --- | --- | --- |
| The languages, the default (Indonesian), each language named in itself, the switch order | src/i18n/languages.ts | 7c6feb2 (feat), 7fddd67 (test) |
| The type of a dictionary, and the Indonesian and English dictionaries | src/i18n/messages.ts, src/i18n/locales/id.ts, src/i18n/locales/en.ts, src/i18n/dictionaries.ts | 7c6feb2 (feat), 7fddd67 (test) |
| Placeholders in a text | src/i18n/format.ts | 7c6feb2 (feat), 7fddd67 (test) |
| Provider and hook: the current language, setLanguage, toggleLanguage | src/i18n/I18nProvider.tsx, i18nContext.ts, useI18n.ts | 7c6feb2 (feat), 7fddd67 (test) |
| How to add a text or a language | src/i18n/README.md | 7c6feb2 (feat) |
| Tests | src/i18n/*.test.ts, src/i18n/I18nProvider.test.tsx | 7fddd67 (test) |

- The app starts in Indonesian, whatever the language of the device, as decided with the owner. English is the other language. There is no i18n library: a typed dictionary and a small provider, in line with "no UI library".
- Complete by construction: errors is a Record over every code the client can report (the contract codes and the four that the device raises), so a code without a text is a TypeScript error, and a test checks it again at run time. A new error code in the API contract fails the tests until both languages have a text for it. Other tests fail on a text that is missing in one language, empty, padded with spaces, with other placeholders, or the same in both languages (a text that was not translated).
- The texts are those that the sign-in screen (1.8) and the write flow need, and nothing else: the sign-in screen, the language label and the error texts. The server's own text (title, detail) is never shown. Screens that exist today (the baseline screen shows English-only text) are not translated; the screens of Phase 2 onwards use the dictionary from the start.
- The language is kept in memory and is not remembered after the app closes. The theme choice is in the same position. Both wait for the storage decision of Phase 5.
- The provider is not in the root layout yet, and there is no visible switch control. 1.8 does both: Slot becomes Stack for the sign-in modal, AppBootstrap wraps I18nProvider and AuthProvider, and the control is built from the 1.8 primitives (Button) and the theme tokens. A language switch also belongs in Settings (Phase 2).
- Not verified: the Indonesian wording has not been reviewed by a native speaker; the texts are in plain, formal Indonesian (Anda, Masuk, Kata sandi) and should be read once before a release. Not verified on a device or an emulator either.
- Automated checks: npm run validate passes.

#### 1.8 — Sign-in screen — done

| Unit | Location | Commits |
| --- | --- | --- |
| Button (primary and secondary, disabled, loading) | src/components/Button/Button.tsx | 16c9f3b (feat), ed5aaf2 (test) |
| TextField (label, error, keyboard hints) and PasswordField (hidden, with a show toggle under it) | src/components/TextField/TextField.tsx, src/components/PasswordField/PasswordField.tsx | 16c9f3b (feat), ed5aaf2 (test) |
| LanguageSwitch: both languages, each named in itself | src/components/LanguageSwitch/LanguageSwitch.tsx | 16c9f3b (feat), ed5aaf2 (test) |
| The sign-in screen, with the language switch on it | src/screens/SignInScreen/SignInScreen.tsx | 16c9f3b (feat), ed5aaf2 (test) |
| Tests, and their helper | src/components/*/*.test.tsx, src/components/componentTestSupport.tsx, src/screens/SignInScreen/SignInScreen.test.tsx | ed5aaf2 (test) |

- Split off from the first plan of 1.8: the wiring into the app is 1.9. It depends on expo-router and the native stack, which Jest cannot show, so it gets its own unit and this one stays fully testable. Nothing in the app shows the screen yet, and src/app/_layout.tsx is unchanged.
- Every colour, size, font and opacity comes from the theme; the tests check both colour schemes by flipping the theme. The one exception is the border width, which is StyleSheet.hairlineWidth because the theme has no border width token; add one to tokens.ts if a thicker focus ring is wanted. Every text comes from the dictionary of 1.7 or from a prop; the components themselves hold no text.
- The language switch is on the sign-in screen, as decided with the owner, and switching changes the title, the labels, the buttons and a message that is already showing, and keeps what was typed.
- The screen: the sign-in button is off until both fields have something (the user name is trimmed); the Return key on the password field submits; the user name field moves to the password field. A failure shows the dictionary text for its code and never the server's own text; a password-setup answer is a notice (an information box), not an error; the message clears when a field is edited. While a failed call is tried again it says "Mencoba lagi (2 dari 3)"; the button shows that it is busy and the fields cannot be edited. After a successful sign-in the password is cleared from the screen. Every contract error example is run through the screen in both languages.
- How it ends. The screen does not close itself after a sign-in: the presenter of the auth controller does (1.6). Close calls cancelSignIn(), so a waiting write is cancelled and nothing is sent, and then onClose. Tests with a real controller prove both paths. onClose must be safe to call when the screen is already gone.
- 1.9 must do: (1) move the root layout from Slot to Stack and add a sign-in route that is presented as a modal; the route file stays thin and renders SignInScreen with onClose; (2) put I18nProvider and AuthProvider inside AppBootstrap, with the real sessionStore, defaultApiDeps and a presenter whose open pushes the route and whose close goes back only if the sign-in route is still on screen, and settles when the screen below shows; (3) a dismissal that does not go through the Close button (swipe down, the Android back button) must call cancelSignIn(). If that is done from an unmount cleanup, first change runSignIn in src/auth/authController.ts to take the waiting request before it closes the modal; otherwise the screen unmounting during the close cancels a write whose user has just signed in; (4) the safe areas: on Android the app draws edge to edge, so the route needs a header or the insets; (5) typedRoutes is on, so the route types must be regenerated by starting Expo once before router.push compiles.
- Not verified: a device, an emulator or the web. The Indonesian wording has not been read by a native speaker. The screen has not been looked at on a small phone with the keyboard open.
- Automated checks: npm run validate passes.

#### 1.9a — Wiring — done
| Unit | Location | Commits |
| --- | --- | --- |
| The Stack navigator with a native header and the sign-in route as a modal; header and background colours from the theme | src/app/_layout.tsx, src/components/AppStack/AppStack.tsx, src/navigation/stackOptions.ts | 5249183 (feat), 85f6886 (test) |
| I18nProvider and AuthProvider with the real session store and API client | src/components/AppProviders/AppProviders.tsx | 5249183 (feat), 85f6886 (test) |
| The presenter: open pushes the sign-in route, close goes back only if it is still showing, and settles when it has left | src/navigation/signInPresenter.ts, src/navigation/useSignInPresenter.ts, src/navigation/signInRoute.ts | 5249183 (feat), 85f6886 (test) |
| The sign-in route (thin) and what Close does | src/app/sign-in.tsx, src/navigation/leaveSignIn.ts | 5249183 (feat), 85f6886 (test) |
| The empty home page: who is signed in, and two development-only buttons | src/app/index.tsx, src/screens/HomeScreen/HomeScreen.tsx, src/i18n (four texts) | 5249183 (feat), 85f6886 (test) |
- What the owner asked for: sign-in on demand, not a login gate. The home page is empty for now. Its development-only button starts a write that sends nothing; with nobody signed in that opens the sign-in modal over the home page, and after a successful sign-in the modal closes, the owner is back on the home page, and the page shows the name of the signed-in user (the user name when the display name is empty). A second development-only button signs out, so the sign-in can be tried again without clearing the stored session. Both go when the real screens come.
- The providers are in a new AppProviders, wrapped by the layout inside AppBootstrap. AppBootstrap was not edited: it has finished tests that mock the fonts and the splash, and the presenter needs expo-router.
- close() waits until the path that the router reports is no longer the sign-in route, and gives up after 1.5 seconds (SETTLE_TIMEOUT_MS), so a write is never held for ever. Closing twice is the same as closing once, and closing when the sign-in route is not on screen does nothing.
- The route path is a plain string and is cast to Href when it is pushed, so the code compiles before and after Expo has generated the type of the new route (typedRoutes). A test keeps the path equal to the name of the route file.
- The native header keeps the content clear of the status bar that Android draws under the app, so no screen needs its own insets. BaselineScreen is not used any more and is left where it is.
- Not included, 1.9b: a dismissal by swipe or by the Android back button does not call cancelSignIn() yet, so a write that waits for the sign-in stays waiting. 1.9b also changes runSignIn in src/auth/authController.ts to take the waiting request before it closes the modal, which that needs.
- Not verified: the native stack, the modal, the header, the back button, the settling of close() and the sign-in on the web, on the emulator or on a device. The tests use a fake router. Do the manual checks in HANDOFF.md section 10 once the plan has run. The Android back button and the swipe are 1.9b.
- Automated checks: npm run validate passes.

#### 1.9c — Fields with a floating label — done
| Unit | Location | Commits |
| --- | --- | --- |
| Field values in the theme: fieldFill and fieldBorder in both palettes; floatingFieldHeight, borderWidth and iconStroke | src/theme/tokens.ts | 75771e8 (feat), a6fdc5a (test) |
| TextField: the label is the placeholder, and moves to the top of the box when the field is focused or has a value; the legacy pale fill, border and 8 point corner; an optional end adornment | src/components/TextField/TextField.tsx | 75771e8 (feat), a6fdc5a (test) |
| PasswordField: the show/hide toggle is an eye inside the field, crossed while the password is hidden, with a 44 point touch area | src/components/PasswordField/PasswordField.tsx | 75771e8 (feat), a6fdc5a (test) |
| EyeIcon, drawn from Views in the theme colours | src/components/EyeIcon/EyeIcon.tsx | 75771e8 (feat), a6fdc5a (test) |
| Tests | src/components/TextField/TextField.test.tsx, src/components/PasswordField/PasswordField.test.tsx, src/components/EyeIcon/EyeIcon.test.tsx | a6fdc5a (test) |
- What the owner asked for: the sign-in page takes the look of the new resource page, adapted to a phone, with a floating label that moves up when the user types. This unit is the two fields only. The card, the brand block, the background picture and the illustration are 1.9d.
- TextField and PasswordField have the same props as before, plus the end adornment, so SignInScreen and its tests were not edited. The two old test files were replaced, because the label moved into the box and the toggle moved into the field. The sign-in screen tests find the fields by their accessibility labels, as before.
- The label is inside the box, at the top when floated. It is not on the border as in MUI: a label on the border needs a notch, which React Native cannot cut without a background patch that shows against the pale fill.
- The border is 1 point in every state. Focus and error change its colour only, so nothing moves when the focus changes. The other components still use StyleSheet.hairlineWidth; moving them to layout.borderWidth is open (the backlog item for a border-width token).
- The text of the toggle ("Tampilkan kata sandi", "Show password") is not drawn any more. It is the accessibility label of the eye button.
- Shortcuts: there is no animation (the label jumps), and the eye is drawn from Views, not taken from an icon package. Both are written in the code. An icon package was not added because the project adds no package for a few lines and an icon font can be blank for a moment after the first render.
- Not verified: how it looks and feels on the web, on the emulator or on a device (the size of the label, the spacing of the text under it, the eye icon, the dark theme), a keyboard that covers the fields, and a screen reader. The tests check the values, not the picture.
- Automated checks: npm run validate passes.

#### 1.9d — Field polish — done
| Unit | Location | Commits |
| --- | --- | --- |
| The move of the label: its two places from the theme, the 150 ms move, and a hook that starts it when the label floats or comes down and stops it before the next one and when the field goes away | src/components/TextField/floatingLabel.ts | 7a11abd (feat), a5fa0f4 (test) |
| The browser focus rectangle, taken away on the web only | src/components/TextField/webFocus.ts | 7a11abd (feat), a5fa0f4 (test) |
| TextField: the label is drawn at the size of the text and is moved and scaled by the animation; the input gets the web reset | src/components/TextField/TextField.tsx | 7a11abd (feat), a5fa0f4 (test) |
| Tests, and a helper that freezes Animated.timing in the tests that touch a field | src/components/TextField/floatingLabel.test.tsx, webFocus.test.ts, TextField.test.tsx, src/components/animationTestSupport.ts, src/screens/SignInScreen/SignInScreen.test.tsx | a5fa0f4 (test) |
- What the owner asked for, after looking at 1.9c on the web: the label should move up, not jump, and the focused field should not show a white rectangle inside the box.
- The rectangle was the browser's own focus outline on the input. The border of the box already turns to the primary colour on focus, so the outline was taken away on the web only.
- The move is a transform (translateY and scale from the top-left corner), not an animation of top and fontSize. On a phone it runs on the native thread. The label is therefore always drawn at the size of the text. This changed what the 1.9c tests of the label looked at.
- The tests prove that a move starts with the right target when the label floats or comes down, that none starts when nothing changes or when the field is shown with a value, and that a running move is stopped. They do not watch the animation run.
- Open: no "reduce motion" setting is read (a shortcut written in the code). The colour of the label changes at once, not with the move.
- Not verified: how the move looks and feels on the web, on the emulator or on a device, the browser focus rectangle (checked in the browser only), and the dark theme.
- Automated checks: npm run validate passes.

#### 1.9e — The language and theme menu — done
| Unit | Location | Commits |
| --- | --- | --- |
| SegmentedControl: a label above, one rounded track in the look of the fields, equal segments of 44 points, the chosen one filled with the primary colour, a radio group for a screen reader | src/components/SegmentedControl/SegmentedControl.tsx | 2e5f3e8 (feat), 86d9e23 (test) |
| LanguageSwitch rewritten on the segmented control; same name, texts and test ids | src/components/LanguageSwitch/LanguageSwitch.tsx | 2e5f3e8 (feat), 86d9e23 (test) |
| ThemeSwitch: system, light, dark; it sets the preference of the ThemeProvider | src/components/ThemeSwitch/ThemeSwitch.tsx | 2e5f3e8 (feat), 86d9e23 (test) |
| DisplayMenu: a small pill at the top right that says the language and the theme, and opens a card with the two switches; closed by a press outside or on the pill; the card fades and slides in; drawn over the screen, not in a Modal | src/components/DisplayMenu/DisplayMenu.tsx | 2e5f3e8 (feat), 86d9e23 (test) |
| The display and theme texts in both languages | src/i18n/messages.ts, src/i18n/locales/en.ts, src/i18n/locales/id.ts | 2e5f3e8 (feat) |
| The sign-in screen: the language switch left the top, the menu floats over the content, and the content starts below it | src/screens/SignInScreen/SignInScreen.tsx | 2e5f3e8 (feat), 86d9e23 (test) |
| Tests | the test file of each unit, and src/screens/SignInScreen/SignInScreen.test.tsx | 86d9e23 (test) |
- What the owner asked for: the two switches took the whole width and looked dull, so they went behind a small button, as a phone usually does.
- Three theme choices, not a toggle: system follows the phone, which is where the provider starts. The choices are words, not icons.
- The first run of this phase failed at the full check on one timing-sensitive sign-in test (a wait of 5 seconds ran out while 41 suites ran on every worker; the same test had passed minutes before). This run checks with two workers, as the runner's own scoped check does, and the sign-in test has waits of 10 seconds and tests of 30 seconds. The cause is likely, not proven.
- The language and the theme are kept in memory only. Both wait for the storage decision of Phase 5.
- Shortcuts, written in the code: the chosen segment does not slide, and the card has no exit animation.
- Open for 1.9b: the Android back button should close the menu before it leaves the sign-in.
- Open for 1.9f: the button and the card must read over the blue background picture.
- Not verified: how the button and the card look on the web, on the emulator or on a device (the width of the two segments in Indonesian on a narrow phone, the shadow, the move, the dark theme), where the card sits with the keyboard open, and a screen reader.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 1.9e2 — Header controls — done
| Unit | Location | Commits |
| --- | --- | --- |
| HeaderBackButton: a 44 point button with a left chevron drawn from Views, named by its label | src/components/HeaderBackButton/HeaderBackButton.tsx | ad1c9d2 (feat), 903ef08 (test) |
| LanguageToggle: a small pill with ID and EN, both shown, the chosen one filled, each named in itself for a screen reader | src/components/LanguageToggle/LanguageToggle.tsx | ad1c9d2 (feat), 903ef08 (test) |
| SignInBackButton (cancels the waiting write, then leaves) and createSignInScreenOptions (modal, title, back arrow left, language toggle right) | src/navigation/signInHeader.tsx | ad1c9d2 (feat), 903ef08 (test) |
| The stack uses those options; the sign-in route only renders the screen | src/components/AppStack/AppStack.tsx, src/app/sign-in.tsx | ad1c9d2 (feat) |
| SignInScreen has no Close button, no onClose and no menu; its test file was replaced as a whole | src/screens/SignInScreen/SignInScreen.tsx, SignInScreen.test.tsx | ad1c9d2 (feat), 903ef08 (test) |
| signIn.close became signIn.back (Back, Kembali); the display text of 1.9e went | src/i18n/messages.ts, src/i18n/locales/en.ts, src/i18n/locales/id.ts | ad1c9d2 (feat) |
| DisplayMenu and its test removed | src/components/DisplayMenu | ad1c9d2 (feat), 903ef08 (test) |
- What the owner decided: the language is the one setting that must be reachable before signing in, so it is a small toggle in the sign-in header; the theme goes to Settings; the Close button is replaced by a back arrow in the header.
- The theme follows the phone until Settings (Phase 2) exists. SegmentedControl, LanguageSwitch and ThemeSwitch are kept, with their tests, for Settings. Nothing in the app uses ThemeSwitch until then.
- The back arrow cancels the write that waits for the sign-in and sends nothing, as Close did. The Android back button and the swipe down on iOS do not come through it yet: that is Phase 1.9b.
- The test of the sign-in screen no longer has a Close test or a test that the screen does not close itself: both moved, or went, with the Close button and the onClose prop. The Close tests are now the tests of the back button in src/navigation/signInHeader.test.tsx.
- The toggle pill is 36 points high with a 4 point hit slop, like a platform segmented control. A touch target checker on Android may still flag it.
- Open for 1.9f: the header goes transparent over the blue background, and the back arrow and the toggle must read on it.
- Not verified: how the header looks on the web, on the emulator or on a device (the chevron, the width of the toggle next to the title, the dark theme), whether the title fits between the arrow and the toggle on a narrow phone, and a screen reader.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 1.9f — The sign-in look — done
| Unit | Location | Commits |
| --- | --- | --- |
| The navy background and the illustration as svg strings, cut for a phone, from the legacy assets; the background has a flat top so that it meets the navy header without a seam | src/art/loginBackground.ts, src/art/loginIllustration.ts | a28a852 (feat), 1fea3d0 (test) |
| LoginBackground (fills the screen, behind the rest) and LoginIllustration (60 percent of the card), both drawn with react-native-svg, hidden from a screen reader and without touches | src/components/LoginArt | a28a852 (feat), 1fea3d0 (test) |
| useKeyboardVisible: true while the keyboard is open, from the events of the platform | src/components/useKeyboardVisible/useKeyboardVisible.ts | a28a852 (feat), 1fea3d0 (test) |
| The brand colours brand and onBrand (navy and white), the same in both palettes | src/theme/tokens.ts | a28a852 (feat), 1fea3d0 (test) |
| The back arrow takes a colour; the language toggle is white on the navy header | src/components/HeaderBackButton/HeaderBackButton.tsx, src/components/LanguageToggle/LanguageToggle.tsx | a28a852 (feat), 1fea3d0 (test) |
| The sign-in header is navy with white controls, no title and no line; createSignInScreenOptions takes the theme | src/navigation/signInHeader.tsx, src/components/AppStack/AppStack.tsx | a28a852 (feat), 1fea3d0 (test) |
| SignInScreen: the background, a card in the surface colour with the brand name, the illustration, the title, the reason, the fields and the button, a light status bar, the illustration hidden while the keyboard is open | src/screens/SignInScreen/SignInScreen.tsx | a28a852 (feat), 1fea3d0 (test) |
| Tests | the test file of each unit, and src/screens/SignInScreen/SignInScreen.test.tsx | 1fea3d0 (test) |
- What the owner asked for: the sign-in takes the look of the new resource page, adapted to a phone: the navy wave background, a card, the brand name HANA Contigency, the illustration, and the illustration hidden while the keyboard is open. The controls in the header must be readable on the blue.
- The header is a solid navy, not transparent over the picture. A transparent native header needs the height of the header, and a wrong height puts the card under it. The picture has a flat top, so the two meet without a seam. The header and the picture are navy in both colour schemes; the card follows the theme.
- The name of the app in the card is the APP_TITLE constant, not a dictionary text. The texts are the same as before, with the title and the reason centred. The header has no title any more on this screen; the title is still set for the system.
- The illustration is hidden only while the keyboard is open, not on a short screen. The card scrolls when it is taller than the screen.
- The tests draw the pictures with react-native-svg in Jest and check the props and the structure. They cannot say how the picture, the card, the header and the light status bar look.
- Not verified: how it looks and sits on the web, on the emulator or on a device (the header against the picture, the card in the dark theme, the shadow, the size of the illustration on a small phone, the move when the keyboard opens, the status bar on iOS inside a modal), and a screen reader.
- Open: the Android back button and the swipe down on iOS still leave without cancelling the waiting write (1.9b). The 19 audit findings that npm reported when react-native-svg was installed are the baseline of Phase 0.6, not new work of this phase.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 1.9f2 — Header end gap — done
| Unit | Location | Commits |
| --- | --- | --- |
| SignInHeaderRight: the language toggle in a box with a right margin of the screen padding; the header options use it | src/navigation/signInHeader.tsx | 5d02ce6 (feat), 221c33c (test) |
| Tests: the options expect the box, and the gap is the screen padding, on the box and not on the toggle | src/navigation/signInHeader.test.tsx | 221c33c (test) |
- What the owner asked for, after looking at 1.9f: the language toggle was too close to the right edge.
- The gap is the padding of the screen (16 points), so that the toggle lines up with the card below it. It is on the box around the toggle, so LanguageToggle stays a plain control.
- The native header may add space of its own on a platform, and the gap is added to it. Not verified on iOS. If it is too wide there, make this one value smaller.
- Not verified: how the gap looks on the web, on the emulator or on a device.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 1.9b — Dismissal — done
| Unit | Location | Commits |
| --- | --- | --- |
| useCancelSignInOnDismiss: listens to beforeRemove on the screen it is used in and calls cancelSignIn(); the sign-in route uses it | src/navigation/useCancelSignInOnDismiss.ts, src/app/sign-in.tsx | 5a30dd5 (feat), b930c30 (test) |
| runSignIn takes the waiting request before it closes the modal | src/auth/authController.ts | 5a30dd5 (feat), b930c30 (test) |
| Tests: five controller tests for the dismissal, and a new file that runs the route with a fake navigation | src/auth/authController.test.ts, src/navigation/signInDismissal.test.tsx | b930c30 (test) |
- What was missing: only the back arrow told the controller that the sign-in was left. The Android back button, a swipe down and the back button of a browser left the write waiting for ever. The route now tells the controller whenever its screen is removed, whatever the way.
- A bug that the new listener would have made, found before it was written: closing the modal after a sign-in removes the screen, the screen reports its removal, and that report cancelled the write of a user who had just signed in. Reproduced with the real controller (the answer was cancelled, and nothing was sent). The controller now takes the waiting request before it closes the modal, so the report finds nothing to cancel.
- The back arrow still calls cancelSignIn() itself. That is a second call for the same write, and it does nothing when nothing waits. The tests of the arrow render without a navigator and need it.
- Believed, not checked: beforeRemove comes when the removal happens, not while a finger is on the screen, so a swipe that is let go halfway does not cancel the write.
- Not verified: the by-hand check that the plan row asks for, on the web and on the emulator: (1) start a write with nobody signed in, press the Android back button, and the write must be cancelled with nothing sent; (2) the same with a swipe down on iOS, if an iOS build exists; (3) start a write, sign in, and the write must go ahead once, with the modal closed; (4) the back button of the browser on the web. The tests use a fake navigation, so they cannot say what the real one reports.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

### Phase 2 — App shell and bottom tabs

Status: not started.

#### 2.0 — The app shell — done
| Unit | Location | Commits |
| --- | --- | --- |
| The tabs group: a layout, the first tab (the old home page, moved), Scan and Settings; the old index route removed | src/app/(tabs), src/app/index.tsx | 11d887a (feat), bdde53f (test) |
| AppTabBar: our own tab bar, three tabs with an icon and a name, the Scan tab in the middle as a round button raised out of the bar, the bottom safe area | src/components/AppTabBar/AppTabBar.tsx | 11d887a (feat), bdde53f (test) |
| AppTabs: the tab navigator, with the header of each tab and the back button going to the first tab; AppStack holds the tabs without a header, and the sign-in | src/components/AppTabs/AppTabs.tsx, src/components/AppStack/AppStack.tsx | 11d887a (feat), bdde53f (test) |
| The tab list, what a press does, the header of the tabs | src/navigation/tabs.ts, tabPress.ts, tabsOptions.ts | 11d887a (feat), bdde53f (test) |
| The three icons as paths, and TabIcon (react-native-svg) | src/art/tabIcons.ts, src/components/TabIcon/TabIcon.tsx | 11d887a (feat), bdde53f (test) |
| ScanScreen (a placeholder) and SettingsScreen (the language and the theme switches in a card) | src/screens/ScanScreen, src/screens/SettingsScreen | 11d887a (feat), bdde53f (test) |
| Layout values of the bar and the large icon; the tabs and scan texts in both languages | src/theme/tokens.ts, src/i18n | 11d887a (feat) |
| Tests | the test file of each unit | bdde53f (test) |
- What Phase 2 asked for, all in this unit: bottom tabs with Scan in the middle and a larger icon, placeholder screens, the theme switch in Settings, the Android back button, safe areas. The Settings screen also has the language switch, which the language switch comment had promised it.
- Our own tab bar, not the default bar with a custom button. The raised button has to be inside the bounds of the bar for Android to give it touches, and a bar of our own makes that certain: the button is a sibling of the row of tabs, drawn over it, inside the bar. The strip above the row is the colour of the screen, so it looks like part of the page. The bar does not use the descriptors of the navigator: the text and the icon of a tab come from navigation/tabs.ts and the dictionary.
- The bottom inset comes from useSafeAreaInsets. The documentation of the tab navigator lists only state, descriptors and navigation for a custom bar, so the inset is not assumed to be passed in.
- The first tab said Data in Indonesian and Records in English, because the dictionary test rejects a text that is the same in both languages. Changed in 2.0a: it says Data in both, and the dictionary test has an allow list for it.
- The Android back button goes to the first tab, and from there leaves the app (backBehavior firstRoute, the default, set on purpose and tested). The sign-in modal is unchanged: the back button closes it, and 1.9b cancels the waiting write.
- The home page is the first tab as it was, with its two development buttons. The cards of Phase 4 replace it. The Settings screen has no account or sign-out row: not asked for.
- The tests use a fake navigator and a fake safe area. They prove what the bar and the navigators are given and what a press does, not how the bar looks.
- Open, by hand, on the web and on the emulator: (1) the raised button: its look, its ring, its shadow, and that a press on it opens the Scan tab on Android, also on the part that rises above the bar; (2) the bar above the gesture bar of a phone with gesture navigation, and above three-button navigation; (3) the header of each tab, and the status bar; (4) the back button on Scan and on Settings goes to the first tab, and on the first tab leaves the app; (5) the sign-in from the first tab, and back to the tab it was opened from; (6) both colour schemes and both languages, with the names of the tabs on a narrow phone; (7) restart with npx expo start --clear so that Expo regenerates the route types after the move.
- Not verified: iOS (the bar and the inset). tsc is the first check that the props of the tab bar fit what the navigator passes: if it says they do not, the fix is in the shape of TabBarProps.
- The first run of this plan stopped at the type check on one line of an earlier unit: leaveSignIn.ts (1.9a) passed the plain path '/' to router.replace, which compiled only while the route types that Expo generates listed '/'. Those types are an untracked file that the development server writes, and they were out of step with src/app (no '/', and a test file listed as a route). Why is not proven; a development server running while the plan moved the home page is the likely cause. The path is now cast to Href, as the presenter does, so the code compiles whatever the generated types list. Stop npx expo start while a plan runs, and start it again afterwards with --clear.
- The second and third runs of this plan stopped at lint, on four errors in two of the tests that it writes (AppStack.test.tsx and AppTabs.test.tsx): an import() type annotation (typeof import('react')) and an unnamed component (Stack.Screen = () => null) in the fake navigator. The fake now reads the children of the navigator with a plain concat, which needs no React, and the fake screen is a named function. What the two tests check did not change. ESLint was not run where the plan was written, so the runner's own check found these.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 2.0a — Data in both languages — done
| Unit | Location | Commits |
| --- | --- | --- |
| The first tab says Data in English, as in Indonesian | src/i18n/locales/en.ts | e4abd1a (feat) |
| The allow list of texts that are the same in both languages on purpose (tabs.data), and a test that keeps it honest: every entry exists and is really the same text in both languages | src/i18n/dictionaries.test.ts | 95f434a (test) |
| The test that every tab differs between the languages is replaced by a test that the first tab says Data in both | src/navigation/tabs.test.ts | 95f434a (test) |
- What the owner asked for: Data in both languages for the first tab. In 2.0 it was Records in English only because the dictionary test rejects a text that is the same in both languages.
- The rule is unchanged for every other text: it must still differ between the languages. The allow list is short, one entry is one decision of the owner, and the last test of the file fails if an entry is missing or has stopped being the same in both languages.
- Not verified: the first tab on the emulator in English. The checks by hand of 2.0 are still open.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 2.0b — The API mode — done
| Unit | Location | Commits |
| --- | --- | --- |
| The rule: mock only in development and only for the value mock; everything else, and every release build, is live. The reader of EXPO_PUBLIC_API_MODE | src/config/apiMode | c3a73ec (feat), 016fa71 (test) |
| The mock API inside the app: the scenarios (the table of the mock server), the answers built from the contract examples, a fetch that answers sign-in and sign-out and honours the abort of the client | src/api/mock | c3a73ec (feat), 016fa71 (test) |
| The dependencies for each mode; the providers use them. In live mode it is the very same defaultApiDeps object as before, so defaultDeps.ts and its tests were not touched | src/api/apiDeps.ts, src/components/AppProviders/AppProviders.tsx | c3a73ec (feat), 016fa71 (test) |
| A line in the development block of the home page that says which API is in use, and its two texts in both languages | src/screens/HomeScreen, src/i18n | c3a73ec (feat), 016fa71 (test) |
| The development default is mock | .env.development | c3a73ec (feat), 016fa71 (test) |
| How it works, how to switch, the user names, how to add a scenario, how to go live | src/api/README.md, tools/mock-api/README.md, README.md (when it exists) | c3a73ec (feat), 016fa71 (test) |
| Tests, and a helper for the tests of the mock | the test file of each unit, src/api/mock/mockTestSupport.ts | 016fa71 (test) |
- What the owner asked for: the backend is not ready, so a setting in the env says whether the app uses it. Without it the app answers from JSON by itself. Development defaults to mock. The knowledge goes into the README files for the other developer.
- Why in the app and not a server: nothing has to run on the computer, and a scanner device that cannot reach localhost works too. The mock server of 1.2 stays for real HTTP on the web and the emulator. The three ways are compared in src/api/README.md.
- Not set means live, so a build that forgot the setting does what the app did before. A release build is always live, whatever the env says, and a test keeps .env, .env.production and .env.example from setting mock.
- The mock scenarios are a second table, copied from tools/mock-api/scenarios.mjs because that file uses Node modules. A test keeps the user names and the contract examples equal in both, and another answers every scenario, so a changed contract fails in the tests and not in the app. Nothing is checked when the module loads, so a contract that lost an example cannot stop an app that does not use the mock.
- The mock honours the abort of the client, so the slow scenario makes the client time out after 15 seconds and retry, as against a server that is too slow. A test checks that no timer is left behind.
- The mock code is still inside a release bundle. It is never used there. Keeping it out needs a conditional require, which the lint rules may forbid, so it was not tried.
- A consequence: the mock works only in a development build, so an APK built for release always needs a backend. A development build on the scanner still gets its JavaScript from Metro, which the device must reach (over USB: adb reverse tcp:8081 tcp:8081). Not tried on the scanner.
- Only sign-in and sign-out are mocked, because that is all the contract has. The upload of scans (Phase 5) needs its own replies.
- .env.example was not changed: the author of this plan had not seen it. The README says to use .env.local for another value on one machine. The README.md at the root is changed only when it exists: a small script added the section and was removed again, and the run said which.
- Not verified: the app on the web, on the emulator or on the scanner in mock mode (sign in as operator, as locked, as slow); that Expo reads EXPO_PUBLIC_API_MODE from .env.development after npx expo start --clear; and that a release build ignores mock.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

### Phase 3 — Scanner

Status: units 3.0, 3.1 and 3.2 are done: the scan screen takes the codes that a hardware scanner types, shows them, vibrates for each scan, and warns with a pop-up when a code was scanned before (the scan is taken all the same). expo-camera is gone. Open: the rest of Q4 (3.3), the native rebuild with a look at the manifest (3.1), and the checks on the real scanner.

#### 3.0 — The scan input — done
| Unit | Location | Commits |
| --- | --- | --- |
| cleanScan: removes the white space and control characters at the two ends of a code, and nothing inside it | src/scan/scanCode.ts | a3eb1c0 (feat), cbb952e (test) |
| The list of the last ten scans, newest first, the time of a scan, and the hook that holds them | src/scan/recentScans.ts, src/scan/useRecentScans.ts | a3eb1c0 (feat), cbb952e (test) |
| useFocusWhenScreenFocused: makes the reference of the field and focuses it each time the tab is opened | src/scan/useFocusWhenScreenFocused.ts | a3eb1c0 (feat), cbb952e (test) |
| ScanInput: the field that the scanner types into, with the soft keyboard hidden, the focus kept after Enter, and a line that says whether it is ready | src/components/ScanInput/ScanInput.tsx | a3eb1c0 (feat), cbb952e (test) |
| ScanScreen: the field, the last scan, the earlier scans; the placeholder of 2.0 is gone | src/screens/ScanScreen/ScanScreen.tsx | a3eb1c0 (feat), cbb952e (test) |
| Six texts in both languages replace the placeholder text | src/i18n | a3eb1c0 (feat) |
| How the scanner has to be set, how the app takes a scan, what is not done, how to try it | src/scan/README.md | a3eb1c0 (feat) |
| Tests | the test file of each unit | cbb952e (test) |
- What the owner decided: a dedicated hardware scanner on a recent Android, no camera. The device is not there yet. The keyboard wedge was recommended and not objected to: the scanner types the code into the focused field and presses Enter. The app needs no native code and no permission, and it can be tried with the keyboard of a computer on the web and on the emulator.
- Why the wedge and not an Android intent: an intent needs a native receiver and a development build, and its action names depend on the vendor. If the device handles the wedge badly, intent can replace the field behind cleanScan and the list, which do not change.
- The soft keyboard is hidden on the scan field, so a person cannot type a code by hand on the phone. The scanner is the way in; the keyboard of a computer works on the web and the emulator. If hand entry is wanted, add a switch.
- What is inside a code is never touched, only its two ends. A GS1 barcode holds a control character (the group separator) on purpose.
- The same code scanned twice is two scans. What to do about a duplicate is Q4. The ten last scans are in memory and are lost when the app closes: storing a scan is Phase 5.
- No vibration or sound yet. The scanner beeps by itself. Vibration needs android.permission.VIBRATE in the manifest, and a missing permission is an exception from the native side. app.json was not seen by this plan, so vibration and the removal of expo-camera are the next unit (3.1), which needs app.json and a native rebuild.
- The field is focused when the screen comes into focus, not after a delay. If it is not focused when the tab opens on the device, a short delay in useFocusWhenScreenFocused.ts is the fix.
- Not verified: everything on a real scanner (the device is not here). On the web and on the emulator, by hand: (1) open the Scan tab, the dot is green and the line says ready; (2) type a code and press Enter: it shows as the last scan with the time; (3) type a second code: the first moves to the earlier scans; (4) open another tab and come back: the field is focused again; (5) press next to the field after the focus is lost: the focus comes back; (6) both colour schemes and both languages. On the scanner: (7) the scanner is set to the keyboard wedge with an Enter after each code, as in src/scan/README.md; (8) scan a barcode and the code is right, without a prefix or a suffix; (9) scan fast, several codes in a row, and none is lost or joined; (10) no soft keyboard appears; (11) a scan of a long code and of a code with a space or a dash.
- Not verified in the code: that submitBehavior submit (RN 0.73 and later) and showSoftInputOnFocus behave on the scanner as on the emulator. If typecheck rejects submitBehavior, the replacement is blurOnSubmit false.
- The hook that focuses the field makes the reference itself (useRef) and returns it, and does not take one as a parameter. The first run of this plan stopped at lint (react-hooks/preserve-manual-memoization, a rule of the React Compiler): a reference that comes in as a parameter looks like an ordinary object to the compiler, so it inferred field.current as the dependency of the useCallback while the list said [field]. A value that the hook makes with useRef is a known reference, and the empty list is complete. The tests of that run had passed, 678 of them. The compiler lint itself was not run where the plan was written.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 3.1 — Scan feedback and no camera — done
| Unit | Location | Commits |
| --- | --- | --- |
| scanFeedback: one short vibration (60 ms) for a scan that is taken; a device that cannot vibrate is ignored | src/scan/scanFeedback.ts | d55c029 (feat), d1390a1 (test) |
| The scan screen gives the pulse after it adds a scan; a prop feedback, the pulse by default | src/screens/ScanScreen/ScanScreen.tsx | d55c029 (feat), d1390a1 (test) |
| The permission to vibrate in app.json, and the camera plugin with its permission text removed | app.json | d55c029 (feat), d1390a1 (test) |
| expo-camera uninstalled | package.json, package-lock.json | d55c029 (feat), d1390a1 (test) |
| The README of the scan folder: the feedback, the camera that is gone, the rebuild and the look at the manifest | src/scan/README.md | d55c029 (feat) |
| Tests: the feedback, the screen with it (its own file, because the 3.0 test file was reformatted by prettier), and app.json, package.json, the lock file and the sources | src/scan/scanFeedback.test.ts, src/screens/ScanScreen/ScanScreen.feedback.test.tsx, src/config/nativeConfig/nativeConfig.test.ts | d1390a1 (test) |
- What was left for this unit by 3.0: the vibration, and the removal of expo-camera, because both need app.json and a native rebuild.
- The permission is explicit. React Native says that Android apps should request android.permission.VIBRATE in the manifest. A call without it makes Android throw on the native side, which JavaScript cannot catch, so the app would close on the first scan. A test keeps every use of Vibration together with the permission in app.json.
- Whether the default Expo template already has VIBRATE was not checked for SDK 57. An explicit entry is harmless if it does. An old Expo issue (2020) said that listing android.permissions by hand stopped the automatic ones; the current guide says the key adds permissions. Not proven for SDK 57: after the rebuild the generated manifest has to be looked at (below).
- Removing expo-camera removes the camera and the audio recording permissions: Expo's permissions guide names expo-camera as the source of the audio recording permission. The README of the scan folder had said that a later unit removes it.
- One pulse for a scan that is taken, and nothing for anything else. An Enter with nothing before it is not a scan: the field reports nothing, so there is no pulse. The scanner beeps by itself, so no sound and no second pattern for a rejected scan. There is no switch to turn the vibration off.
- The vibration is passed in (createScanFeedback), so a test needs no device, and the default cannot throw: a failure of the vibration, or a device without a vibrator, is ignored.
- The edits of app.json are two small text edits and not a rewrite, so the rest of the file is as it was.
- The plan does not rebuild the native app. Stop npx expo start, then from the short path as in Phase 0.5: npx expo prebuild --platform android --clean --no-install, then cd android and .\gradlew.bat :app:assembleDebug --no-daemon --stacktrace (Gradle takes the folder you are in as the project: from the project root it says that the directory does not contain a Gradle build). Then look at the manifest, which prebuild makes: Select-String -Path android\app\src\main\AndroidManifest.xml -Pattern "uses-permission". A manifest that was made BEFORE this plan ran still has CAMERA and RECORD_AUDIO, and proves nothing about it: run prebuild again after the plan. It must have INTERNET and VIBRATE, and neither CAMERA nor RECORD_AUDIO. If INTERNET is missing, a release build cannot reach the backend, and the explicit permissions list is the cause.
- Not verified: the rebuild and the manifest (above); that the device vibrates when a scan is taken, on the real scanner (the device is not here; some rugged devices have no vibrator, and then nothing happens, by design); and that expo-doctor has no complaint about the removal.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 3.2 — Duplicate scan warning — done
| Unit | Location | Commits |
| --- | --- | --- |
| rememberScan: the time of the earlier scan of a code, or null when it is new; codes compared exactly; the history is changed | src/scan/scanHistory.ts | 7150a8f (feat), 53ecf01 (test) |
| useScanHistory: the history of one screen in a ref, and a remember function that does not change | src/scan/useScanHistory.ts | 7150a8f (feat), 53ecf01 (test) |
| DuplicateScanDialog: a Modal with a card (warning mark, title, the code, the time of the earlier scan, one button); closes with the button or the back button, not with a press next to it | src/components/DuplicateScanDialog/DuplicateScanDialog.tsx | 7150a8f (feat), 53ecf01 (test) |
| The scan screen asks the history, adds the scan, gives the pulse, then opens the pop-up for a repeat; closing the pop-up focuses the field again | src/screens/ScanScreen/ScanScreen.tsx | 7150a8f (feat), 53ecf01 (test) |
| Three texts in both languages | src/i18n | 7150a8f (feat) |
| The README of the scan folder: a section on duplicates, and the row in what is not done | src/scan/README.md | 7150a8f (feat) |
| Tests | the test file of each unit | 53ecf01 (test) |
- What the owner decided, as the answer to part of Q4: the same barcode can be scanned twice, and a pop-up warns about it. A repeat is not refused: it is added to the list and it vibrates like any scan, and then the pop-up says that the code was scanned before and when.
- What counts as a repeat: the same code, compared exactly, scanned earlier in this run of the app, also when it has left the list of the last ten. ab and AB are two codes, 007 and 7 are two codes. The memory is lost when the app closes. What a duplicate is across days or across users needs stored scans and the server (Phase 5). The history has no limit: a run holds the codes of one shift.
- The time in the pop-up is the time of the most recent earlier scan of that code.
- The pop-up stays open until its button or the back button of Android is pressed. A press next to it does not close it, so a stray press cannot dismiss a warning, and a scan that comes in meanwhile does not close it. If another repeat comes in while it is open, it shows that code. It has no animation, and the Modal of React Native draws it, so it covers the tab bar.
- The Modal is passed visible explicitly: the Modal of the test renderer draws its content only then.
- The history is kept in a ref made inside the hook and not taken as a parameter, for the reason that 3.0 found with the React Compiler lint (a ref that comes in as a parameter looks like an ordinary object to the compiler).
- Q4 is partly answered. Still open, and now unit 3.3: what one scan record holds, who wins when the server and the device disagree, and when it syncs.
- Not verified: that the pop-up looks right and covers the screen on the emulator and on the scanner, in both colour schemes and both languages; that closing it gives the field its focus back (no test: the field of the test renderer cannot be asked whether it was focused); and what the scanner does while the pop-up is open. The scan field has no focus then, so a code that the scanner types goes nowhere, and what the Enter key of the scanner does to the pop-up is not known. Check on the device: scan a code twice, and then scan a third code with the pop-up open.
- Not verified in the code: the Indonesian texts have not been read by a native speaker, and the old test of 3.0 that scans the same code twice (its name still says that duplicates are not decided) was not run against the pop-up here. If it fails because the pop-up hides the screen, its lookups need includeHiddenElements.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

### Phase 4 — Scanned data as cards

Status: unit 4.0 is done: the Data tab shows the scans of this run of the app as cards, in memory. Loading and error states, and opening a card (4.1), need the scans in storage (Phase 5) and the scan record (Q4).

#### 4.0 — The scans as cards — done
| Unit | Location | Commits |
| --- | --- | --- |
| scanStore: every scan of this run of the app, newest first, up to 200, with subscribe; one store for the app and createScanStore for a test | src/scan/scanStore.ts | c0f71a8 (feat), 1046405 (test) |
| useScans: the scans of a store as state of a component (useSyncExternalStore) | src/scan/useScans.ts | c0f71a8 (feat), 1046405 (test) |
| ScanCard: one scan as a card, the code and the time, read as one thing by a screen reader | src/components/ScanCard/ScanCard.tsx | c0f71a8 (feat), 1046405 (test) |
| ScanCardList: a title, a note, the cards (a FlatList, newest first) and an empty text | src/components/ScanCardList/ScanCardList.tsx | c0f71a8 (feat), 1046405 (test) |
| The scan screen puts each scan into the store (a prop store, the store of the app by default); the Data tab shows the list below its development block | src/screens/ScanScreen/ScanScreen.tsx, src/screens/HomeScreen/HomeScreen.tsx | c0f71a8 (feat), 1046405 (test) |
| Three texts in both languages | src/i18n | c0f71a8 (feat) |
| A section about the Data tab | src/scan/README.md | c0f71a8 (feat) |
| Tests | the test file of each unit | 1046405 (test) |
- What this is: the first part of Phase 4. It does not need the three open parts of Q4 (what one scan record holds, who wins when the server and the device disagree, when it syncs): those decide Phase 5, where the scans are stored. When the scans come from storage, the list gets a source that can load and fail, and the card gets more fields. The card and the list stay.
- The Data tab is the old home page with the list added below its development block. The signed-in line and the development buttons are still there. The list fills the rest of the screen and scrolls.
- The store keeps 200 scans, newest first, in memory, and is lost when the app closes. The list says so (a note under its title). The same code scanned twice is two cards. A scan keeps its number, and a number is never used twice, also after the oldest scans were forgotten.
- The scan screen keeps its own list of the last ten (3.0). The store is a second place for the scans, and Phase 5 makes it the only one.
- A card shows the code and the time (HH:mm:ss), no date: the list is one run of the app.
- No loading state, no error state and no opening of a card yet: nothing loads or fails while the scans are in memory, and what a record holds is Q4.
- Not verified: how the list and the cards look and scroll on the web, on the emulator and on a device, in both colour schemes and both languages, with a few scans and with 200; that the FlatList draws the first cards in the test renderer (it draws the first ten at the start, and the tests use fewer); and that the list scrolls under the signed-in line and the development buttons on a small phone. The old tests of the home page were not edited and were not run against the list here.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 4.0a — Development tools card and a Button that wraps — done
| Unit | Location | Commits |
| --- | --- | --- |
| Button: a minimum height (the same 44 points) and a vertical padding instead of a fixed height; the label is centred and may shrink and wrap | src/components/Button/Button.tsx | 2df8ddf (feat), 98e18d7 (test) |
| DevToolsCard: a badge, a title, the line about the API with a dot, and the buttons one under the other | src/components/DevToolsCard/DevToolsCard.tsx | 2df8ddf (feat), 98e18d7 (test) |
| The Data tab is built around the card; its ids and its behaviour are the same | src/screens/HomeScreen/HomeScreen.tsx | 2df8ddf (feat), 98e18d7 (test) |
| Shorter development labels and API lines, and two new texts, in both languages | src/i18n | 2df8ddf (feat) |
| The design rules: buttons, grouping, text, and what to look at before a screen is done | docs/DESIGN-RULES.md | 2df8ddf (feat) |
| Tests | the test file of each unit | 98e18d7 (test) |
- What the owner asked for: the button on the Data tab looked too full in the Bahasa version, and should follow best practice so that it looks as pleasing as possible. The screenshot that came with the request was the old sign-in screen, so the plan worked from the cause.
- The cause: the Button had a fixed height of 44 points, and a label that is too long for one line wraps to two, which do not fit in 44 points. The label also held an explanation: "Uji kirim data (hanya untuk pengembangan)". Indonesian is usually a third longer than English, so it showed there first.
- The fix, in three parts: the Button has a minimum height and a vertical padding (a label of one line looks as before, a longer one grows the button and keeps its room); the explanation moved out of the labels into a card that says once that it is for development; the labels are verbs of a few words, and a test caps the development labels at 20 characters in both languages.
- The Button is shared. The sign-in button, the retry and the other buttons change only when their label wraps. A label of one line is as tall as before. The old Button tests were not edited: they look at the minimum height, which is unchanged.
- The texts were replaced by their key with a pattern, so it did not matter what they said before.
- The buttons are stacked and not side by side: two buttons in a row would each have about 110 points for the label on a 360 point phone, which is the same problem in a smaller box.
- Not verified: how the card, the badge and the buttons look on the web, on the emulator and on the scanner, in both languages and both colour schemes, at the largest text size of the phone, and on a small phone; and how much room the list of scans has below the card on a small phone. The old tests of the home page and of the sign-in were not run against the changed Button here.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

### Phase 5 — Offline storage and sync

Status: not started.

### Phase 6 — Release

Status: unit 6.0 is done: the version, the release signing, the checks and the build script, and the runbook. Open: the first real release (it needs the upload key: docs/release/README.md, step 1) and how the APK reaches the devices (6.1).

#### 6.0 — The release — done
| Unit | Location | Commits |
| --- | --- | --- |
| android.versionCode in app.json; four npm scripts (release:bump, release:check, release:sign, release:android); *.keystore and *.jks ignored by git | app.json, package.json, .gitignore | 426ff53 (feat), ca3c563 (test) |
| bump-version: raises the version and the versionCode, and keeps package.json equal; text edits, so the formatting is untouched; refuses anything odd and writes nothing | tools/release/bump-version.mjs | 426ff53 (feat), ca3c563 (test) |
| patch-signing: adds a release signing config to the generated build.gradle, from the HANA_UPLOAD_* properties of the user, and points the release build type at it; refuses a build.gradle that is not shaped as expected; safe to run twice | tools/release/patch-signing.mjs | 426ff53 (feat), ca3c563 (test) |
| check-release: the version, .env.production, the key; never prints a password | tools/release/check-release.mjs | 426ff53 (feat), ca3c563 (test) |
| build-android: check, prebuild --clean, patch, assembleRelease inside android/, then the size, the SHA-256 and the signature; stops when the APK is signed with the debug key | tools/release/build-android.mjs, tools/release/shared.mjs | 426ff53 (feat), ca3c563 (test) |
| The runbook, and the example of .env.production | docs/release/README.md, docs/release/env.production.example | 426ff53 (feat), ca3c563 (test) |
| Tests: they run the scripts for real, in folders that they make and remove | tools/release/*.test.ts, tools/release/releaseTestSupport.ts | ca3c563 (test) |
- Why this was needed: app.json had no versionCode, which Android compares to decide whether an APK is an update. And the Android project that prebuild generates signs the release build with the DEBUG key, which is the same on every machine, so an APK like that must not be handed out. Expo's guide for a local release build says to edit android/app/build.gradle and android/gradle.properties by hand, and both are deleted by prebuild --clean. So the key is in the gradle.properties of the user (nothing secret is in the repository) and a script puts the signing back after every prebuild.
- The key is the one thing that cannot be recovered. If it is lost, an APK signed with another key cannot update the installed app: the old app has to be uninstalled first, and that deletes its data (once Phase 5 stores scans on the device, the scans that were not sent). The runbook says to back it up twice before the first release.
- The patch refuses a build.gradle that is not shaped as expected and says that no release must be built, so a release is never silently signed with the debug key. Expo may change the template with an SDK: if it does, the message says so and nothing is patched.
- The version is raised by a script that edits text. A rewrite with JSON.stringify would spread the inline list of permissions in app.json over several lines, and then prettier --check would fail on it.
- .env.production is not committed (Phase 1.3 made git ignore it), so every computer that builds a release needs its own copy. It holds only the public address of the backend. The check refuses the placeholder, an address that is not https, an address of this computer, a variable that is not EXPO_PUBLIC_, and the mock mode (a release ignores it and is always live).
- Not decided, and written as such in the runbook: how the APK reaches the devices. The ways are adb over USB, a file share with the operator tapping the APK, and the mobile device management of the company (for example Zebra StageNow, SOTI or Intune). It needs an answer from the owner. That is unit 6.1.
- Not verified, because the environment where this plan was written had no Android SDK, no jest and no keystore: (1) the real build.gradle of Expo SDK 57: the patch is written against the template of React Native 0.71 and later and refuses anything else; (2) a real prebuild, a real assembleRelease, and a real apksigner; the build script was exercised only with stand-ins for those three; (3) that the release JavaScript bundle reads .env.production (Expo loads it when NODE_ENV is production): after the first release, install it and sign in: it must reach the https address; (4) how the commands are quoted on Windows when a path has a space in it; (5) installing and updating the APK on the scanner. The icon, the adaptive icon and the splash image are still the Expo placeholders (Phase 0.4), and the package name should be confirmed before the first APK is handed out (Phase 0.4).
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 7.0 — The spec core — done
| Unit | Location | Commits |
| --- | --- | --- |
| The vocabulary of a screen (ScreenSpec, FieldDef, ScanList, MenuNode), and the field library: 19 fields of the PRD, each defined once | src/spec/types.ts, src/spec/fields.ts | 41a2b1d (feat), 0540e47 (test) |
| The rules as pure functions: errors, initial values, the signature of a server check, what blocks the list, how a scan is accepted, what is posted, the menu a user sees, and the path of a menu | src/spec/engine.ts | 41a2b1d (feat), 0540e47 (test) |
| The three Pulp screens, one file each, and the registry with the menu tree | src/modules/pulp/*.screen.ts, src/modules/registry.ts | 41a2b1d (feat), 0540e47 (test) |
| The README: how to add a screen, the rules, the PRD inconsistencies, the questions | src/spec/README.md | 41a2b1d (feat) |
| Tests, and the PRD expectations that the specs are compared with | src/spec/*.test.ts, src/modules/**/*.test.ts, src/modules/pulp/prdExpectations.ts | 0540e47 (test) |
- What was asked: the PRD screens all look the same (login, Home, a submenu, then a screen with fields and a table of scanned items), so build reusable pages and fields, with one file for each menu, like the resource-page project. This unit is the data and the rules. The screens that draw it are 7.2 and 7.3.
- The finding behind it: the PRD describes its 44 fields in 9 ways, and they are 3 kinds (text, dropdown, barcode field). 13 of the 23 field names are on more than one loading form, and every field is mandatory. So a field is defined once, and a menu is a list of references to it.
- One route for every menu: Expo Router has dynamic routes, so nothing is generated (unit 7.4). Adding a menu is one *.screen.ts file and three lines in the registry.
- A server check that passed is only good for the values that it was asked about: changing the Plant after the Material was accepted asks again. This is the signature of a check, and the same idea drops the scanned batches when the fields that they were checked against change.
- The same batch twice is refused. The PRD does not say so, and without it the operator reaches the Quantity with fewer physical batches.
- A typed number (SLoc, Container ID, OD Number, IWI No.) is text with a numeric keyboard, so that 00123 keeps its zeros. This settles the open question of the PRD about leading zeros.
- The PRD does not agree with itself in ten places (WH Location, Destination Storage Type, the SLoc condition, Printer, the Batch field on LCR Container, the columns, two messages, Quantity, Nota No). The README says what is used for each, so that the System Analyst can change it.
- The specs are compared with the PRD, and not with themselves: src/modules/pulp/prdExpectations.ts is copied by hand from the field tables. The comparison is itself tested with 16 deliberate mistakes in copies of the real specs.
- The names of the server checks and the post path are a proposal for the backend (unit 7.1). Open questions for the System Analyst (Q1 to Q10) are in src/spec/README.md. None of them blocks this unit.
- Not verified, because the environment where this plan was written had no jest: the suite was run there with a small runner of its own, with the same describe, it and expect calls, and the code was broken 62 ways to see that the tests notice (all were caught but one change that does not change behaviour). jest, the lint rules and Prettier were not run. No React component exists yet, so how a screen looks, the focus after a scan and the dropdown on a small phone are untested.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 7.1 — The API contract, the client and the mock — done
| Unit | Location | Commits |
| --- | --- | --- |
| Contract 0.2.0: the special grades, four checks, the batches of an IWI and the posting (one transaction, safe to repeat); the profile of the user in the sign-in answer; the codes BATCH_CONFLICT and IDEMPOTENCY_KEY_REUSED. The three loading headers are written from the screens of 7.0 | api/ | 78cf4e1 (feat), b6274ad (test) |
| The client of the loading screens: callCheck, callSpecialGrades, callPostLoading, a reader for each answer, and the idempotency key | src/pulp | 78cf4e1 (feat), b6274ad (test) |
| A call of the API client can have extra headers, its own timeout and its own number of attempts | src/api/callApi.ts, src/api/apiErrors.ts | 78cf4e1 (feat), b6274ad (test) |
| The session holds the profile of the user (whCode, whLoc, loading), the stored shape is version 2, and userProfileOf gives the profile that the specs use | src/auth, src/spec/userProfile.ts | 78cf4e1 (feat), b6274ad (test) |
| The mock in the app answers all of it and does what the backend has to do; two new users, otherwh and noloading | src/api/mock, tools/mock-api/scenarios.mjs | 78cf4e1 (feat), b6274ad (test) |
| Tests | the test file of each unit, src/pulp/pulpContract.test.ts, src/api/mock/pulpMock.test.ts | b6274ad (test) |
- What was decided with the owner: every check runs on the server at the moment of the scan; the backend is built by this team after the mobile app, so the contract is the hand-off, and the mock in the app answers until then; a blank FGInventory.Status is NULL.
- The paths follow the convention of api/README.md (a noun for data, a verb phrase for an action): `/api/v1/pulp/validate-batch`, not `/pulp/validations/batch` as the proposal had it. The checks are POSTs, because a value such as 007 must not go in an address.
- `loading` is a boolean in the API, because api/README.md says that a flag is true or false and never X or Y. The backend maps MasterUser.Loading = X to true. `userProfileOf` turns it back into X for the specs and the menu.
- Not valid is an ANSWER: 200 with `valid: false`. Only a real failure is a 4xx or a 5xx. The app can then tell "this batch is not in inventory" from "the server could not be reached".
- A check is made once and waits 8 seconds. The client had one rule for every call (three attempts of 15 seconds, about 47 seconds in all), which would leave a person at a scanner waiting for most of a minute. A read of a list and the posting keep the rule. The posting is safe to try again because every attempt, and the replay after a sign-in, sends the same Idempotency-Key.
- A posting is checked again at the moment it is made: two operators can scan the same batch while its Status is still NULL. The backend answers 409 BATCH_CONFLICT with the batches that failed, and the client brings them to the screen (error.batches). That is the only failure that carries more than a code and a status.
- The 0.1.0 sign-in answer is refused by this app (it has no profile), and a session that was stored before the profile existed is removed: every operator signs in once after this update. This is what STORAGE_VERSION is for.
- The mock in the app does what the backend must: the token says who asks; only the own warehouse; only WHCode A01 with Loading true may use Pulp (otherwh and noloading get 403); one document for each Idempotency-Key (200 for the same body, 409 for another); a posting is checked against the screen that it is for. NETDOWN, SLOW and a Trans ID of CONFLICT make it fail like a lost connection, answer late, and answer 409. The data is in src/api/README.md.
- The mock SERVER (npm run mock:api) answers sign-in and sign-out only, with the profile. The Pulp calls are answered by the mock in the app. Add them to the server if the backend developer wants to see real HTTP.
- Questions that are still open for the System Analyst, and are in api/README.md (Open items): the exact text of "Loaded"; the document number (the PRD says a prefix and the plant, which repeats, so the contract has a running number); whether the batch check should use the source storage type (the PRD does not); whether the special grades depend on the plant.
- After this plan: tag the commit of the contract, once, as api/README.md asks: `git tag -a api-v0.2.0 -m "API contract 0.2.0" 78cf4e1`.
- Not verified, because the environment where this plan was written had no jest, no Redocly and no network: the tests were run there with a small runner of its own (about 1,300 of them, with the same describe, it and expect calls), the contract was checked with a script of its own (every reference, every example against its schema, the conventions of api/README.md), and the code was broken 71 ways to see that the tests notice (all were caught, after five weaknesses in the tests were fixed). jest, Redocly (npm run api:lint runs in this plan), the full lint rules and Prettier were not run there. Nothing was tried on a device. No screen uses these calls yet (7.3).
- Automated checks: typecheck, lint, format check and all tests (two workers) pass, and npm run api:lint passes.

#### 7.2 — The field components — done
| Unit | Location | Commits |
| --- | --- | --- |
| The decisions of a field as pure functions: the choices of a dropdown, which fields are locked, the keyboard, and when an error is shown (on blur and on submit) | src/spec/formModel.ts | 79548c6 (feat), a20fc89 (test) |
| SelectField: a dropdown for a phone, with a sheet from the bottom | src/components/SelectField | 79548c6 (feat), a20fc89 (test) |
| FormField: one field drawn from its spec (text, password or dropdown), in the language of the moment | src/components/FormField | 79548c6 (feat), a20fc89 (test) |
| ScanField: the barcode field, which waits for a complete form and says why | src/components/ScanField | 79548c6 (feat), a20fc89 (test) |
| TextField: a keyboard type and a blur callback | src/components/TextField | 79548c6 (feat), a20fc89 (test) |
| The development preview of a form, its route, and the button on the Data tab | src/screens/FormPreviewScreen, src/app/form-preview.tsx, src/app/(tabs)/index.tsx, DevToolsCard, HomeScreen | 79548c6 (feat), a20fc89 (test) |
| Texts in both languages: the form group, and the label of the preview button | src/i18n | 79548c6 (feat) |
- What changes on screen: the Data tab has a third button in the development card, Form preview. It opens a screen that draws the form of a PRD screen from its spec. Units 7.0 and 7.1 changed nothing on a screen on purpose: they were the data, the rules and the API.
- WH Code and WH Location are filled from the signed-in user (or a sample user when nobody is signed in) and are locked, with a line that says where they come from. They are not faded: a faded value is hard to read.
- Errors are shown when a field is left (a dropdown: when its list closes) and when the form is checked. Not on a form that was just opened.
- A typed number is text with the number keyboard, so that 00123 keeps its zeros. TextField got a keyboard type and a blur callback for this, and nothing else changed in it.
- The scan field is the existing ScanInput once the form is complete. Before that it is a box that says why a scan cannot be taken. The checks at the server (material, batch) and the rule that scanning waits for them are unit 7.3: here a form is complete when it has no error of its own.
- The Special Grade list in the preview is made up (SG1 to SG3). The real list comes from the server (the client of 7.1 has it).
- shortcut: the list of a dropdown is a ScrollView and not a FlatList. The lists of the PRD have a few dozen choices at most.
- Not verified, because the environment where this plan was written has no React Native, no jest and no device: the logic was run there (formModel, 42 tests) and broken 23 ways, all caught. The components were drawn with a stand-in for React Native and read with a small stand-in for the testing library (static: labels, colours, roles, ids, both languages), which ran 169 tests of the static files, and the components, the preview and the texts were broken 53 ways, all but three caught (the three need a press: a locked field that opens, a preview that is not reset when another screen is chosen, and a preview without the sample grades). The files named interaction (pressing, typing, closing the list, the back button, the check, switching screens) were NOT run anywhere. jest, the real renderer, the real lint rules (the React Compiler rules too) and Prettier of the project were not run. How it looks and feels on the emulator and on the scanner is not checked: the sheet, the tick, the keyboard that opens over the form, the colours in the dark theme.
- Do by hand on the emulator: (1) Data tab, Form preview; (2) fill Loading IWI and see the scan field open; (3) leave Trans ID empty and see its error; (4) press Check the form; (5) open the Plant list, choose, close with the back button of Android; (6) the number keyboard on Quantity and SLoc; (7) switch to Loading LCR Container; (8) Indonesian and English, light and dark; (9) the text at the largest size of the phone.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 7.3 — The loading screens — done
| Unit | Location | Commits |
| --- | --- | --- |
| The behaviour of a loading screen with no screen in it: the values, the checks that passed, the batches, the prompt, the posting | src/pulp/loadingController.ts | b9aa50f (feat), 6ce8d41 (test) |
| The table of the scanned barcodes: newest first, numbered downwards, with a count, and a row can be pressed to remove its batch | src/components/BatchList | b9aa50f (feat), 6ce8d41 (test) |
| SpecScreen draws any spec with FormField, ScanField, the table and Save; the hook makes the controller from the signed-in user and sends its calls through runWrite | src/screens/SpecScreen | b9aa50f (feat), 6ce8d41 (test) |
| The route of a loading screen, and one button for each screen in the development card of the Data tab (only while somebody is signed in) | src/app/loading, src/app/(tabs)/index.tsx, DevToolsCard, HomeScreen | b9aa50f (feat), 6ce8d41 (test) |
| Texts in both languages: the table, the prompt, the question before a batch is removed, the Save button | src/i18n | b9aa50f (feat) |
- What changes on screen: sign in, open the Data tab, and the development card has a button for each loading screen. Each opens the real screen. With the mock API everything works without a backend: material 1000234, 1000235 or 1000500; batches B001 to B200; IWI 17 (3 batches) or 18 (12); a Trans ID of CONFLICT makes the posting answer a conflict (src/api/README.md).
- The design is not the mock-up of the PRD (the owner's choice): one column, no prefilled plant or storage types (only SLoc, as the PRD says), WH Location from the account and locked, a simple list of the batches with a count (3 of 5) and no paging, and the colours of the theme.
- After a posting the form starts again and keeps the plant and the storage types. Cancel on the prompt keeps everything, and the Save button posts afterwards. Pressing a batch asks, and removes it: without it, one wrong scan would mean starting over, and a Quantity that is lowered below the batches already scanned could not be completed.
- A posting that is sent again after a timeout makes one document: the controller keeps the Idempotency-Key until the body changes. A conflict takes the batches that the server names off the list, and a key that was used for another body is replaced.
- Questions that are open for the System Analyst: (1) the mock-up of Loading LCR Container has a Batch input, and the PRD says that the batches come from the IWI (its open question 6). This unit follows the PRD: no scanning there. If scanning is wanted, it is one change in the spec. (2) The mock-ups prefill the plant, the storage types and the printer, and leave WH Location empty: the PRD says WH Location is filled from the account, and prefilling a plant silently could post a wrong plant. (3) The PRD says "Number: descending number" for the table, which is what the table does.
- Not verified, because the environment where this plan was written has no React Native, no jest, no device: (1) the controller was run there with a fake server (81 tests) and broken 65 ways, and all are caught; (2) the batch list, the screen at rest and the buttons were drawn with a stand-in for React Native and read with a stand-in for the testing library (static: labels, roles, order, both languages), 40 tests, and broken 18 ways, all caught but one that needs a press (the buttons for a signed-in user); (3) the files named interaction were NOT run anywhere: typing, choosing, scanning, the native prompt and its buttons, removing a batch, the posting and its errors, the Container screen, and the buttons for a signed-in user. They use the real controller and a fake server, written in the style of the other interaction tests; jest may find something. jest, the real renderer, the real lint rules (the React Compiler rules too) and the Prettier of the project were not run. (4) The first run of this plan failed at the green step with 16 tests: the stand-ins for the server in SpecScreen.test.tsx answered nothing, and the screen asks for the special grades when it opens. They answer now. The stand-in for React Native that was used here draws a screen once and does not run effects, so it could not see this. (5) This plan file was written out a second time, from the same code, after the environment where it was made was reset: the second copy was only checked for syntax, and the tests above were not run again.
- Do by hand, with the mock API, on the emulator: (1) sign in, Data tab, open Loading IWI; (2) fill the form: the scan field must open by itself when the last field is done, and take the focus; (3) type material 1000999 and leave it: Material tidak ditemukan; (4) scan B001, B002, B003: the count, the table, the prompt; (5) Simpan: the document number, and the form starts again with the plant and the storage types kept; (6) scan B999: Batch tidak ada di inventori; scan B001 twice: Batch sudah dipindai; (7) press a batch: the question, then it goes; (8) a Trans ID of CONFLICT, then Simpan: the first batch goes, with the message; (9) Loading LCR Container: IWI 17 and material 1000234, the three batches come by themselves; (10) switch the language and the theme; (11) put the phone in flight mode and scan: the error, and the scan can be tried again.
- Not done on purpose (Ponytail): no retry button for a check that failed (it is asked again when a field is left); no sound or vibration for a scan; a user who signs in as somebody else while a screen is open gets a 403 from the server; the draft of 7.7.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 7.4a — The login gate — done

| What | Where | Commit |
| --- | --- | --- |
| The navigator holds the tabs, the loading route and the form preview only for a signed-in user, and the sign-in only for a user who is not; nothing is drawn while the stored session is read | src/components/AppStack | ea2297d (feat), 134d4af (test) |

- What changes on screen: the app opens on the sign-in. After a good sign-in you land on the tabs. Sign Out (development card, Data tab) and an expired session take you back to the sign-in. By your choice an expired session leaves the screen at once, so work in progress on a loading screen is lost.
- Do by hand: (1) cold start: sign-in first, no tabs; (2) sign in as operator: the tabs show; (3) Sign Out: back to the sign-in, and the Android back button does not reach the app; (4) close and reopen the app while signed in: it opens on the tabs, with no flash of the sign-in.
- Not verified: no device, no emulator. Unknown until tried: the blank moment while the session is read (the layout returns nothing), and the sign-in modal closing after sign-in (the presenter calls back() on a stack that already changed). The back arrow of the sign-in header is still drawn when it is the only screen, and does nothing useful.
- Not done on purpose: the rest of 7.4 (Home menu, Pulp, Not available, Settings button, removing the tabs).
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### Sign-in back button removed — done

The sign-in screen has no back arrow (`headerBackVisible: false`, no `headerLeft`); commit 8f2f786. Deleted `HeaderBackButton` and `leaveSignIn`. The 7.4a note about the back arrow above is now obsolete.

#### 7.4 — Home menu, rest — done (not run on a device)

| What | Where |
| --- | --- |
| Home and every submenu: one column of big buttons (min 56 pt, token `menuButtonHeight`), drawn from the menu this user may see | src/screens/MenuScreen |
| "Not available yet" page; the five categories APR, APR SMG, APY, BIN TO BIN, IHP are `soon` nodes in the menu | src/screens/NotAvailableScreen, src/modules/registry.ts, src/spec/types.ts |
| Routes: `/` (Home), `/menu/[...path]`, `/not-available`, `/settings` | src/app |
| Settings: Sign out button, and for an administrator of a development build the API-mode line | src/screens/SettingsScreen |
| Removed: the bottom tabs, the Data tab, the Scan tab, the dev card (Test a write, Form preview), form-preview route and screen | — |

- What changes on screen: after sign-in, Home shows "Masuk sebagai <name>", six big buttons (Pulp, APR, APR SMG, APY, BIN TO BIN, IHP), "Klik untuk melanjutkan" and a Settings link. Pulp opens the three loading screens. The other five open "Belum tersedia". An operator without the loading flag does not see Pulp. Settings holds language, theme and Sign out.
- Not verified: no device, no emulator, neither theme on screen. Tests for the new units were written with the code, not seen red first.
- Orphaned, left on purpose (ask the owner): `DuplicateScanDialog`, `ScanCard`, `ScanCardList`, `src/scan/*`, the i18n groups `scan` and `data`, the `form.preview*` texts. The stock-take placement in the menu is an open question.
 choice is not remembered after the app is closed. It needs a storage decision that belongs to
  Phase 5 (offline storage); until then 0.2 keeps the choice in memory only.
- Scanner hardware (a dedicated scanner device) versus the phone camera is undecided (docs/PLAN.md, "Open questions").
- The app icon, the Android adaptive icon and the splash image are still the Expo placeholders (no logo yet). The splash has no dark variant.
- The Expo SDK is 57. SDK 58 exists. Staying on 57 is a decision (docs/PLAN.md), not an accident.


#### Phase 8 — Material 3 restyle (branch trial/material-3-design) — done in code, not seen on a screen

- Palette from seed #1A73E8 (standard contrast) in `tokens.ts`; brand follows the primary (`#435e91`). Buttons are pills, the secondary one is tonal (`primaryContainer`).
- The header is brand blue on every screen, with no line under it, and carries two controls (`HeaderActions`): the language pill and a one-tap light/dark icon (`ThemeIconButton`). Home is titled `Home` in both languages. Sign out is a button at the bottom of Home (with the dev API line above it, for administrators of a development build).
- Removed: the Settings screen and its switches (`LanguageSwitch`, `ThemeSwitch`, `SegmentedControl`), the "click to continue" line, the Settings link on Home. The theme preference is now light or dark only from the header.
- Loading screens that scan are two steps: the form with a Next button (locked until the form is complete and checked, with the reason shown), then the scan field and table with Back and Save. The Android back button goes from the scan step to the form. Screens that retrieve their batches stay on one page.
- Verified: typecheck, lint and the full jest suite pass; Home, Pulp menu and the first step of Loading IWI were looked at in the web build.
- NOT verified: no device or emulator, neither theme on a screen, the sign-in picture and header seam after the colour change, the Android back button on the scan step, the person menu on a real phone.
- Deleted: the orphaned scan code (`DuplicateScanDialog`, `ScanCard`, `ScanCardList`, most of `src/scan`, the i18n group `data` and most of `scan`). Text fields were already outlined with a floating label.
- Not done: icons on the Home buttons.

#### Phase 9 — Visual Dashboard (branch trial/material-3-design) — IN PROGRESS

Source of truth: `docs/HANA_Contigency_Visual_Dashboard_UI_Rules.md` and `docs/mockup/Mockup1.png`. It replaces the Phase 8 look (palette, pill buttons, blue header). Decisions by the owner: use the file's palette fully; the owner supplies photos in `assets/images/` (`hero-warehouse.jpg`, optional `icon-pulp.png`); Sign-in keeps the existing worker illustration. The file's hex values are "reconstructed from the mockup", not exact; check them against the image.

| Unit | What | Status |
| --- | --- | --- |
| 9.1 | Tokens: palette (light and dark), radii (input 12, tile 14, card 16, panel 18), shadow, sizes (button/field 48, action 56, tile 96, step circle 28); sign-in art and splash recoloured | DONE (tests + typecheck + lint pass; not seen on a screen) |
| 9.2 | Light top bar: surface header, dark title and back arrow, ID/EN pill in primary, sun (light) / moon (dark) icon, status-bar icons follow the theme. The sign-in header stays blue (`onBrand`) until 9.9. The icon set is NOT built as one unit: each icon is added in the unit that first draws it | DONE (tests + typecheck + lint pass; looked at in the web build, both themes) |
| 9.3 | New `Button` look: radius 14, filled primary with the card shadow, outlined secondary, grey disabled (new palette key `disabled`, radius `button`). The `Card` component is NOT built here: it moves to 9.4, the first unit that uses it | DONE (tests + typecheck + lint pass; Home and sign-in looked at in the web build, dark theme only) |
| 9.4 | Home: operator card, 2x3 task tiles with line icons (new Icon and TaskTile units), outlined Sign out. The hero photo is NOT built: it waits for the owner's ssets/images/hero-warehouse.jpg | DONE (tests + typecheck + lint pass; Home looked at in the web build, dark theme only) |
| 9.5 | Pulp submenu: hero card (icon + name + "Select your task"), raised option cards with a truck icon and a chevron. The hero PHOTO is NOT built (waits for the owner's file) | DONE (tests + typecheck + lint pass; looked at in the web build, dark theme only) |
| 9.10 | Compact form rows: label at the left, box at the right, 44 point high (`inline` on `TextField` and `SelectField`, used by `FormField`). The header back arrow already shows when you navigate in the app (checked in the web build); a deep link has no history, so no arrow | DONE (tests + typecheck + lint pass; looked at only as page structure in the web build, screenshots were stale) |
| 9.9 | Sign-in tagline "Warehouse Operations at Your Fingertips" / "Operasi Gudang di Ujung Jari Anda" under the app name (the worker illustration from `assets/images/undraw.svg` was already on the card, as `src/art/loginIllustration.ts`) | PARTLY DONE (tagline only; tests + typecheck + lint pass; 2273 tests) |
| 9.8 | Feedback banners: green posted, amber refused (e.g. batch already scanned), red failed, each with its own icon (new `FeedbackBanner`, icons `success` and `error`) | DONE (tests + typecheck + lint pass; 2269 tests; not viewed in a browser) |
| 9.7 | Scan step: scan card with the scan symbol (new icon, ScanField), progress bar (new `ProgressBar`), Scanned Batches card with batch + time and Latest first (`BatchList`, `scannedAt` in the controller, `formatClockTime`), Back and Save pinned at the bottom | DONE (tests + typecheck + lint pass; 2263 tests; scan step driven in the web build, dark theme) |
| 9.6 | Loading form step 1: step indicator (new `StepIndicator`), three section cards (new `FormSection`; `section` per field, `groupBySection` in the engine), Next pinned at the bottom with a red warning hint | DONE (tests + typecheck + lint pass; Loading IWI looked at in the web build, dark theme; light theme colours read from the page) |
| 9.10 | Compact form rows: label at the left, box at the right, 44 point high (`inline` on `TextField` and `SelectField`, used by `FormField`). The header back arrow already shows when you navigate in the app (checked in the web build); a deep link has no history, so no arrow | DONE (tests + typecheck + lint pass; looked at only as page structure in the web build, screenshots were stale) |
| 9.9 | Sign-in tagline "Warehouse Operations at Your Fingertips" / "Operasi Gudang di Ujung Jari Anda" under the app name (the worker illustration from `assets/images/undraw.svg` was already on the card, as `src/art/loginIllustration.ts`) | PARTLY DONE (tagline only; tests + typecheck + lint pass; 2273 tests) |
| 9.8 | Feedback banners: green posted, amber refused (e.g. batch already scanned), red failed, each with its own icon (new `FeedbackBanner`, icons `success` and `error`) | DONE (tests + typecheck + lint pass; 2269 tests; not viewed in a browser) |
| 9.7 | Scan step: scan card, progress bar, batch card with scan time (data change in `loadingController`), pinned Back/Save | DONE |
| 9.10 | Compact form rows: label at the left, box at the right, 44 point high (`inline` on `TextField` and `SelectField`, used by `FormField`). The header back arrow already shows when you navigate in the app (checked in the web build); a deep link has no history, so no arrow | DONE (tests + typecheck + lint pass; looked at only as page structure in the web build, screenshots were stale) |
| 9.9 | Sign-in tagline "Warehouse Operations at Your Fingertips" / "Operasi Gudang di Ujung Jari Anda" under the app name (the worker illustration from `assets/images/undraw.svg` was already on the card, as `src/art/loginIllustration.ts`) | PARTLY DONE (tagline only; tests + typecheck + lint pass; 2273 tests) |
| 9.8 | Feedback banners with icon, title and second line (success, warning, error) | DONE (tests + typecheck + lint pass; not seen in the browser) |
| 9.9 | Sign-in restyle | TODO |
| 9.10 | Check every screen in both themes in the web build; update this file | TODO |

- 9.1 what changes on screen: the whole app is recoloured: off-white page (`#F4F8FE`), white cards, bright blue `#1A73E8`; dark theme is navy `#0B1220`. Field corners are rounder (12). Buttons are still pills and the header is still blue until 9.2/9.3.
- 9.2 what changes on screen: every screen after sign-in has a white header (navy in the dark theme) with the title in dark text, the ID/EN pill outlined in blue and a sun or moon. The sun shows in the light theme and the moon in the dark one (before it showed where a tap goes; the tap label is unchanged). Buttons are still pills until 9.3.
- 9.2 NOT verified: Android device or emulator (status-bar icon colour, the native back arrow tint), the sign-in header after the new blue.
- 9.3 what changes on screen: every button has 14dp corners instead of pills. Sign out (and every secondary button) is an outline with blue text, no fill. A disabled button is grey (Masuk before typing, Lanjut before the form is complete). Home buttons are 14dp but still a plain list until 9.4.
- 9.3 NOT verified: light theme and the pressed state were not looked at; no device.
- 9.4 what changes on screen: Home has a blue card "Masuk sebagai / Example Operator" with a person icon, then six tiles in two columns (Pulp, APR, APR SMG, APY, BIN TO BIN, IHP), each with a blue line icon above its name, and the outlined Keluar at the bottom. Submenus (Pulp) are still a button list until 9.5. The icon set holds only the icons drawn so far (6 tasks + user).
- 9.10 what changes on screen: on the loading form each field is one row, the name at the left and the box at the right, so more fields fit on the screen. The `From your account` line of WH Code and WH Location is inside the box at the right, as in the mockup. Seen in a screenshot of the web build, dark theme. NOT verified: light theme, a device. The sign-in fields keep the floating label.
- 9.11 (back button and default theme): every screen above Home now has its own back arrow (`BackButton`) that always goes to the screen above it (form -> Pulp -> Home), also after a reload; the Android back key does the same. The app starts in the light theme (was: follow the device). Checked in the web build: reload on the form shows the arrow, it goes to Pulp, then Home; Home shows light. NOT verified: a device or emulator, the hardware back key (unit-tested only).
- 9.12 (photos, part 1): Home and Pulp open with a warehouse photo at the top (`hero-home.jpg`, `hero-pulp.jpg`), 140 points high. Seen in the web build, light theme. NOT done: the sign-in photo (`hero-signin.jpg`), the photo behind the blue card, lighter form cards, the grey Next pill. NOT verified: dark theme, a device.
- 9.13 (photos, part 2): the sign-in card sits over `hero-signin.jpg` (hidden while the keyboard is open); on Home the blue "Masuk sebagai" card overlaps the bottom of the photo. Seen in the web build, light theme. NOT done: gradient title on sign-in, lighter form cards, grey Next pill. NOT verified: dark theme, a device.
- 9.14 (sign-in redone to match the mockup): light screen background (dark in dark theme) instead of navy, big blue app name and tagline at the top, the photo, then the form card over it; the header has the screen colour. The navy background art and the cartoon worker were deleted. Seen in the web build, light theme. NOT done: icons inside the fields, gradient title. NOT verified: dark theme, a phone-size screen, a device.
- 9.14b: on sign-in the photo now runs edge to edge across the screen (220 points high, no round corners), right under the title, with the form card over its bottom. Seen in a 390-point-wide web view, light theme.
- 9.14c: the sign-in photo now starts at the very top of the screen, behind the transparent header and the title (the title sits on a light film so it can be read), and ends under the form card (480 points). Seen in a 390-point-wide web view, light theme. NOT verified: dark theme, a real phone. The supplied photo has ceiling at the top and rolls only in its middle; a crop with the rolls near the top would look closer to the mockup.
- 9.14d: sign-in needs no scrolling: the photo fills whatever room is left above the form card and ends exactly where the card starts (no overlap); the card keeps its natural height. Checked in a phone-shaped web view: the page does not scroll. NOT verified: a real phone, the keyboard open (the photo hides then and the page may scroll), dark theme.
- 9.15 Form: section cards are flat (no shadow, thin border); the warning line now sits below the grey Next pill, as in the mockup. Jest (FormSection, SpecScreen), typecheck and lint pass; checked in the browser (light). NOT verified: dark theme, device or emulator.
- 9.16 Step indicator: the line between steps is a fixed short length (token layout.stepLine) and the row is centred. Jest (StepIndicator, theme) passes; checked in the browser (light). NOT verified: dark theme, device.
- 9.17 Pulp: the hero card overlaps the photo, as the Home operator card does. Layout only, existing MenuScreen tests pass (19); checked in the browser (light). NOT verified: dark theme, device.
- 9.7 (scan step against the spec, section 6.5): the step indicator, the scan card with the blue symbol and the instruction, the 8 dp progress bar, the Scanned Batches card (newest first, time on the right, dividers) and the Back / Save bar already matched. Only the card was too low (about 120 dp); it is now at least 190 dp (`layout.scanCardMinHeight`), content centred. Left as it is: the scanner field stays visible under the instruction (the wedge needs a focused field), and a small "Batch" label sits above the card (not in the spec). Verified in the browser before the change and by unit tests after; the new height was not re-checked in the browser. Not verified: device, Zebra trigger, dark theme.
- 9.18 (scan step opens at the top): `SpecScreen` scrolls its `ScrollView` to the top when Next opens the scan step (`scrollTo({ y: 0, animated: false })`). Unit test spies on `ScrollView.prototype.scrollTo`. Not verified: a real phone or the browser.
- 9.8 (feedback banners, spec 6.6 to 6.8): `FeedbackBanner` has 12 dp corners and an optional second line (`detail`, quieter text). A posted notice splits at the first ". ": "IWI berhasil diposting." above, "IWI# IWI5100-000001" below. Warning and error banners keep one line (icon, colour and text were already right). Not done: a retry button on the error banner (the spec asks for a "retry path"; Save and Next can be pressed again, and the batches are kept) - ask before adding one. Not verified: browser, device, dark theme.
- 9.19 (retry button on a failed post): `FeedbackBanner` takes an optional `action` (a secondary Button, testID `<id>-action`). A failed post carries `retryable: true` in its `Notice` (not after BATCH_CONFLICT, whose batches changed; not for a failed scan or check). The Retry button ("Coba lagi") calls `controller.save()` again with the same key. Not verified: browser, device.
- 9.20 (no back button on Home): going back from a submenu uses `router.replace`, which left Home above the old history, so the stack showed its own back button. `AppStack` now gives `index` `headerBackVisible: false` and `headerLeft: () => null`. Seen in the web build: sign in, Pulp, Kembali, Home has no back button. Not verified: device, Android hardware back key.
- 9.9 what changes on screen: a grey line under the blue app name on the sign-in card, in the language of the header. NOT done: the warehouse photo behind the card, the gradient title and the card that overlaps the picture (they need `assets/images/hero-warehouse.jpg`, which is not in the repository); not viewed in a browser.
- 9.8 what changes on screen: the message at the top of the form or scan step is now a coloured box with a round icon (check, warning triangle, exclamation) at the left and the words at the right; the text is in the normal text colour, the border and icon carry the colour. Same texts as before.
- 9.8 NOT verified: how it looks in either theme in a browser or on a device. Not built: a second, smaller line (e.g. the IWI number under "IWI posted."): the existing sentence is kept whole; a retry button on the red banner (the user retries by pressing the action again).
- 9.7 what changes on screen: the scan step shows a blue-tinted card with the scan symbol and "Siap memindai, tekan tombol pindai pada perangkat" (the scanner's field is inside the card), then "1 dari 3" over a blue progress bar, then the card "Batch terpindai" with "Terbaru dulu" and one row per batch (newest first): the batch left, its HH:mm:ss time right. Back (outlined) and Save (filled) sit side by side in a bar pinned at the bottom. The No column is gone (the mockup has none); the batches of an IWI that is retrieved (LCR Container) show no time. Numeric fields (SLoc, Quantity, OD Number, OD Item, Container ID) now accept digits only.
- 9.7 NOT verified: light theme of the scan step, a scan with the real Zebra trigger, the pinned bar with a gesture bar or keyboard, device, emulator. The scan field is still visible inside the card (kept so that the scanner always has a field to type into); a hidden field was not tried without a device.
- 9.6 what changes on screen: a loading form opens with two circles joined by a line (1 filled blue, 2 outlined) and "Langkah 1 dari 2". The fields sit in three cards: Informasi Gudang (WH Code, Lokasi WH, Plant, SLoc), Informasi Transaksi (Trans ID, Jumlah, Material Number), Informasi Penyimpanan (Special Grade, Source, Destination, Printer). Lanjut is pinned at the bottom in a bar that stays while the form scrolls, with a red warning triangle and "Lengkapi formulir sebelum memindai." above it until the form is complete. LCR Breakbulk and LCR Container get the same three cards (their fields are grouped, so some appear in a different order than the PRD table; on LCR Container, Source Storage Type sits in the Warehouse card above IWI No). LCR Container has no step indicator (one page) and keeps its Save in the scroll.
- 9.6 NOT verified: the step indicator on the scan step (step 1 with a check) is drawn but its full look is 9.7; the bottom bar on a device with a gesture/navigation bar (safe area) and with the keyboard open; device, emulator. The web build shows the card titles as h1 headings (React Native Web maps the header role so).
- Bug fix, login loop (web dev build only): the mock API forgot every token when the page reloaded, but the app kept the stored session, so the first call on Loading IWI (special grades) got 401 and signed the user out. The mock now puts the user name in its token (`mock-access-token-<n>.<user>`) and rebuilds the user from it. Verified: tests (api, auth, pulp: 711), typecheck, lint, prettier; in the web build, signed in once, reloaded, opened /loading/pulp.loadingIwi and the form stayed. NOT verified: device or emulator (the real server has no such problem); a session stored by an older build (old token format) still bounces once, sign in again.
- 9.5 what changes on screen: Pulp opens with a blue-tinted card (Pulp icon in a circle, "Pulp", "Pilih tugas") and three white raised rows (dark in the dark theme), each with a blue truck icon, the name and a chevron. One generic truck icon is used for all three options because the rules give no per-option icon. NOT verified: light theme, pressed state, device, hero photo.
- 9.4 NOT verified: light theme, pressed state, tiles on a real 5-inch screen, device. No hero photo yet.
- 9.1 NOT verified: no device, no emulator, neither theme looked at on a screen; the warning colour `#F59E0B` on white is below 4.5:1, so use it for icons only, not text; the dark `border` on `surface` is faint.
- Not done / open: stock-take tile on Home; Phase 6.1 APK; legacy stock-take units 5.x.

#### 9.21 — The sign-in tagline is removed for good — done
| Unit | Location | Commits |
| --- | --- | --- |
| The test of the sign-in tagline is deleted | src/screens/SignInScreen/SignInScreen.test.tsx | "test(9): drop the sign-in tagline test" (test, made by the first run of phase9.21) |
| The commented-out tagline block is deleted from the screen | src/screens/SignInScreen/SignInScreen.tsx | 03e77d5 (fix) |
- Why: the tagline was commented out of the screen, and its test failed: `npx jest src/screens/SignInScreen` gave 1 failed, 54 passed (the failing test: "says what the app is for, under its name, in the language of the header"). That is the red result. The owner decided that the tagline is gone for good.
- The unit was made in two runs. The first run (phase9.21) committed the test deletion, and then stopped at `npm run lint` because of bundle-hana.mjs, a helper script in the repository root, which is not part of the app. The second run (phase9.21b) did the screen and this record.
- What you see on a screen: nothing changes. The tagline was already not shown.
- Left on purpose: the texts `signIn.tagline` in src/i18n/locales/en.ts and id.ts, and in the Messages type. The dictionary test wants both languages to have every key, and nothing is shown from them now. They can go in a later cleanup.
- Not verified: no device, no emulator. The `act(...)` warnings that the sign-in tests print are not touched by this unit.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 10.0 — The API contract 0.3.0: forgot password — done
| Unit | Location | Commits |
| --- | --- | --- |
| `POST /api/v1/auth/forgot-password`: a user name in, `202` with no body out for every request that is well formed | api/paths/auth.forgot-password.yaml, api/components/schemas/ForgotPasswordRequest.yaml, api/components/examples/auth.forgot-password.json, api/openapi.yaml | 4f7b0b5 (feat) |
| Version 0.3.0, the changelog, the notes for the backend, and the two open items that this settles | api/CHANGELOG.md, api/README.md | 4f7b0b5 (feat) |
- What was decided with the owner: there are two kinds of account, a directory (LDAP) account and a Keycloak account. A directory password cannot be reset through the app or the API. A locked account is unlocked by an administrator in the web app, so the app has no call for it. There is no refresh token: a session is the one access token of 24 hours, and an expired token means signing in again (the write that was waiting is replayed after it, as since unit 1.6).
- The answer is `202` with no body for every request that is well formed, and it is the same for an unknown user name, a directory account and a Keycloak account. If it differed, the call would tell anyone which user names exist and which kind of account they have. The screen of unit 10.2 therefore says the same thing to everybody.
- No new error code, so there is no new text to translate in this unit. A request with no user name is the existing `VALIDATION_ERROR`.
- What you see on a screen: nothing. This unit changes the contract and the docs only.
- Not verified: the backend does not implement the call yet; no client calls it yet (10.1); the mock does not answer it yet (10.1). There is no jest test in this unit because no code changed: the guard is `npm run api:lint`, which checks the new example against its schema. The test that the client path is in the contract comes with 10.1.
- After this plan: tag the commit of the contract, once, as api/README.md asks: `git tag -a api-v0.3.0 -m "API contract 0.3.0" 4f7b0b5`.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass, and `npm run api:lint` passes.

#### 10.1 — The client for forgot password, and the mock in the app — done
| Unit | Location | Commits |
| --- | --- | --- |
| `forgotPassword(deps, userName, hooks)` and `FORGOT_PASSWORD_PATH`: posts the user name, takes only a 202, and returns `{ ok: true }` or the failure | src/auth/authClient.ts | 39e0582 (feat) |
| The mock inside the app answers 202 with no body for every user name of 1 to 100 characters, and the validation error of the contract for any other body | src/api/mock/mockFetch.ts, src/api/README.md | 39e0582 (feat) |
| Tests: the client (path in the contract, the example body, 202 only, 400, a retried 500, no connection, no address, onRetry) and the mock through the real client (the same answer for every scenario user name and for an unknown one) | src/auth/forgotPassword.test.ts, src/api/mock/forgotPasswordMock.test.ts | 063d4be (test) |
- Seen failing first: the two test files were run before any code and failed, because `forgotPassword` and `FORGOT_PASSWORD_PATH` did not exist (the plan stops if they pass).
- A 200 or a 204 is refused as `UNEXPECTED_RESPONSE`: the contract says 202, and a page of a proxy that answers 200 must not look like "the e-mail is on its way".
- The call is retried on a server error or a lost connection, like a sign-in (two more times). The server is to limit the e-mails for one user name (api/README.md, forgot password), so a retry does not flood a mailbox.
- The mock answers the same for every scenario user name on purpose (`locked`, `directory`, `newuser`, `broken` and the others too): the contract says that the call must not tell which accounts exist.
- What you see on a screen: nothing. No screen calls it yet (10.2).
- Not done: the mock server of tools/mock-api does not answer the path yet (10.1b); the "Forgot password?" link and its texts (10.2); the backend.
- Not verified: no device, no emulator.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 10.1b — Forgot password on the mock server — done
| Unit | Location | Commits |
| --- | --- | --- |
| `POST /api/v1/auth/forgot-password` on the mock server: 202 with no body for every user name of 1 to 100 characters, 400 VALIDATION_ERROR for any other body, 405 for another method | tools/mock-api/server.mjs, tools/mock-api/README.md | e77b171 (feat) |
| Test: the real server is started on a free port and called over HTTP (the same answer for every scenario user name and for an unknown one, 100 and 101 characters, six bad bodies, a GET) | tools/mock-api/forgotPassword.test.ts | 8281575 (test) |
- Seen failing first: the new test file was run before the server changed, and failed, because the server answered 404 for the path (the plan stops if it passes).
- The same answer for every scenario on purpose, including `slow`, `locked`, `directory` and `newuser`: the contract says that the call must not tell which accounts exist, and the answer does not wait.
- A new file, tools/mock-api/forgotPassword.test.ts, and not a change of tools/mock-api/mockApi.test.ts: that file was not read for this unit.
- What you see on a screen: nothing. No screen calls it yet (10.2). With `npm run mock:api` running and `EXPO_PUBLIC_API_MODE=api`, a POST to the path answers 202.
- Not done: the "Forgot password?" link and its texts (10.2); the backend.
- Not verified: no device, no emulator.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 10.1c — Forgot password tells a directory account and a locked account — done
| Unit | Location | Commits |
| --- | --- | --- |
| The error code `PASSWORD_NOT_RESETTABLE`: in the contract, in the list of codes of the app, and with a text in both languages | api/components/schemas/ErrorCode.yaml, src/auth/errorCodes.ts, src/i18n/locales/en.ts, src/i18n/locales/id.ts | 80ae6ad (feat) |
| `POST /api/v1/auth/forgot-password` answers 403 `ACCOUNT_LOCKED` for a locked account and 409 `PASSWORD_NOT_RESETTABLE` for a directory account; the notes for the backend and the changelog say so | api/paths/auth.forgot-password.yaml, api/README.md, api/CHANGELOG.md | 80ae6ad (feat) |
| Tests: the path file has the two answers, the client reports each one in one call and with no wait, and both languages have the new text | src/auth/forgotPassword.outcomes.test.ts | 3f038d1 (test) |
- Seen failing first: after the contract got the new code, `npx jest src/auth/errorCodes.test.ts src/auth/forgotPassword.outcomes.test.ts` failed (the app did not list the code, the path file had no 403 or 409, there was no text). The plan stops if that run passes.
- Decided with the owner: a locked account is told to contact the administrator (an administrator unlocks it in the web app), a directory account is told that its password cannot be reset here, and a Keycloak account gets the e-mail. This replaces the answer of 10.0, which was 202 for every user name. The cost: the 403 and the 409 tell anyone who asks which kind of account a user name is. An unknown user name still gets the 202 of a Keycloak account. The backend is to limit how often a user name can be asked about (api/README.md).
- The client needed no change: `callApi` already turns a 403 or a 409 with a code that the app knows into that code, and does not retry it. The new tests show that.
- The text of a locked account is the existing `ACCOUNT_LOCKED` text, which says to contact the administrator.
- The 409 example is inside the path file and not in api/components/examples: a new error example there has to be reachable from a scenario of the mock server (tools/mock-api/README.md).
- The contract is still 0.3.0 (a draft) and was changed in place. If api-v0.3.0 was already tagged and given to the backend, this is a change after the tag: tell the assistant, and the version becomes 0.4.0.
- What you see on a screen: nothing. No screen calls the client yet (10.2).
- Not done: the two mocks answer 202 for every user name until unit 10.1d, so their tests from 10.1 and 10.1b describe the old behaviour until then; the screen (10.2); the backend.
- Not verified: no device, no emulator.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass, and `npm run api:lint` passes.

#### 10.1d — The two mocks tell a directory account and a locked account — done
| Unit | Location | Commits |
| --- | --- | --- |
| A new scenario `ldap` (signs in as an operator; forgot password answers it 409), in the app and on the mock server | src/api/mock/mockScenarios.ts, tools/mock-api/scenarios.mjs | ab61df1 (feat) |
| Forgot password in the mock of the app: 202 with no body, 403 `ACCOUNT_LOCKED` for `locked`, 409 `PASSWORD_NOT_RESETTABLE` for `ldap` | src/api/mock/mockReplies.ts, src/api/mock/mockFetch.ts | ab61df1 (feat) |
| The same on the mock server | tools/mock-api/scenarios.mjs, tools/mock-api/server.mjs | ab61df1 (feat) |
| The two README tables have the new scenario, and say what forgot password answers | src/api/README.md, tools/mock-api/README.md | ab61df1 (feat) |
| Tests, written again from 10.1 and 10.1b: every scenario user name but `locked` and `ldap`, and an unknown one, get the same 202; `locked` and `ldap` (also in capitals) get their answers; 100 and 101 characters; bad bodies; a GET | src/api/mock/forgotPasswordMock.test.ts, tools/mock-api/forgotPassword.test.ts | 325f60b (test) |
- Seen failing first: the two rewritten test files were run before the code and failed (`locked` and `ldap` got a 202, and `ldap` was not a scenario). The plan stops if they pass.
- The two test files of 10.1 and 10.1b said that every user name gets a 202. That is no longer true (unit 10.1c), so they were replaced as a whole.
- The mock of the app builds the 403 from the sign-in example `accountLocked`, and the 409 from a body in the code that is the same as the example in the path file. The mock server does the same.
- What you see on a screen: nothing yet. With the mock on, forgot password for `locked` or `ldap` will show its message once the screen of unit 10.2 calls it.
- Not done: the screen (10.2); the backend.
- Not verified: no device, no emulator.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 10.2 — "Forgot password?" on the sign-in screen — done
| Unit | Location | Commits |
| --- | --- | --- |
| `forgotPassword(userName, hooks)` on the auth controller, in the auth context and in the provider: a plain call of the client, which changes no state and sends no token | src/auth/authController.ts, src/auth/authContext.ts, src/auth/AuthProvider.tsx | 89b4c8c (feat) |
| The link "Forgot password?" under the two fields of the sign-in (off while a sign-in waits), and the panel that replaces the form in the same card: a user name of its own that starts empty, "Send link" and "Back to sign in". The sign-in state is kept while the panel is open | src/screens/SignInScreen/SignInScreen.tsx, ForgotPasswordPanel.tsx, LinkButton.tsx | 89b4c8c (feat) |
| Seven texts for the panel, in both languages (`signIn.forgot...`) | src/i18n/messages.ts, src/i18n/locales/en.ts, src/i18n/locales/id.ts | 89b4c8c (feat) |
| Tests: the controller call (path, body, no token, no change of state, onRetry); the link (role, touch target, language, off while signing in); the panel (what is on it, when it can be sent, trimmed user name, no password, busy, the 202, the 409 and the 403, a server that does not answer, no connection, language, retry). The fake server of the auth tests has a `forgotPassword` route | src/auth/authController.forgotPassword.test.ts, src/screens/SignInScreen/SignInScreen.forgotPassword.test.tsx, src/auth/authTestSupport.ts | 85c022d (test) |
- Seen failing first: the two test files were run before the code and failed (the controller had no `forgotPassword`, the screen had no link). The plan stops if they pass.
- What you see on a screen: a text link "Lupa kata sandi?" (in English "Forgot password?") at the right, between the two fields and the "Masuk" button. A press replaces the form, in the same card, with the title "Lupa kata sandi", one sentence, an empty user name field, the button "Kirim tautan" and the link "Kembali ke masuk". Sending shows a blue notice for a link that was sent (or a directory account: its password cannot be reset here) and a red message for a locked account ("Contact your administrator") or a failure. With the mock on (the default in development) the user name `ldap` gives the directory answer, `locked` the locked answer, and any other name the notice that a link was sent.
- Decided with the owner: the user name of the panel is its own and starts empty (it is not filled from the sign-in field, which may hold another name); the answer for a Keycloak account says "if this account has an e-mail address", because the server answers 202 also for a name it does not know; the panel needs no new route. The texts are proposals and are in src/i18n/locales.
- `LinkButton` is a small component of this folder: it has no test of its own, and the tests of the screen cover its role, its height and its colour. A third place that needs a text link is the time to move it to src/components.
- Not verified: no device, no emulator. The panel was not looked at on a screen, in the dark theme, or with the keyboard open. The back arrow of the header and the Android back button leave the whole sign-in, not only the panel.
- Not done: the backend (it must answer the three cases of api/paths/auth.forgot-password.yaml, send the e-mail for a Keycloak account, and limit the calls for one user name); the tag of the contract (`api-v0.3.0`) is for when the contract is settled.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 7.5 — The sign-in of the PRD: a field that is left empty says that it is required — done
| Unit | Location | Commits |
| --- | --- | --- |
| A user name or a password that is left empty says "required" under its field (the field uses its existing `error`, so the border and the label turn red and a screen reader announces it); the error goes when the field has text. A Return key that cannot send marks both fields. After a good sign-in, which empties the password, nothing is said | src/screens/SignInScreen/SignInScreen.tsx | 97cdda2 (feat) |
| The two texts of the PRD, in both languages (`signIn.userNameRequired`, `signIn.passwordRequired`) | src/i18n/messages.ts, src/i18n/locales/en.ts, src/i18n/locales/id.ts | 97cdda2 (feat) |
| The reason under the title (`sign-in-reason`) is switched off: its block is commented out | src/screens/SignInScreen/SignInScreen.tsx | 97cdda2 (feat) |
| Tests: eleven new ones (nothing at first; the user name; the password; spaces only; one character is enough; the error goes and comes back; the button stays off; the language; the Return key, both and one; no error after a sign-in cleared the password), and the two tests that expected the reason now expect it not to be there | src/screens/SignInScreen/SignInScreen.test.tsx | 07259b2 (test) |
- Seen failing first: the changed and the new tests were run before the code and failed (no error under a field that was left empty, and the reason was still on the screen). The plan stops if they pass.
- Decided with the owner: the "Sign in" button stays off until both fields have text, so the "on submit" of the PRD only happens through the Return key; the lengths of the PRD (user name 3 to 30, password 6 to 50) have no error message and are not enforced. They are not capped either: `TextField` has no `maxLength` property, and a cap needs one. The password is not trimmed, the user name is, as before.
- The English texts are the ones of the PRD, "Username is required" and "Password is required". The label of the field in the app is "User name", with a space. The Indonesian texts are proposals.
- What you see on a screen: the sentence under "Masuk" ("Masuk diperlukan untuk mengirim data ke server.") is gone. A field that you leave while it is empty gets a red border, a red label and a red line under it: "Nama pengguna wajib diisi" or "Kata sandi wajib diisi" (in English "Username is required" and "Password is required"). It goes when you type. The "Masuk" button stays grey until both fields have text. The Return key on the password field with something missing shows what is missing.
- The reason is commented out and not deleted, as the owner asked. Its text `signIn.reason` is still in both languages, because the dictionary test wants every key in both.
- Not verified: no device, no emulator. Not looked at: the dark theme, the keyboard open, a small screen. The card grows by one line under a field that has an error, and the sign-in is in a scroll view. A user who taps "Forgot password?" while a field has the focus leaves that field first, so an error can be waiting when the form comes back.
- Not done: the sign-in screen of the other project ("Board Competition") has a CAPTCHA and a refresh of the token; HANA has neither, on purpose (decisions of 2026-11-27).
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 9.22 — The sign-in screen, step 1 of 3 towards the mockup: the name on two lines, a tinted photo with a band, a card over the photo — done
| Unit | Location | Commits |
| --- | --- | --- |
| The name of the app on two lines ("HANA" / "Contigency"), in the deep blue of the theme (`onPrimaryContainer`, so light blue-white in the dark theme), on the colour of the page and above the photo; it is the heading of the screen for a screen reader. The translucent block behind it is gone | src/screens/SignInScreen/SignInScreen.tsx | 0105102 (feat) |
| The photo fills its own box under the name (it was a picture hung from the top of the screen with a height limit); `SignInPhotoOverlay` lies over it: a blue tint, a fade from the colour of the page at the top, and a blue band that rises to the right. It is drawn with react-native-svg and is hidden from a screen reader | src/screens/SignInScreen/SignInPhotoOverlay.tsx | 0105102 (feat) |
| The card rises 24 over the photo, has round top corners (`radius.panel`) and no border. The heading "Masuk" inside it is removed; the reason stays commented out | src/screens/SignInScreen/SignInScreen.tsx | 0105102 (feat) |
| Tests: the new overlay (decoration, band, fade and tint colours in light and dark), and in the screen the box of the photo, the overlay with the photo and gone with it when the keyboard is open, the card over the photo with round corners and no border, the name on two lines as the one heading. Tests that looked for the title now look for the button, and the ones for the colours of the name and the card are changed | src/screens/SignInScreen/SignInPhotoOverlay.test.tsx, SignInScreen.test.tsx, SignInScreen.forgotPassword.test.tsx | a4fc9d4 (test) |
- Seen failing first: the changed and the new tests were run before the code and failed. The plan stops if they pass.
- Decided with the owner: no tagline (it stays out, as in unit 9.21), no "Masuk" heading in the card, the "Masuk" button stays off until both fields have text, and "Lupa kata sandi?" stays.
- What you see on a screen: a pale-blue page (navy in the dark theme) with "HANA / Contigency" in big deep blue letters under the language pill, then the warehouse photo with a blue wash, which comes out of the page at the top and has a blue band across it; then the card, which rises over the bottom of the photo and has round top corners and no outline. The card holds the two fields, "Lupa kata sandi?" and the grey "Masuk" button, with no title above them.
- Not changed on purpose (steps 2 and 3): the fields are still outlined boxes without the person and lock icons; the button is still the 14 dp grey one and not the tall blue one; no swooshes at the bottom; the dark page is the theme navy-black (#0B1220) and not the mockup navy; the header (the ID | EN pill and the sun and moon) is the shared one of the whole app.
- The size of the name is the `display` size of the theme (32), smaller than in the mockup; the radius is `radius.panel` (18), smaller than the mockup. Both are one number in the theme if you want them bigger. The band, the tint and the fade are numbers at the top of SignInPhotoOverlay.tsx.
- Not verified: no device, no emulator, and nobody looked at it on a screen, in either theme. How the photo is cropped (it is a 1080 x 1920 portrait photo in a wide box, so `cover` shows its middle), the height of the photo box on a small scanner screen, and whether the band looks like the mockup are for the eye. react-native-svg draws the overlay; the tests check its props, not its pixels.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 7.6a — A guide for adding a menu — done
| Unit | Location | Commits |
| --- | --- | --- |
| A guide: how a menu works, the three files of a normal case, step by step with a template of the screen file and of the registry edit, what needs more than the library (and in which order), the rules, and what Phase 9 may have added | docs/ADDING-A-MENU.md | 794ce5e (fix) |
- Why: the five other categories (APR, APR SMG, APY, BIN TO BIN, IHP) are one spec file for each screen (unit 7.6). The owner builds them from the PRD tables; this is the checklist.
- Written from the files of main at unit 7.4 (src/spec, src/modules, MenuScreen, the two dynamic routes) and from this file. It was NOT checked against the trial branch: Phase 9 added icons on the Home tiles, a hero card on a submenu, rows with an icon, a form in three cards and in two steps. Section 6 of the guide gives the git grep commands that find the places that may need an entry for a new category.
- Not read when it was written: pulpScreens.test.ts, registry.test.ts, specIntegrity.test.ts, pulpMock.ts, and the files of Phase 9. The guide says so where it matters.
- What you see on a screen: nothing. This unit adds a document.
- Not verified: that a category added by the guide works on the trial branch, on a device or on an emulator. Nobody has added a category with it yet.
- Automated checks: format check passes on the two docs. No code changed.

#### 11.0 — The core of the menu builder — done
| Unit | Location | Commits |
| --- | --- | --- |
| The draft (a category with groups and screens), the text of a screen file (the field library, a spread, or written out), of the file that holds the menu, of the entries of the PRD and of the tests of a category | src/devtools/menuBuilder/model.ts, emit.ts | d8495b7 (feat) |
| What is wrong with a draft, as errors and warnings (ids, both languages, {docId}, the checks and the fields that they send, the target of the count, the path, the loading type, who sees it, an icon) | src/devtools/menuBuilder/validate.ts | d8495b7 (feat) |
| A plan of the phase-runner for a change of the draft: it creates, rewrites and deletes the files, writes the tests first and sees them fail, writes the menu, checks, commits and records | src/devtools/menuBuilder/emitPlan.ts | d8495b7 (feat) |
| The file that the builder writes (empty now), and `mergeGenerated`, which puts a category of the builder in the place of the hand-written node with its id. The registry reads both | src/modules/generated, src/modules/registry.ts | d8495b7 (feat) |
| The entries of the PRD may have a loading type of 1 to 5, like a spec | src/modules/pulp/prdExpectations.ts | d8495b7 (feat) |
| Tests: a screen that is written out is the same screen when it is read again (the three of Pulp and two of the builder); the file of the menu, the PRD file and the test of a category; every rule of the validation; the plan for a category that is new, a screen that is rewritten or deleted, a category that is gone, a change of the menu only, and what it refuses; mergeGenerated | src/devtools/menuBuilder/*.test.ts, src/modules/generated/mergeGenerated.test.ts | b0c14f9 (test) |
- Seen failing first: the tests were run before the code and failed, because the modules did not exist (the plan stops if they pass).
- How a plan of the builder works: it needs unit 11.0 (the registry reads src/modules/generated/generatedMenus.ts), and it stops at once if the generated file is not as the page of the builder last read it. A screen of Pulp is written by hand and is not touched. A category of the builder takes the place of a "soon" node with the same id (APR, APR SMG, APY, BIN TO BIN, IHP).
- The icon of a tile on Home, and of the hero of a submenu, is the icon that is named like the id of the category (MenuScreen: isIconName(node.id)). The rows of a submenu all have the truck icon. So the builder offers the ids of the icons that exist, and warns about any other id: the tile is drawn without an icon until the developer adds one to src/components/Icon/Icon.tsx.
- The entries of the PRD that a plan writes are made from the draft, and say so in the file (the line UNCHECKED AGAINST THE PRD): the owner compares them with the PRD by hand. The record of each plan lists the files that still have the mark.
- What you see on a screen: nothing. The generated file is empty, so Home and Pulp are as before.
- Not done: the page of the builder (unit 11.1); reading the draft from the generated file; the screens of Pulp are not editable by the builder.
- Not verified: no device, no emulator. A plan of the builder has not run on this repository yet. The contract tests (pulpContract.test.ts, specIntegrity.test.ts) look at every screen in SCREENS, so the first screen that the builder writes may be stopped by them: that is what they are for.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 11.1 — The server of the menu builder page — done
| Unit | Location | Commits |
| --- | --- | --- |
| The server: `GET /__builder/token`, `GET /__builder/state`, `POST /__builder/apply-plan` and `GET /__builder/job/<id>`. It listens on 127.0.0.1 (port 8004), gives a token to the pages that it was told about (Host and Origin), writes a plan in .phase-runner/plans, and runs it with the phase-runner as a job: a dry run first, then for real | tools/menu-builder/server.mjs, handler.mjs | 9b286a9 (feat) |
| What it takes as a plan: every step is checked against lists and built again from the parts that it knows (the files of the builder only, never Pulp; the commands of the builder only; a commit after the four checks) | tools/menu-builder/validatePlan.mjs | 9b286a9 (feat) |
| The README, and `npm run builder` | tools/menu-builder/README.md, package.json | 9b286a9 (feat) |
| Tests (70): the server is started for real over a folder of its own with a runner that only writes down how it was called, and called over HTTP. Who may use it (Origin, Host, token, preflight, methods, body); the plans of the menu builder for a new category, a changed title, a deleted screen, a deleted category and a renamed group are taken; 33 kinds of plan are refused and write nothing; the plan file can be imported by the runner; a dry run, then the real run; a dry run that stops is not followed; one plan at a time; not on main; a plan file with other content; the state; a plan that takes too long; the command line | tools/menu-builder/builderServer.test.ts | 06904a9 (test) |
- Seen failing first: the test was run before the server existed and failed (the plan stops if it passes).
- Decided with the owner: the flow of the mirror app (a list, an edit form, en and id), the token protocol of the table project, and the phase-runner underneath, so that a menu change gets its tests first, the four checks and the commits, and is put back if a check stops. Each apply makes up to three commits on the branch that is checked out.
- builderHandler.ts of the table project (where its Host and Origin checks are) was not seen, only the plugin that loads it. The checks here are written for this server: the Host must be 127.0.0.1 or localhost with the port of the server, and the Origin must be on a list (http://localhost:8081 and http://127.0.0.1:8081, and `--origin`).
- The page cannot send a regular expression, so the server puts the one of the branch check itself. A plan is written with the steps as JSON.
- What you see on a screen: nothing. `npm run builder` prints where it listens and which pages may use it.
- Not done: the page (unit 11.2); deleting from the page and the preview (11.3). The server has not been used by a page yet, and has never run the real runner: the tests use a runner that only writes down how it was called.
- Not verified: the tests need `git` and run `node` on a folder in the temporary folder. A real plan through the server, on a device or on the web build, has not been tried. The runner may count some files as changes that this server does not (the server leaves out .phase-runner and says the rest): the runner has the last word.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 11.2 — The logic of the menu builder page: the draft, the check, the plan and the client — done
| Unit | Location | Commits |
| --- | --- | --- |
| `readDraft` reads the draft from the generated file (the screen of a menu node is found by its id; a file that is not as the builder writes it is refused, with the place that is wrong). The edits of the draft: add a category, a group and a screen; take out a category, a group or a screen; move one up or down; change the title of a category or a group; change a screen. Each gives the new draft or why it could not be made, and never changes the draft that came in | src/devtools/menuBuilder/draft.ts | 4258158 (feat) |
| The fields and checks of the library (`LIBRARY_FIELDS`, `LIBRARY_LOOKUPS`), `newScreen` (the fields of a loading, a scan counted against the quantity, the posting of the Pulp loadings, a loading type that no other screen has), `freeLoadingType`, the edits of the fields of a screen (add, take out, replace, move) and `setListMode` | src/devtools/menuBuilder/screenEdit.ts | 4258158 (feat) |
| `surroundingsOf`: the screens and categories that are written by hand, from the menu and the screens as the registry has them; `soonCategoryIds`: the categories that a category of the builder may take over | src/devtools/menuBuilder/surroundings.ts | 4258158 (feat) |
| `planFor`: the check of the draft (an error stops it, a warning does not) and the plan of unit 11.0 in one call, with the words of the plan maker when it cannot (a unit that is not a number, nothing to do) and a stop for a title that gives a file name that the server would refuse (no letter or digit, or cut at a dash after 40 characters). `bodyOf`: what the server takes | src/devtools/menuBuilder/planFor.ts | 4258158 (feat) |
| `createBuilderClient`: the token (asked for once, kept, asked for again once when the server does not know it), the state of the project, sending a plan, a job, and `run`, which sends a plan and looks at the job until it is over. A job that failed is an answer; only a call that did not work is an error, with words that say how to start the server | src/devtools/menuBuilder/builderClient.ts | 4258158 (feat) |
| Tests: the draft read back from what `emitGeneratedFile` writes (the same draft), every edit and every way that it can fail; the library, `newScreen` passing the check of the builder and being written out and read back as the same screen, the field edits, `setListMode` in both directions; the surroundings; `planFor` and `bodyOf`; the client against a fake that answers as the server of unit 11.1 does (the token, a refused token, a server that is not there, an answer that is not JSON or has the wrong shape, a plan, a refused plan, a job followed to its end, a job that failed, too many looks) | src/devtools/menuBuilder/*.test.ts, menuBuilder.testSupport.ts | 35ba30c (test) |
- Seen failing first: the five test files were run before the code and failed, because the modules did not exist (the plan stops if they pass).
- Why the page is split: the page of the menu builder was to be this unit. Everything under it that does not need a screen is here, where it is tested with fakes; the screen is unit 11.3 (the route /dev/menu-builder in the web build, the list, the form with the en and id tabs, the apply button), and the preview of the draft with the real MenuScreen and SpecScreen is 11.4.
- Decided with the owner (unit 11.1): the page calls the server at http://127.0.0.1:8004 from the web build at http://localhost:8081 only. The client takes `fetch` and the address as arguments, so the page gives it both and no test needs a server.
- What you see on a screen: nothing. This unit has no screen.
- Not verified: the client has not talked to the real server of unit 11.1: its tests use a fake that follows the answers of that server as they are written in tools/menu-builder/handler.mjs. The first real call will be from the page. No screen, no web build, no device.
- Open: a category of the builder has no photo above its hero card, and the hero card of MenuScreen has a negative top margin that assumes one; this has not been looked at on a screen and is not changed here.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 11.3 — The page of the menu builder, at /dev/menu-builder — done
| Unit | Location | Commits |
| --- | --- | --- |
| The state of the page as a reducer: select; add a category, a group and a screen (a new screen is right as it stands, with a loading type that nobody has, hand-written screens included); delete; move; change a title in a language, the text of success, the loading type, the list and who sees it; add a field of the library, a text field and a dropdown (the choices are typed as `A\|Morning\|Pagi; B\|Night`), take a field out or move it; the unit and the title of the plan; "applied" (what was built is the new base) and "discard". An edit that cannot be made gives a notice and leaves the draft as it was | src/devtools/menuBuilder/builderReducer.ts | b5e504c (feat) |
| The rows of the tree, the selections, where an add goes, the names that are taken, who sees a screen, and the reader of the choices of a dropdown | src/devtools/menuBuilder/treeRows.ts | b5e504c (feat) |
| What the page does with the server: looking at the project, running a plan as a check (a dry run) or an apply, following the job, and looking at the project again; and when a plan may be sent (not while one runs, not on main, not with files that are changed, not with an error in the draft) | src/devtools/menuBuilder/runControl.ts | b5e504c (feat) |
| The draft and the surroundings are read from the app (the generated menu, the registry, the icons), and the hook that holds the state, the problems, the plan and the run | src/devtools/menuBuilder/appContext.ts, useMenuBuilder.ts | b5e504c (feat) |
| The screen: the menu with move and delete, the add panel (the id of a category names its icon, and the icons that exist and are free are offered, the tiles that say "not available yet" first), the editor, the fields, and the plan with its problems, buttons and the lines of the runner | src/screens/MenuBuilderScreen/*.tsx | b5e504c (feat) |
| The route, which turns the page off outside the web build in development | src/app/dev/menu-builder.tsx | b5e504c (feat) |
| Tests: the reducer, the tree helpers and the run control (67); and the page over a fake of the server (27): what it shows, selecting and editing, fields, adding, moving, deleting, the problems, a plan that is checked and one that is applied, files that are changed, a server that is not there, the page that is off | src/devtools/menuBuilder/*.test.ts, src/screens/MenuBuilderScreen/MenuBuilderScreen.test.tsx | 752e386 (test) |
- Seen failing first: the four test files were run before the code and failed, because the modules did not exist (the plan stops if they pass).
- How to use it: `npm run builder` in one terminal, `npm run web` in another, and open http://localhost:8081/dev/menu-builder. Edit the draft, type the unit number (like 11.5) and a title, press Check (a dry run, which writes nothing), then Apply. The tree of the project must be clean and the branch must not be main.
- What you see on a screen: a page with the menu that the builder made (empty at first), an Add card, an Edit card, and a Plan card. Nothing in the app points to it: it is opened by its address.
- Decided with the owner: the dropdown field is made here with its choices typed in one line (the real TextField has no multiline); a field that was made here is changed by taking it out and adding it again, and the checks of a field (what a field asks the server) are not edited here: only the fields of the library keep theirs; who sees a screen is "everyone" or the access of Pulp (A01 and X), and any other condition that is in a file is kept and shown as custom.
- The inputs of a form that holds typed text start again from nothing through a `key`, and not through an effect that sets state: AddForm (in AddPanel, keyed by what was added and what is selected) and NewFieldForm (in FieldsPanel, keyed by the screen and the number of its fields). What is being added (the kind) and the kind of a new field stay in the panel, so that several can be added in a row. The first run of this unit was stopped by `npm run lint`: the rule react-hooks/set-state-in-effect of the project refused the effects that cleared the inputs (https://react.dev/learn/you-might-not-need-an-effect).
- Not verified: no web build was opened, no screen and no device: how the page looks, scrolls and fits is not known. The page tests ran green in this plan, but they test the page over a fake of the server, with the real Button, TextField and SelectField, and have not been tried against the real server (that is the first Apply from the page). The theme names that it uses were checked in src/theme/tokens.ts by the plan.
- Not done: the preview of the draft with the real MenuScreen and SpecScreen (unit 11.4); editing the checks of a field and the loading of a screen that is not the Pulp one; a link to the page from the app; the screens of Pulp (they are written by hand and the page does not edit them). The hero card of MenuScreen has a negative top margin that assumes a photo: a category that the builder made has none, and nobody has looked at it.
- The page is part of the app that is built, because the route is in src/app. It draws nothing outside the web build in development (`enabled` is `__DEV__` and the web), but its code is in the bundle of a release build unless Metro leaves out the code behind `__DEV__`: not checked.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 11.4 — The page of the menu builder, guided and explained — done
| Unit | Location | Commits |
| --- | --- | --- |
| The words and the small decisions behind the guide: a code name made from a title (`Loading Example` gives `loadingExample`, `APR SMG` gives `aprSmg`), the tiles of Home with the draft in them, what each of the four steps says about itself, a field in plain words, where a problem is (so that it can take the developer there), a title for the unit that fits what changed, and which loading types are taken | src/devtools/menuBuilder/guide.ts | fb726b1 (feat) |
| The page in four steps that can be opened in any order, with the step bar, Back and Next kept in view while a step scrolls, the preview beside the steps (a wide window) or under them, and a step that starts at its top | src/screens/MenuBuilderScreen/MenuBuilderScreen.tsx, StepBar.tsx | fb726b1 (feat) |
| Step 1 (the Home page with the tiles that are waiting to be built, your menu, rename, add a tile with the icons that exist, add a submenu), step 2 (add a screen; its names, what is said after saving, the loading type with which ones are taken, the list, who can open it), step 3 (the fields in words, a ready-made field, a field of your own with the choices of a dropdown shown as they are typed), step 4 (what will change, the problems with "Go there", the number and the title with a suggestion, Check and Apply with what each does) | src/screens/MenuBuilderScreen/StepMenu.tsx, StepScreens.tsx, StepFields.tsx, StepReview.tsx, AddNodeForm.tsx, ScreenSettings.tsx, FieldsEditor.tsx, OutlinePanel.tsx | fb726b1 (feat) |
| What to do when the server is not running: the command, in order, and that the design still works without it | src/screens/MenuBuilderScreen/ServerBanner.tsx | fb726b1 (feat) |
| The preview, drawn from the draft with the theme, the icons and the fields of the app: the Home page, what a tile or a submenu opens, and a screen (its cards, its fields, its list, what it posts, who sees it, what is said after saving), in English or in Indonesian | src/screens/MenuBuilderScreen/PreviewPanel.tsx, Previews.tsx | fb726b1 (feat) |
| The page reads the tiles of Home from the menu (written by hand, not available yet, or built here). `parts.tsx` has the boxes that explain (`Explain`) and the input with its help (`FieldBlock`, whose help cannot be left out) | src/devtools/menuBuilder/appContext.ts, src/screens/MenuBuilderScreen/parts.tsx | fb726b1 (feat) |
| The five panels of unit 11.3 are deleted: TreePanel, AddPanel, EditorPanel, FieldsPanel and PlanPanel are replaced by the steps | src/screens/MenuBuilderScreen | fb726b1 (feat) |
| Tests: the helpers of the guide (29), and the page (65): the first look, the server, moving between the steps, each step, the preview in each tab and each language, and the review step with Check and Apply over a fake of the server | src/devtools/menuBuilder/guide.test.ts, src/screens/MenuBuilderScreen/MenuBuilderScreen.test.tsx | 5d0cdb7 (test) |
- Seen failing first: the two test files were run before the code and failed (the plan stops if they pass).
- Why: the owner opened the page of unit 11.3 and could not tell what the menu was, what "Add" was for, or what each input did. This unit is the page again, in the manner of the page builder of the owner's table project: steps that can be skipped, a step bar and navigation that stay in view, the scroll that starts at the top of a step, identifiers made for the user, and a preview.
- What you see: a page with a title and one line of what it is for; four steps across the top, each with what is in it ("No tile yet", "2 screens", "! 1 error to fix"); a box on each step that says what it is; the Home page with each tile marked as written by hand, not available yet (tap to build it) or built here; and a preview of what operators will see, beside the steps on a wide window and under them on a narrow one. When the server is not running the page says how to start it. Back and Next are at the bottom of the window.
- Decided with the owner: the page explains itself in English and with plain words (a tile, a submenu, a screen, a field); the Indonesian name is optional and is the English one when it is empty; the code name is made from the English name and can be changed; the icons that are drawn for screens (back, check, success, error, warning, a chevron) are not offered for tiles.
- Approximate: the preview is drawn by this page from the draft, with the theme and the icons of the app and the same fields, but it is not the real MenuScreen and SpecScreen: the names of the three cards (Warehouse, Transaction, Storage), "Choose a task", Save and Cancel are the page's own words, and the layout of a tile is a guess from the code of MenuScreen. Putting the real screens in it is a later unit.
- A tile that the builder made and the draft deleted is gone from the preview of Home: the app puts the "not available yet" tile back when the plan is applied, and the page cannot tell which one it was.
- Not verified: no web build was opened with this page, so how it looks, how the wide layout is drawn, how a step scrolls, and whether a step starts at its top (the scroll view of a step has its own key, which cannot be seen from a test) are not known. The tests ran in the plan with the real testing library, and over a stand-in of React in the sandbox where the plan was made. The page has not been used with the real server.
- Not changed: the reducer, the draft, the plan maker, the client and the server of units 11.0 to 11.3, and the route.
- The first run of this unit was stopped by `npm run lint` (react/no-unescaped-entities: a straight quote in the text of a JSX element, 16 times in AddNodeForm, OutlinePanel, PreviewPanel, ServerBanner, StepMenu and StepScreens). The plan phase11.4b writes those quotes as &quot; and any apostrophe as &#39;: the text that the user sees is the same, and no test changed. Nothing of the first run was committed.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### 11.5 — The page of the menu builder as a picture that is drilled into — done
| Unit | Location | Commits |
| --- | --- | --- |
| Where the developer is, in the words of the page: Home, a tile, a folder, a submenu with its form, a tile written by hand, the review. It is not a state of its own: it is what is selected in the draft (nothing is Home, a category is a tile, a group is a folder, a screen is a form). The way from Home with a place for each crumb, one step up, the cards of what is inside a tile or a folder, one sentence for each place, how many things changed, and where a problem is in the words of the page | src/devtools/menuBuilder/navigate.ts | 37ba21b (feat) |
| Home: every tile of the app as a card (written by hand, built here, or not available yet) and a dotted tile with a plus that adds a tile; tapping a tile that says not available yet builds it (a tile of the draft takes its place, opened empty) | src/screens/MenuBuilderScreen/TileGrid.tsx, cards.tsx, MenuBuilderScreen.tsx | 37ba21b (feat) |
| A tile or a folder: a card for each submenu (it opens a form) and each folder, each with Earlier, Later and Delete, and a dotted tile that adds a submenu (a form, or a folder). A tile written by hand shows what is inside it, to be looked at | src/screens/MenuBuilderScreen/ItemGrid.tsx, AddNodeForm.tsx, appContext.ts | 37ba21b (feat) |
| A submenu: the form as the operator sees it (its cards, its fields, the list, what it posts, who can open it, what is said after saving), a field that is tapped has its settings (Earlier, Later, Remove), and a dotted bar adds a field (ready-made, a text box, or a dropdown whose choices are shown as they are typed) | src/screens/MenuBuilderScreen/FormCanvas.tsx, AddFieldPanel.tsx, Inspector.tsx | 37ba21b (feat) |
| The way from Home on top (every step can be pressed), the language of the names that are drawn, and Review and save with the number of things that changed; the server in one line, with how to start it one press away; the review as a place of its own (what will change, the problems with Go there, the number and the title of the unit, Check and Apply) | src/screens/MenuBuilderScreen/Breadcrumbs.tsx, ServerBanner.tsx, ReviewView.tsx | 37ba21b (feat) |
| The nine files of the four steps and the preview of unit 11.4 are deleted: StepBar, StepMenu, StepScreens, StepFields, StepReview, OutlinePanel, PreviewPanel, Previews and FieldsEditor | src/screens/MenuBuilderScreen | 37ba21b (feat) |
| Tests: navigate (24) and the page (62): the first look, the server, Home (every tile, a tile written by hand, building a tile, adding one, the icons), a tile (its submenus, opening, moving, deleting, adding a submenu or a folder, renaming, the language), a form (its picture, a field that is tapped, adding a field of each kind, its settings), and the review over a fake of the server | src/devtools/menuBuilder/navigate.test.ts, src/screens/MenuBuilderScreen/MenuBuilderScreen.test.tsx | 05f4b06 (test) |
- Seen failing first: the two test files were run before the code and failed (the plan stops if they pass).
- Why: the owner opened the page of unit 11.4 and said that it still did not show what was being done: it should show the tiles of the Home page with one dotted tile with a plus that adds a tile, then the submenus inside a tile with one more dotted tile that adds a submenu, then what is inside a submenu, where the fields are added. This unit is that.
- Words: a tile is a button on Home; a submenu is an entry in the list of a tile (like Loading IWI in Pulp), and tapping it opens a form; a folder is an entry that opens another list; a field is a box of the form. The review says Submenu where the check of unit 11.0 says screen.
- What you see on a screen: the way from Home on top (Home, then a tile, then a submenu), English and Indonesian, and a Review and save button with the number of changes; one sentence under it that says what the place is; then the cards. Where the settings of what is open are, they are beside the cards on a wide window and under them on a narrow one.
- A tile written by hand has no settings and no plus: what is inside it is shown from the menu (src/modules/registry.ts), so it is as true as the menu is. The forms of the screens written by hand are not drawn.
- When a tile that says not available yet is tapped, the builder takes it over at once: the draft gets a tile with its name and the page opens it, empty. An empty tile is an error of the check (it would not show), and Delete this tile puts the old one back, so a tile that was tapped by mistake is one button away from being as it was.
- A field is added to the card that it belongs to (a ready-made field knows its card, a field that is made here goes to Transaction): there is no choice of card on the page.
- Not verified: no web build was opened with this page, so how it looks, how the cards wrap, how the dotted outline is drawn, and how it scrolls are not known. The tests ran in the plan with the real testing library and over a stand-in of React in the sandbox where the plan was made. The page has not been used with the real server.
- Not changed: the reducer, the draft, the plan maker, the client and the server of units 11.0 to 11.3, guide.ts and treeRows.ts of unit 11.4, parts.tsx, ScreenSettings.tsx and the route.
- Automated checks: typecheck, lint, format check and all tests (two workers) pass.

#### Housekeeping — dead code taken out, and the app name on the sign-in screen of a phone — done
| Unit | Location | Commits |
| --- | --- | --- |
| Dead code and old files removed with no change in behaviour: gradle-build-diagnostic.log (and `*.log` is ignored), MIGRATION.md, the Expo starter text of README.md, the package @pchmn/expo-material3-theme, the leftovers of the four steps of the menu builder (the step list and status code in guide.ts, sameSelection and pathOf, replaceField and LIBRARY_LOOKUPS, the language state of the builder reducer, Explain), the colours brand and onBrand with the onBrand option of the header controls, the elevation values and the layout values nothing reads, four texts nothing shows (home.notSignedIn, form.selected, signIn.title, signIn.tagline), isForbidden; PULP_ACCESS is written once, in src/spec/userProfile.ts | src/devtools/menuBuilder, src/screens/MenuBuilderScreen, src/theme, src/i18n, src/components, src/api, src/modules, src/spec, package.json | 9fc61d6 (refactor), e7d7258 (test) |
| The app name on the sign-in screen starts below the status bar. The header sits under the status bar, but the top padding of the name left it out, so on a phone the language toggle sat on the name; on the web there is no status bar and it looked right | src/screens/SignInScreen/SignInScreen.tsx | d23a278 (fix), 899c353 (test) |
- Why: a repo-wide audit for dead code. The sign-in problem was found on the emulator while checking the cleanup; the same overlap shows with the code from before the cleanup, so the cleanup did not cause it.
- Seen failing first: the test of the status bar was run with the fix taken out and failed, then passed with it back.
- Not removed on purpose: all images in assets; the five form.preview texts (unit 7.4 says ask the owner); BaselineScreen, statusColors and resolveStatusKey, the commented-out reason block of the sign-in, reanimated, worklets and gesture-handler, setPreference and toggleLanguage, the old .phase-runner plans, and the sign-in popup code (signInPresenter, useSignInPresenter, useCancelSignInOnDismiss), each because a unit above says to keep it or it needs a decision.
- Not verified: a release build (npm run release:android) was not made, because .env.production and the upload key are not on this machine. The debug APK was built, installed and opened on the emulator Pixel_10 (the sign-in screen only; no sign-in, no other screen), and the JavaScript bundles for Android. Other screens were not checked for the same status-bar gap.
- Possible bug seen from the code, not reproduced: when the session ends during a posting, the signed-in screens are unmounted, the posting is repeated after the next sign-in and the confirmation and document number are lost, so an operator may post twice.
- Automated checks: typecheck, lint, format check and all tests pass (119 suites, 2790 tests).
