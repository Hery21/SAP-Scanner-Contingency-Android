import { act, renderHook } from '@testing-library/react-native'
import { Keyboard, Platform } from 'react-native'
import { keyboardEvents, useKeyboardVisible } from './useKeyboardVisible'

const handlers = new Map<string, () => void>()
const remove = jest.fn()
let spy: jest.SpyInstance

beforeEach(() => {
  handlers.clear()
  remove.mockClear()
  spy = jest.spyOn(Keyboard, 'addListener').mockImplementation(((
    event: string,
    listener: () => void,
  ) => {
    handlers.set(event, listener)
    return { remove }
  }) as unknown as typeof Keyboard.addListener)
})
afterEach(() => spy.mockRestore())

const events = () => keyboardEvents(Platform.OS)

describe('keyboardEvents', () => {
  it('uses the events that come before the move on iOS, so that the screen changes with the keyboard', () => {
    expect(keyboardEvents('ios')).toEqual({ show: 'keyboardWillShow', hide: 'keyboardWillHide' })
  })
  it('uses the events that come after the move on Android, which has no earlier ones', () => {
    expect(keyboardEvents('android')).toEqual({ show: 'keyboardDidShow', hide: 'keyboardDidHide' })
  })
  it('uses the same events as Android elsewhere', () => {
    expect(keyboardEvents('web')).toEqual(keyboardEvents('android'))
  })
})

describe('useKeyboardVisible', () => {
  it('says that the keyboard is not there at first', () => {
    const { result } = renderHook(() => useKeyboardVisible())
    expect(result.current).toBe(false)
  })
  it('listens to the show and the hide event of the platform, and to nothing else', () => {
    renderHook(() => useKeyboardVisible())
    expect([...handlers.keys()].sort()).toEqual([events().hide, events().show].sort())
  })
  it('says that the keyboard is there when it shows, and not when it hides', () => {
    const { result } = renderHook(() => useKeyboardVisible())
    act(() => {
      handlers.get(events().show)?.()
    })
    expect(result.current).toBe(true)
    act(() => {
      handlers.get(events().hide)?.()
    })
    expect(result.current).toBe(false)
  })
  it('stops listening when the screen goes away', () => {
    const view = renderHook(() => useKeyboardVisible())
    expect(remove).not.toHaveBeenCalled()
    view.unmount()
    expect(remove).toHaveBeenCalledTimes(2)
  })
})
