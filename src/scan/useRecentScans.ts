import { useCallback, useRef, useState } from 'react'
import { addScan, type ScanEntry } from './recentScans'

// The recent scans as state, and a function that adds one. now says what time it is: the time is read when the scan is added.
export function useRecentScans(now: () => number) {
  const [scans, setScans] = useState<readonly ScanEntry[]>([])
  const lastId = useRef(0)
  const add = useCallback(
    (code: string) => {
      lastId.current += 1
      const entry: ScanEntry = { id: lastId.current, code, scannedAt: now() }
      setScans((current) => addScan(current, entry))
    },
    [now],
  )
  return { scans, add }
}
