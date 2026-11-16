// One scan, as the screen shows it. The id numbers the scans of one run of the app, so that the same code twice is two entries.
export type ScanEntry = {
  readonly id: number
  readonly code: string
  // Milliseconds since 1970, as Date.now gives them.
  readonly scannedAt: number
}

// How many scans the screen keeps. They are only in memory, and are lost when the app closes: storing a scan is Phase 5.
export const MAX_RECENT_SCANS = 10

// The list with the new scan first, cut to the newest. A code that is scanned twice is two entries: what to do about a duplicate is open
// question Q4. The list that it is given is not changed.
export function addScan(
  list: readonly ScanEntry[],
  entry: ScanEntry,
  max: number = MAX_RECENT_SCANS,
): readonly ScanEntry[] {
  return [entry, ...list].slice(0, max)
}

// The time of a scan as HH:mm:ss in the local time of the device. It is written by hand and not with toLocaleTimeString, which depends on the
// language and the engine.
export function formatScanTime(milliseconds: number): string {
  const when = new Date(milliseconds)
  const two = (value: number) => String(value).padStart(2, '0')
  return two(when.getHours()) + ':' + two(when.getMinutes()) + ':' + two(when.getSeconds())
}
