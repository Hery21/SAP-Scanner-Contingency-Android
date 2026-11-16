import { act, renderHook } from '@testing-library/react-native'
import { createScanStore } from './scanStore'
import { useScans } from './useScans'

describe('useScans', () => {
  it('has no scans when the store has none', () => {
    const { result } = renderHook(() => useScans(createScanStore()))
    expect(result.current).toEqual([])
  })
  it('has the scans that the store already holds', () => {
    const store = createScanStore()
    store.add('A', 1)
    const { result } = renderHook(() => useScans(store))
    expect(result.current.map((scan) => scan.code)).toEqual(['A'])
  })
  it('follows the store: a scan that is added shows up, newest first', () => {
    const store = createScanStore()
    const { result } = renderHook(() => useScans(store))
    act(() => {
      store.add('A', 1)
    })
    act(() => {
      store.add('B', 2)
    })
    expect(result.current.map((scan) => scan.code)).toEqual(['B', 'A'])
  })
  it('stops following the store when the screen goes away', () => {
    const store = createScanStore()
    const unsubscribe = jest.fn()
    const subscribe = jest.fn((listener: () => void) => {
      const stop = store.subscribe(listener)
      return () => {
        unsubscribe()
        stop()
      }
    })
    const { unmount } = renderHook(() => useScans({ ...store, subscribe }))
    expect(unsubscribe).not.toHaveBeenCalled()
    unmount()
    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })
  it('uses the store of the app when it is given none', () => {
    const { result } = renderHook(() => useScans())
    expect(Array.isArray(result.current)).toBe(true)
  })
})
