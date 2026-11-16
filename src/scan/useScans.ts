import { useSyncExternalStore } from 'react'
import type { ScanEntry } from './recentScans'
import { scanStore, type ScanStore } from './scanStore'

// The scans of a store, as state of a component: the component renders again when a scan is added. The store of the app unless it is given
// another (a test gives its own).
export function useScans(store: ScanStore = scanStore): readonly ScanEntry[] {
  return useSyncExternalStore(store.subscribe, store.getScans, store.getScans)
}
