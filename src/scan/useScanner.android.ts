import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'
import { BroadcastReceiver } from 'react-native-broadcast-receiver'

// The gun scanner: DataWedge sends each scan as an Android broadcast (see SCANNER_INTEGRATION.md). The action is the package of app.json plus
// ".SCAN", and the DataWedge profile on the device has to say the same.
// Kept outside the hook: calling this again registers again, and a scan could arrive twice.
BroadcastReceiver.setIntentActionConfig([
  { action: 'com.rapp.hana_contigency.SCAN', datakey: 'com.symbol.datawedge.data_string' },
])

// The library (0.6.1) never unregisters its receiver, so after a reload one scan arrives several times, a few milliseconds apart.
// The same text within this time is that echo: nobody can pull the trigger twice so fast.
const ECHO_MS = 300
let last = { text: '', at: 0 }

// Only the screen in focus hears a scan: a screen under another one (the sign-in, say) stays mounted and must not take it.
export function useScanner(onScan: (text: string) => void): void {
  useFocusEffect(
    useCallback(() => {
      // "Listner" is the library's own spelling
      const subscription = BroadcastReceiver.addEventListner(({ data }: { data: unknown }) => {
        // When the extra is missing, the library sends an object of all extras instead of a string.
        if (typeof data !== 'string' || !data) return
        const at = Date.now()
        const echo = data === last.text && at - last.at < ECHO_MS
        last = { text: data, at }
        if (!echo) onScan(data)
      })
      return () => subscription.remove()
    }, [onScan]),
  )
}
