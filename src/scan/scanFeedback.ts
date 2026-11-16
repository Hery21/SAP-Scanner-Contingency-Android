import { Vibration } from 'react-native'

// How long the pulse is, in milliseconds: a tick that says a scan was taken, not a buzz. React Native uses the number as the length on Android.
// iOS ignores it (its vibration is fixed at about 400 ms), and iOS is not a target.
export const SCAN_PULSE_MS = 60

export type Vibrate = (milliseconds: number) => void

const deviceVibrate: Vibrate = (milliseconds) => Vibration.vibrate(milliseconds)

// What the device does when a scan is taken: one short pulse. The scanner beeps by itself, so this is for a place where a beep is not heard.
// It can never stop a scan: a device that cannot vibrate, or a failure of the vibration, is ignored. It needs android.permission.VIBRATE in
// the manifest (app.json, android.permissions). Without it Android throws on the native side, which a try here cannot catch, and the app
// closes. nativeConfig.test.ts keeps the permission and the use together.
export function createScanFeedback(vibrate: Vibrate = deviceVibrate): () => void {
  return function scanFeedback(): void {
    try {
      vibrate(SCAN_PULSE_MS)
    } catch {
      // Feedback is a nicety. It must never stop a scan.
    }
  }
}

export const scanFeedback = createScanFeedback()
