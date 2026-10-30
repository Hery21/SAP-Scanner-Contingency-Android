import type { TextStyle } from 'react-native'

// A browser draws its own rectangle around a focused <input>. Inside the box of a field it is an eyesore, and the border of the box
// already turns to the primary colour when the field is focused, so the rectangle adds nothing. Only the web has it: a phone gets
// nothing. The style is cast because React Native does not type outlineStyle 'none', which react-native-web does accept.
export function browserFocusReset(os: string): TextStyle | null {
  if (os !== 'web') return null
  return { outlineStyle: 'none', outlineWidth: 0 } as unknown as TextStyle
}
