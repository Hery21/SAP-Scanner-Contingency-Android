# Releasing the Android app

The whole way from a committed app to an APK in the hands of an operator. It is all local: no EAS and no cloud build. The scripts are in `tools/release`,
and the sections below say when to run which.

## What a release build is

| | Development build | Release build |
| --- | --- | --- |
| JavaScript | loaded from Metro on your computer | inside the APK |
| API | mock or live, http allowed | **always live**, https, or http to a private network address that `app.json` lists |
| The development tools card on the Data tab | shown | hidden |
| Signed with | the debug key | **our upload key** |
| versionCode | any | must be **higher** than the one on the devices |

## Step 1: once per computer

### 1. The upload key

Make it in a folder **outside** this repository, for example `D:\Keys\hana\` (PowerShell). `keytool` comes with the JDK (Java 17):

```
keytool -genkeypair -v -storetype PKCS12 -keystore D:\Keys\hana\hana-upload.keystore -alias hana-upload -keyalg RSA -keysize 2048 -validity 10000
```

It asks for two passwords and for the name of the organisation. At the last question write `yes`: the default is no.

**Back the key up now**: two copies in two places (the password manager of the team, a locked share), with its two passwords. If the key is lost, an APK
signed with another key cannot update the app that is installed: the old app has to be uninstalled first, and that deletes its data. Once scans are
stored on the device (Phase 5), that means the scans that were not sent.

### 2. Tell Gradle where it is

Create `%USERPROFILE%\.gradle\gradle.properties`, or add to it. It is in your user folder, not in the repository, so nothing secret is committed:

```
HANA_UPLOAD_STORE_FILE=D:/Keys/hana/hana-upload.keystore
HANA_UPLOAD_STORE_PASSWORD=the-password-of-the-keystore
HANA_UPLOAD_KEY_ALIAS=hana-upload
HANA_UPLOAD_KEY_PASSWORD=the-password-of-the-key
```

Write the path with **forward slashes**. In a properties file a backslash is an escape, and `D:\Keys` is read as `D:Keys`. If your Gradle user home is
somewhere else, set `GRADLE_USER_HOME` and the check looks there.

### 3. The address of the backend

Copy `docs/release/env.production.example` to `.env.production` in the root of the repository, and write the real https address in it. A release build
refuses http, and it ignores the API mode: it is always live. The file holds no secret, only a public address, and git ignores it, so every computer that
builds a release needs its own copy.

## Step 2: each release

```
npm run release:bump -- patch
git commit -am "fix(housekeeping): raise the version"
npm run validate
npm run release:check
npm run release:android
```

- `npm run release:bump -- patch` raises the version in `app.json` and `package.json`, and the `versionCode` by one. Use `minor`, `major`, or a full
  version such as `1.2.0`. The `versionCode` must go up with every APK that reaches a device: Android refuses to install a lower or an equal one over
  the app that is there.
- `npm run release:check` looks at everything that a release needs, and says what is missing. It never prints a password.
- `npm run release:android` does the check again, then generates the Android project (`expo prebuild --clean`), adds the release signing to it, builds
  (`gradlew :app:assembleRelease`, started inside `android`), and then prints the size and the SHA-256 of the APK and looks at its signature. The APK is built for `arm64-v8a` only (the Zebra MC3300x) and is minified, so it does not install on a 32-bit device or an x86 emulator. It stops when
  the APK is signed with the **debug** key. **Stop `npx expo start` first.** It takes a few minutes.

The APK is `android\app\build\outputs\apk\release\app-release.apk`. Copy it to a name that says what it is, for example `hana-contigency-1.0.1-2.apk`
(version, then versionCode), keep the SHA-256 with it, and tag the commit:

```
git tag -a v1.0.1 -m "Release 1.0.1 (versionCode 2)"
```

## Step 3: look at it before it goes out

On one device, the scanner if you have it:

1. Install it: `adb install -r hana-contigency-1.0.1-2.apk`. The `-r` replaces the app and keeps its data.
2. Open the Data tab. There must be **no** development tools card.
3. Log in. It must reach the real backend.
4. Scan a barcode. It appears, and the device gives its short vibration.
5. Look at the version: `adb shell dumpsys package com.rapp.hana_contigency | Select-String version` must show the version and the versionCode that you built.

## A demo APK, to show the app with no backend

For showing users how the app looks and feels on the scanner: the log-in, the menus, the forms and the scanning, with the made-up data of the mock. It is **not a release**
and never goes to operators.

A normal release is always live. A demo build is the one exception, and only when **both** variables are set in the shell of the build (a variable in the shell beats every
`.env` file, so `.env.local` does not matter):

```
$env:EXPO_PUBLIC_API_MODE = "mock"
$env:EXPO_PUBLIC_DEMO_BUILD = "1"
npx expo prebuild --platform android --clean --no-install
cd android
.\gradlew.bat :app:assembleRelease --no-daemon '-PreactNativeArchitectures=arm64-v8a' '-Pandroid.enableMinifyInReleaseBuilds=true' '-Pandroid.enableShrinkResourcesInReleaseBuilds=true'
```

The APK is `android\app\build\outputs\apk\release\app-release.apk`. Open a new shell for the next real release, so the two variables are gone.

- There is no banner on the screens, so a demo APK looks like the real app. Keep it away from operators. Log in with the mock users of `src/api/README.md` (`operator`, any password). The mock IWIs are `17` and `18`, the material `1000234`, the batches `B001` to `B200`.
- It is signed with the **debug** key and has the **same package name** as the real app, because the scanner action is `com.rapp.hana_contigency.SCAN` and the DataWedge profile belongs to that package. So it cannot be installed over a real app: uninstall the real app first (its data is lost), or use a device that has none.
- The DataWedge profile of SCANNER_INTEGRATION.md must be on the device, or the trigger does nothing. Scanning by typing in the field works without it.
- `npm run release:check` and `npm run release:android` are not used, and they refuse a mock build on purpose.

## How the APK reaches the devices

This is the one decision that is open. The ways, from the simplest:

| Way | Good for | What to know |
| --- | --- | --- |
| USB and `adb install -r` | the first devices, a test | USB debugging on the device. One device at a time. |
| A shared link or file share, and the operator taps the APK | tens of devices, no device management | Each device must allow "install unknown apps" for the app that opens the file. Updates are by hand. |
| The mobile device management of the company (for example Zebra StageNow, SOTI or Intune) | many devices, updates pushed | Upload the APK and assign it to the group. Which one the company uses is not known yet. |
| Google Play, internal testing | not used now | Needs an Android App Bundle (`.aab`), and the project builds an APK. |

An update must have the **same package name**, the **same key** and a **higher versionCode**. The data of the app is kept.

## When something goes wrong

| What you see | What to do |
| --- | --- |
| `release:check` says FAIL | Each line says what to do. Fix it and run it again. |
| "SigningConfig 'release' is missing required property" | The four `HANA_UPLOAD_*` values are not all set, or Gradle does not read the file. Run `npm run release:check`. |
| "The APK is signed with the DEBUG key" | The upload key was not used. Do not hand the APK out. Run `npm run release:check`. |
| `patch-signing` says the template has changed | Expo changed the `build.gradle` that it generates. Nothing was patched, and **no release must be built**. Send the message. `npm run release:sign` runs the patch by itself after a `prebuild`. |
| "Filename longer than 260 characters" | The path of the project is too long for Windows. Build from a short path (Phase 0.5). |
| Gradle cannot download (a certificate error) | The Netskope root certificate must be in the truststore of the JDK that Gradle uses (Phase 0.5). Never switch TLS verification off. |
| The app cannot reach the backend | The address in `.env.production` was not the real one, or the backend is not reachable from that network. `npm run release:check` looks at the address, and the app shows the error that it got. |
