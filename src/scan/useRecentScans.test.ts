import { act, renderHook } from '@testing-library/react-native'
import { MAX_RECENT_SCANS } from './recentScans'
import { useRecentScans } from './useRecentScans'

const now = () => 1000

describe('useRecentScans', () => {
  it('has no scan at first', () => {
    const { result } = renderHook(() => useRecentScans(now))
    expect(result.current.scans).toEqual([])
  })
  it('adds a scan with the code, the time of the moment and a number', () => {
    const { result } = renderHook(() => useRecentScans(now))
    act(() => result.current.add('A'))
    expect(result.current.scans).toEqual([{ id: 1, code: 'A', scannedAt: 1000 }])
  })
  it('numbers each scan, so that the same code twice is two scans', () => {
    const { result } = renderHook(() => useRecentScans(now))
    act(() => result.current.add('A'))
    act(() => result.current.add('A'))
    expect(result.current.scans.map((scan) => scan.id)).toEqual([2, 1])
  })
  it('puts the newest scan first', () => {
    const { result } = renderHook(() => useRecentScans(now))
    act(() => result.current.add('A'))
    act(() => result.current.add('B'))
    expect(result.current.scans.map((scan) => scan.code)).toEqual(['B', 'A'])
  })
  it('reads the time when the scan is added, not when the hook was made', () => {
    let clock = 1000
    const { result } = renderHook(() => useRecentScans(() => clock))
    clock = 5000
    act(() => result.current.add('A'))
    expect(result.current.scans[0]?.scannedAt).toBe(5000)
  })
  it('keeps only the last scans, as many as the list allows', () => {
    const { result } = renderHook(() => useRecentScans(now))
    for (let n = 1; n <= MAX_RECENT_SCANS + 3; n += 1) act(() => result.current.add('C' + n))
    expect(result.current.scans).toHaveLength(MAX_RECENT_SCANS)
    expect(result.current.scans[0]?.code).toBe('C' + (MAX_RECENT_SCANS + 3))
  })
  it('gives the same add function on every render, so that it can be a dependency', () => {
    const { result, rerender } = renderHook(() => useRecentScans(now))
    const first = result.current.add
    act(() => result.current.add('A'))
    rerender({})
    expect(result.current.add).toBe(first)
  })
})
