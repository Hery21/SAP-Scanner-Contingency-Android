# HANA Contigency

Field scanner app for warehouse operators, built with Expo (React Native) and TypeScript. The plan is in `docs/PLAN.md`, and what has been done is in `docs/PROGRESS.md`.

## Get started

```bash
npm install
npx expo start
```

## Running without the backend

In development the app can run **without** the backend. `EXPO_PUBLIC_API_MODE` in `.env.development` says how:

- `mock` (the default in development): the app answers log-in and log-out by itself, from the contract examples. No server, no network, so it also works on a device that cannot reach your computer, such as a scanner. The user name picks what happens (`operator`, `admin`, `locked`, `slow`...).
- `live`: the real backend at `EXPO_PUBLIC_API_URL` (or the mock server of `npm run mock:api`).

Not set means `live`, and a release build is always `live`. After a change, restart with `npx expo start --clear`. Everything is in `src/api/README.md`.

## Building an APK

The app is built on this computer with Gradle. There is no EAS and no cloud build. The Android project in `android/` is **generated** by `expo prebuild` and
git ignores it, so a setting made inside `android/` is lost at the next `prebuild --clean`. Settings live in `app.json`, in `plugins/` and in `tools/`.

### Which build do I need?

| I want to... | Build | API | Signed with | Goes to operators? |
| --- | --- | --- | --- | --- |
| show or test the screens on the scanner, with no backend | **Demo APK** (below) | mock, built in | debug key | **No** |
| give the app to operators | **Release APK** (below) | live, always | our upload key | Yes |
| check a change on the emulator | **Demo APK, x86_64** | mock | debug key | No |

The scanner is a Zebra MC3300x (Android 11, **arm64**). An arm64 APK does not run on the x86_64 emulator, and an x86_64 APK does not run on the scanner.

### Before any build (do this every time)

1. **Stop everything that eats memory**: `npx expo start`, the emulator, and any other `node` or `java` you started. A Gradle build and a dev server do not fit
   together on this computer: the Windows page file is small, and a build dies with "insufficient memory" or "Gradle build daemon disappeared". Look at the room first:
   ```
   (Get-CimInstance Win32_OperatingSystem).FreeVirtualMemory / 1MB
   ```
   It says gigabytes of free commit. Aim for **6 or more**: builds died here at 1 or less, and the emulator alone needs about 4. Close it while you build and start it after.
2. **Open a new shell** for each kind of build. The demo variables below must not still be set when you build a release.
3. `npm run validate` must be green (typecheck, lint, format, tests). Run `npm run format` before it.
4. `git status` is clean, or you know what is in the build. A build contains your working files, not the last commit.
5. After a build that used the Gradle daemon (the demo commands below do), run `.\gradlew.bat --stop` in `android`, so the daemon (about 1 GB) does not stay in memory. `release:android` uses no daemon.

### Demo APK (mock data, no backend)

For showing and testing the screens. It is **not a release**. Log in as `operator` with any password. All the users and the test data are in
`docs/DEMO-MOCK-TEST-GUIDE.md`.

```
$env:EXPO_PUBLIC_API_MODE = "mock"
$env:EXPO_PUBLIC_DEMO_BUILD = "1"        # both are needed, one alone does nothing
npx expo prebuild --platform android --clean --no-install
cd android
$env:CMAKE_BUILD_PARALLEL_LEVEL = "2"
.\gradlew.bat :app:assembleRelease '-PreactNativeArchitectures=arm64-v8a' '-Pandroid.enableMinifyInReleaseBuilds=true' '-Pandroid.enableShrinkResourcesInReleaseBuilds=true' --max-workers=2 '-Dorg.gradle.parallel=false' '-Pkotlin.compiler.execution.strategy=in-process'
.\gradlew.bat --stop
```

The APK is `android\app\build\outputs\apk\release\app-release.apk` (about 33 MB).

- The three size flags make the APK small (arm64 only, minified, unused resources removed). The last four flags keep the memory low; leave them out on a computer with plenty.
- `prebuild --clean` takes the longest (the first build is 5 to 10 minutes, because the native code is compiled). When only the **JavaScript** changed since the last build, skip
  `prebuild` and run only the `gradlew` line: it takes 1 to 3 minutes. Keep the same two variables set.
- **For the emulator** build the same way with `'-PreactNativeArchitectures=x86_64'`, and install that APK on the emulator only.
- It has the **same package name** as the real app (`com.rapp.hana_contigency`), because the DataWedge profile of the scanner belongs to that package. So it replaces a real
  app on the device, and a real app replaces it. Android refuses an update that is signed with another key: uninstall first (the data of the app is lost).
- A release build refuses the mock on purpose (`npm run release:check` fails), so a demo APK can never go out as a release by mistake.

### Release APK (live backend)

The full steps are in `docs/release/README.md`. In short, once per computer:

