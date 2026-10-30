// Helpers for the component tests only. Nothing in the app imports this file.
import type { PropsWithChildren } from 'react'
import { Pressable, StyleSheet, Text, type TextStyle, type ViewStyle } from 'react-native'
import { ThemeProvider } from '../theme/ThemeProvider'
import { useAppTheme } from '../theme/useAppTheme'

export function Themed({ children }: PropsWithChildren) {
  return <ThemeProvider>{children}</ThemeProvider>
}

// Flips the theme that is on screen, to prove that a component follows both colour schemes.
export const TOGGLE_THEME = 'toggle theme'

export function ThemeToggle() {
  const { toggleTheme } = useAppTheme()
  return (
    <Pressable onPress={() => toggleTheme()}>
      <Text>{TOGGLE_THEME}</Text>
    </Pressable>
  )
}

// A rendered element from the testing library. Only its props are used.
type Rendered = { props: object }

type A11yProps = {
  style?: unknown
  accessibilityState?: { disabled?: boolean; checked?: boolean | 'mixed'; busy?: boolean }
  'aria-disabled'?: boolean
  'aria-checked'?: boolean | 'mixed'
  'aria-busy'?: boolean
}

function propsOf(element: Rendered): A11yProps {
  return element.props as A11yProps
}

// The style of a rendered element as one plain object.
export function styleOf(element: Rendered): ViewStyle & TextStyle {
  return StyleSheet.flatten(propsOf(element).style as ViewStyle & TextStyle) as ViewStyle &
    TextStyle
}

export function isDisabled(element: Rendered): boolean {
  const props = propsOf(element)
  return props.accessibilityState?.disabled === true || props['aria-disabled'] === true
}

export function isChecked(element: Rendered): boolean {
  const props = propsOf(element)
  return props.accessibilityState?.checked === true || props['aria-checked'] === true
}

export function isBusy(element: Rendered): boolean {
  const props = propsOf(element)
  return props.accessibilityState?.busy === true || props['aria-busy'] === true
}
