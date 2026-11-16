import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, type RefObject } from 'react'
import type { TextInput } from 'react-native'

// Makes the reference of the scan field, and focuses the field each time the screen comes into focus. A tab stays mounted when another tab is
// opened, so the field has to be focused again when the tab is opened again: a scanner types into whatever has the focus. It runs when the
// screen is focused and not after a delay. If the field is not focused when the tab opens on the device, a short delay here is the fix.
//
// The reference is made here and returned, and it is not taken as a parameter. The React Compiler knows that a value from useRef is a reference,
// so the empty list of dependencies is complete. A reference that comes in as a parameter looks like an ordinary object to it: it infers
// field.current as the dependency, the list says something else, and the lint rule react-hooks/preserve-manual-memoization stops the build.
export function useFocusWhenScreenFocused(): RefObject<TextInput | null> {
  const fieldRef = useRef<TextInput>(null)
  useFocusEffect(
    useCallback(() => {
      fieldRef.current?.focus()
    }, []),
  )
  return fieldRef
}
