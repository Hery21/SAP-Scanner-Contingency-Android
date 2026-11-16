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

## What is not done

| Not done | Why | Where it is decided |
| --- | --- | --- |
| The same code scanned twice is two scans | Whether that is allowed, and what to do about it, is not decided | Open question Q4 in docs/PLAN.md |
| The scans are only in memory | A scan has to be stored on the device before anything is sent | Phase 5 |
| No vibration or sound | The scanner beeps by itself. Vibration needs the VIBRATE permission in the manifest | A later unit, with app.json |
| The camera is not used | The scanner is hardware. expo-camera is still installed | A later unit removes it |
| Intent output | The wedge needs no native code | If a device handles the wedge badly |

## Trying it on a device

1. Open the scan tab. The line under the field says it is ready, and the dot is green.
2. Scan a barcode. The code appears as the last scan, with the time.
3. If nothing happens, check in this order: the scanner is set to the keyboard wedge with an Enter after each code; the dot is green (tap the
   field if not); the scan tab is the one that is open.
4. If the code appears but is wrong, look for a prefix or a suffix in the scanner settings.
