import { renderHook } from '@testing-library/react-native'
import { useScanHistory } from './useScanHistory'

describe('useScanHistory', () => {
  it('says null for a code that is new', () => {
    const { result } = renderHook(() => useScanHistory())
    expect(result.current.remember('A', 1000)).toBeNull()
  })
  it('gives the time of the earlier scan when the code comes again', () => {
    const { result } = renderHook(() => useScanHistory())
    result.current.remember('A', 1000)
    expect(result.current.remember('A', 2000)).toBe(1000)
  })
  it('keeps what it remembers when the screen renders again', () => {
    const { result, rerender } = renderHook(() => useScanHistory())
    result.current.remember('A', 1000)
    rerender({})
    rerender({})
    expect(result.current.remember('A', 2000)).toBe(1000)
  })
  it('gives the same function on every render, so that it can be used where a stable function is needed', () => {
    const { result, rerender } = renderHook(() => useScanHistory())
    const first = result.current.remember
    rerender({})
    expect(result.current.remember).toBe(first)
  })
  it('gives each screen a memory of its own', () => {
    const one = renderHook(() => useScanHistory())
    const other = renderHook(() => useScanHistory())
    one.result.current.remember('A', 1000)
    expect(other.result.current.remember('A', 2000)).toBeNull()
  })
})
