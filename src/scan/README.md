# Scanning

The app reads a **dedicated hardware scanner** on Android. The scanner is a part of the device: its own software reads the barcode, and then it has
to hand the text to our app. There are two usual ways to do that, and the app uses the first.

| | Keyboard wedge (used) | Android intent (not used) |
| --- | --- | --- |
| What the scanner does | Types the code into the field that has the focus, and presses Enter | Sends a broadcast with the code in it |
| What the app needs | A text field that has the focus | A native receiver, and a development build |
| Native code | None | Yes |
| Depends on the vendor | The setting that turns it on | The action name and the extras, which differ by vendor |

It is the same on every device and it can be tried without a scanner: type a code with the keyboard of a computer and press Enter, on the web or
on the emulator.

## What the scanner has to be set to

The setting is on the scanner, not in the app. Check the manual of the model, because the names of the menus differ by model and software version.

- **Output: keyboard wedge** (the scanner software types the code, as keystrokes or as text, into the focused field).
- **A key after each code: Enter** (a carriage return). The app takes the code when Enter comes. Without it the code stays in the field and
  nothing is taken. A Tab is not the same: it moves the focus away.
- **No prefix.** A prefix is typed in front of the code and becomes part of it.
- Intent output is not needed. If the scanner is set to it, the app gets nothing.

What the vendors write about it:

- Zebra: DataWedge has a Keystroke Output plug-in that sends the data "as a series of keystrokes, emulating the actions of a user pressing the
  keys" (https://techdocs.zebra.com/datawedge/8-0/guide/output/).
- Honeywell: Data Processing Settings has a wedge method, Normal or Keyboard, and a suffix
  (https://sps-support.honeywell.com/s/article/Android-Data-Processing-Settings-Wedge-Method).

## How the app takes a scan

- The scan tab has one text field. It is focused when the tab opens (`useFocusWhenScreenFocused`), and it stays focused after each Enter.
- The soft keyboard is hidden on it (`showSoftInputOnFocus={false}`). It is not a field for a person to type in. A person who needs to type
  a code has the keyboard of a computer on the web and the emulator.
- A line under the field says whether the field has the focus. If it does not, a scan goes nowhere: **tap the field**. This happens when
  something else took the focus.
- On Enter the app cleans the code (`cleanScan`): the white space and control characters at its two ends are removed. What is **inside** the
  code is never touched, because a code can hold a control character on purpose (the group separator of a GS1 barcode).
- The screen shows the last scan and the ones before it, ten in all, newest first.

## Duplicates

The same barcode **can be scanned twice**. A repeated code is not refused: it is taken like any other scan, it is added to the list, and it
gives its short vibration. A **pop-up warns** that the code was scanned before. It shows the code and the time of the earlier scan, says
that the scan was added as well, and has one button (**Mengerti** or **Got it**). The scan field gets the focus back when it is closed.

- A code counts as scanned before if it was scanned **in this run of the app**, also when it has left the list of the last ten scans.
  The memory is lost when the app closes. Storing scans, and what a duplicate is across days, is Phase 5.
- Codes are compared exactly as `cleanScan` leaves them. `ab` and `AB`, `007` and `7` are different codes.
- The pop-up stays open until its button is pressed, or the back button of Android is. A press next to it does not close it, and another scan
  that comes in meanwhile does not close it either.
- The scan field has no focus while the pop-up is open, so a code that the scanner types then goes nowhere. Close the pop-up first.
- The code is in `src/scan/scanHistory.ts` (the rule), `useScanHistory.ts` (the memory of the screen) and
  `src/components/DuplicateScanDialog` (the pop-up).
## The Data tab

The first tab shows the scans as **cards**, newest first: the code and the time of each. Every scan that is taken goes into one store for the app
(`src/scan/scanStore.ts`), and the list follows it. The same code scanned twice is two cards.

- The store keeps the last 200 scans, **in memory**. They are lost when the app closes, and the list says so. Storing them on the device is Phase 5.
- The scan tab still shows its own last ten. The store is a second place for the scans, and Phase 5 makes it the only one.
- There is no loading state and no error state yet, because the scans are in memory: nothing loads and nothing fails. They come with storage.
- A card cannot be opened yet. What a scan record holds is open question Q4, so there is nothing more to show.
- The list is `src/components/ScanCardList` and the card `src/components/ScanCard`.
## Feedback

- Each scan that is taken gives **one short vibration** (60 ms, `SCAN_PULSE_MS` in `scanFeedback.ts`). The scanner beeps by itself, so the
  vibration is for a place where a beep is not heard. An Enter with nothing before it is not a scan, and gives nothing.
- A device that cannot vibrate is ignored. The vibration can never stop a scan.
- It needs the permission `android.permission.VIBRATE`, which is listed in `app.json` under `android.permissions`. React Native says that
  Android apps should request it in the manifest (https://reactnative.dev/docs/vibration). **Without it Android throws on the native side, which
  JavaScript cannot catch, and the app closes** on the first scan. `src/config/nativeConfig/nativeConfig.test.ts` keeps the permission and the
  vibration together.
- There is no switch to turn the vibration off yet.

## The camera

The camera is not used, and `expo-camera` was removed in unit 3.1. Its plugin was what asked Android for the camera and the microphone
(Expo's permissions guide names it as the source of the audio recording permission), so the app asks for neither now.

## After a change to app.json or to a native package

The native project is generated from `app.json`, and a change to it only reaches a device after a rebuild. Stop `npx expo start` first, and
build from the short path as in Phase 0.5:

```
npx expo prebuild --platform android --clean --no-install
cd android
.\gradlew.bat :app:assembleDebug --no-daemon --stacktrace
cd ..
```

Gradle takes the folder that you are in as the project, so it has to be run **from inside `android`**. Run from the project root it stops with
"Directory ... does not contain a Gradle build".

Then look at the permissions of the manifest that was generated (the manifest is made by `prebuild`, so this can be done before the build):

```
Select-String -Path android\app\src\main\AndroidManifest.xml -Pattern "uses-permission" | ForEach-Object { $_.Line.Trim() }
```

It must have `INTERNET` and `VIBRATE`, and it must have neither `CAMERA` nor `RECORD_AUDIO`. If `INTERNET` is missing, the app cannot reach
the backend in a release build: Expo's guide does not say for SDK 57 whether listing `android.permissions` keeps the default ones, so look.

## What is not done

| Not done | Why | Where it is decided |
| --- | --- | --- |
| What a duplicate is across days | Only the codes of this run of the app are remembered. A code scanned yesterday is not known until scans are stored | Phase 5 |
| The scans are only in memory | A scan has to be stored on the device before anything is sent | Phase 5 |
| No sound of its own, and no pulse for a rejected scan | The scanner beeps by itself | When someone asks |
| No switch for the vibration | Not asked for | Settings could get one |
| Intent output | The wedge needs no native code | If a device handles the wedge badly |

## Trying it on a device

1. Open the scan tab. The line under the field says it is ready, and the dot is green.
2. Scan a barcode. The code appears as the last scan, with the time, and the device gives a short pulse.
3. If nothing happens, check in this order: the scanner is set to the keyboard wedge with an Enter after each code; the dot is green (tap the
   field if not); the scan tab is the one that is open.
4. If the code appears but is wrong, look for a prefix or a suffix in the scanner settings.
5. If the code appears but there is no pulse, the device may have no vibrator, or the build is older than unit 3.1: rebuild as above.