1. Make the **upload key** outside the repository (`D:\Keys\hana\`) and **back it up in two places**. A lost key means the installed app cannot be updated: it has to be uninstalled, and its data goes with it.
2. Put the four `HANA_UPLOAD_*` values in `%GRADLE_USER_HOME%\gradle.properties` (this computer: `D:\gradle-cache`), with forward slashes in the path.
3. Copy `docs/release/env.production.example` to `.env.production` and write the address of the backend. It is not a secret, and git ignores the file.

Then, for each release:

```
npm run release:bump -- patch      # raises version and versionCode; the versionCode must be higher than the one on the devices
git commit -am "fix(housekeeping): raise the version"
npm run validate
npm run release:check              # says what is missing, never prints a password
npm run release:android            # check, prebuild --clean, sign, build, then size, SHA-256 and signature
```

Facts that are easy to get wrong:

- The backend is on the internal wifi over plain **http** (`http://172.20.63.27:8888`). Android blocks http by default, so `app.json` lists the host in the `withLanCleartext` plugin,
  and `release:check` fails if the address in `.env.production` is not listed there, or is not a private address (10.x, 172.16 to 172.31, 192.168.x). When the backend moves, change **both**.
- `.env.local` is for development. The release script passes the address from `.env.production` itself, so `.env.local` cannot change what is built.
- The release build is arm64 only. It is not for the emulator.
- `release:android` has no memory limits. If it dies with "insufficient memory", do "Before any build" again.

### Test it before it goes out

On the emulator (an x86_64 **demo** build) or, better, on the scanner:

1. Install: `adb install -r app-release.apk`. If it says the signature does not match, `adb uninstall com.rapp.hana_contigency` first.
2. The app opens on the log-in screen. Log in (demo: `operator`). **It must reach Home.** A crash here usually shows only in a release build, never in `npx expo start`.
3. Open a menu and a form. Scan a barcode, or type it in the scan box.
4. Log out, and log in again.
5. For a release: the version (`adb shell dumpsys package com.rapp.hana_contigency | Select-String version`), and no development tools on screen.

If the app closes by itself, the reason is in the crash log, and the first lines say it:

```
adb logcat -d -b crash
```

On the scanner you have no USB cable: turn on Developer options, then Wireless debugging, on the scanner and use `adb pair` and `adb connect` from a computer on the same wifi.

### Put a demo APK on GitHub, so the scanner can download it

The scanner downloads the file from GitHub and installs it by tapping it ("install unknown apps" must be allowed for the browser or file app).

```
copy android\app\build\outputs\apk\release\app-release.apk app-release.apk
git add app-release.apk
git commit -m "feat(housekeeping): update the demo test apk"
git push origin2 <branch>
```

The file in the root is `app-release.apk`, always the **demo** build. Keep the name, so there is one file to download. Every APK adds about 33 MB to the history, so do not push one for each small change.
A private repository needs a GitHub login on the scanner. A real release does not go through the repository: keep it with its SHA-256 (see `docs/release/README.md`, "How the APK reaches the devices").

### Before you hand an APK to anyone

- [ ] `npm run validate` is green, and the APK was built after the last change (compare the time of the file with your last edit).
- [ ] Right kind: **demo** for a test, **release** for operators. A demo APK looks like the real app, because it has no banner.
- [ ] The CPU matches the device: arm64 for the scanner, x86_64 for the emulator.
- [ ] Release only: `release:check` was OK, the `versionCode` is higher than on the devices, and the signature is **not** the debug key (`release:android` stops if it is).
- [ ] Release only: the address in `.env.production` is the real backend, and it is listed in `app.json`.
- [ ] Opened on a device or the emulator, **logged in and reached Home**.
- [ ] The DataWedge profile of `SCANNER_INTEGRATION.md` is on the scanner, or the trigger does nothing (typing in the scan box still works).
- [ ] No secret was put in the app. Anything in `EXPO_PUBLIC_*` is readable by anyone who opens the APK. The upload key and its passwords stay outside the repository.
- [ ] The SHA-256 of the file is written down (`Get-FileHash app-release.apk`), so the file on the scanner can be compared with it.

### When something goes wrong

| What you see | What to do |
| --- | --- |
| "insufficient memory", "Gradle build daemon disappeared", cmake or the JVM crashes | The computer ran out of memory. Close `expo start`, the emulator and big programs, run `.\gradlew.bat --stop`, check the free memory (above) and build again. |
| The emulator will not start ("Needed: 4096 MB") | Not enough free memory. Stop Gradle (`--stop`) and other programs, then start it. |
| "couldn't find DSO libreactnative.so" on the emulator | The APK is arm64 and the emulator is x86_64. Build it with `-PreactNativeArchitectures=x86_64`. |
| "App not installed", or "signatures do not match" | The device has the app signed with another key. Uninstall it first. |
| The app closes after log in, only in a release build | Read `adb logcat -d -b crash`. The line `addViewAt: failed to insert view ... already has a parent` was caused by a field whose `opacity` changes (fixed with `collapsable={false}` on the box in `TextField`). Look for the same pattern in a new component. |
| Log in says "Alamat server belum diatur" | The API address is missing or is the placeholder. A demo build needs **both** variables; a release needs `.env.production`. |
| Log in says the server is too slow | The backend cannot be reached from that network. Open its address in the browser of the device. |
| `release:check` says FAIL | Each line says what to do. |
| "Filename longer than 260 characters", or a certificate error in Gradle | See "When something goes wrong" in `docs/release/README.md`. |
