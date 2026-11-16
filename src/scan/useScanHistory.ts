import { useCallback, useRef } from 'react'
import { rememberScan } from './scanHistory'

// The history of one screen, and a function that asks it about a scan. The history is kept in a ref: it is not shown, so a change to it must
// not render the screen again. The function does not change between renders. The ref is made here and not taken as a parameter, so that the
// React Compiler knows that it is a ref (the same reason as in useFocusWhenScreenFocused).
export function useScanHistory() {
  const history = useRef(new Map<string, number>())
  const remember = useCallback(
    (code: string, now: number): number | null => rememberScan(history.current, code, now),
    [],
  )
  return { remember }
}
