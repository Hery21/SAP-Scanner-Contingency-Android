import { addScan, type ScanEntry } from './recentScans'

// How many scans the store keeps: a shift, and not so many that a phone slows down. It is only in memory, and is lost when the app closes.
// Phase 5 stores the scans on the device and replaces this.
export const MAX_STORED_SCANS = 200

export type ScanStore = {
  // The scans, newest first. The same list is given again until a scan is added, which is what a screen needs to know that nothing changed.
  getScans(): readonly ScanEntry[]
  add(code: string, scannedAt: number): void
  // Tells the listener after each scan that is added. Returns the function that stops it.
  subscribe(listener: () => void): () => void
}

// Every scan of this run of the app, newest first. A scan keeps its number, and a number is never used twice, also after the oldest scans were
// forgotten. The same code scanned twice is two scans.
export function createScanStore(max: number = MAX_STORED_SCANS): ScanStore {
  let scans: readonly ScanEntry[] = []
  let lastId = 0
  const listeners = new Set<() => void>()
  return {
    getScans: () => scans,
    add(code, scannedAt) {
      lastId += 1
      scans = addScan(scans, { id: lastId, code, scannedAt }, max)
      for (const listener of [...listeners]) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

// The store of the app. The scan screen puts each scan into it, and the Data tab shows it.
export const scanStore = createScanStore()
