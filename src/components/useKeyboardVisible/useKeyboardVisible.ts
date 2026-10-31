import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'

// The keyboard events of a platform. iOS says that the keyboard is about to move (Will), so that the screen can change with it.
// Android has only the events that come after the move (Did). The web has no keyboard events, and gets the Android names.
export function keyboardEvents(os: string) {
  return os === 'ios'
    ? ({ show: 'keyboardWillShow', hide: 'keyboardWillHide' } as const)
    : ({ show: 'keyboardDidShow', hide: 'keyboardDidHide' } as const)
}

// True while the software keyboard is open. The sign-in screen hides its illustration with it, so that the fields stay in view.
export function useKeyboardVisible(): boolean {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const events = keyboardEvents(Platform.OS)
    const show = Keyboard.addListener(events.show, () => setVisible(true))
    const hide = Keyboard.addListener(events.hide, () => setVisible(false))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return visible
}
