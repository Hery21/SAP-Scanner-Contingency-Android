import { act, renderHook } from '@testing-library/react-native'
import type { TextInput } from 'react-native'
import { useFocusWhenScreenFocused } from './useFocusWhenScreenFocused'

// The navigation is faked: the hook of the router only keeps the effect it was given, and a test runs it, as the router does when the screen
// comes into focus.
const mockFocusEffects: (() => unknown)[] = []
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => unknown) => {
    mockFocusEffects.push(effect)
  },
}))

beforeEach(() => {
  mockFocusEffects.length = 0
})

const comeIntoFocus = () => {
  act(() => {
    mockFocusEffects[mockFocusEffects.length - 1]?.()
  })
}

// All that the hook asks of the field is that it can be focused.
const fieldWith = (focus: () => void) => ({ focus }) as unknown as TextInput

describe('useFocusWhenScreenFocused', () => {
  it('gives a reference that is empty at first, and asks the router for an effect', () => {
    const { result } = renderHook(() => useFocusWhenScreenFocused())
    expect(result.current.current).toBeNull()
    expect(mockFocusEffects.length).toBeGreaterThan(0)
  })
  it('focuses nothing until the screen comes into focus, also when it renders again with the field in place', () => {
    const focus = jest.fn()
    const { result, rerender } = renderHook(() => useFocusWhenScreenFocused())
    result.current.current = fieldWith(focus)
    rerender({})
    rerender({})
    expect(focus).not.toHaveBeenCalled()
  })
  it('focuses the field that is in the reference when the screen comes into focus', () => {
    const focus = jest.fn()
    const { result } = renderHook(() => useFocusWhenScreenFocused())
    result.current.current = fieldWith(focus)
    comeIntoFocus()
    expect(focus).toHaveBeenCalledTimes(1)
  })
  it('focuses it again each time the screen comes into focus again', () => {
    const focus = jest.fn()
    const { result } = renderHook(() => useFocusWhenScreenFocused())
    result.current.current = fieldWith(focus)
    comeIntoFocus()
    comeIntoFocus()
    expect(focus).toHaveBeenCalledTimes(2)
  })
  it('focuses the field that is there at that moment, and not the one that was there when the hook ran', () => {
    const first = jest.fn()
    const second = jest.fn()
    const { result } = renderHook(() => useFocusWhenScreenFocused())
    result.current.current = fieldWith(first)
    comeIntoFocus()
    result.current.current = fieldWith(second)
    comeIntoFocus()
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })
  it('does nothing, and does not throw, when there is no field yet', () => {
    renderHook(() => useFocusWhenScreenFocused())
    expect(() => comeIntoFocus()).not.toThrow()
  })
  it('gives the same reference and the same effect on every render, so that the router does not run the effect again', () => {
    const { result, rerender } = renderHook(() => useFocusWhenScreenFocused())
    const reference = result.current
    const effect = mockFocusEffects[mockFocusEffects.length - 1]
    rerender({})
    rerender({})
    expect(result.current).toBe(reference)
    expect(mockFocusEffects[mockFocusEffects.length - 1]).toBe(effect)
  })
  it('gives each screen a reference of its own', () => {
    const one = renderHook(() => useFocusWhenScreenFocused())
    const other = renderHook(() => useFocusWhenScreenFocused())
    expect(one.result.current).not.toBe(other.result.current)
  })
})
