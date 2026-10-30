import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform } from 'react-native'

// How long the label takes to move between its two places, in milliseconds.
export const LABEL_MOVE_MS = 150

// The parts of the theme that the move needs. Any AppTheme fits.
export type FloatingLabelTheme = {
  layout: { floatingFieldHeight: number; borderWidth: number }
  spacing: { xs: number }
  typography: { size: { caption: number; bodyLarge: number }; lineHeight: { bodyLarge: number } }
}

// The two places of the label, from the theme. The label is always drawn at the size of the text, at restingTop. Floated, it is
// moved by floatedShift (negative: up) and scaled by floatedScale, from its top-left corner, so it ends at the top margin of the
// box and at the size of a caption.
export function floatingLabelGeometry(theme: FloatingLabelTheme) {
  const restingTop =
    (theme.layout.floatingFieldHeight -
      2 * theme.layout.borderWidth -
      theme.typography.lineHeight.bodyLarge) /
    2
  return {
    restingTop,
    floatedShift: theme.spacing.xs - restingTop,
    floatedScale: theme.typography.size.caption / theme.typography.size.bodyLarge,
  }
}

// The web has no native animation module. Asking for it there only prints a warning.
export function nativeDriverFor(os: string): boolean {
  return os !== 'web'
}

// A value that is 0 while the label rests and 1 while it is floated, and that moves between them when floated changes. It starts
// where the label is (a field that is shown with a value in it does not move), and the same value lives as long as the field.
// A move that is still running is stopped before the next one starts, and when the field goes away, so no timer is left behind.
export function useFloatingProgress(floated: boolean): Animated.Value {
  const [progress] = useState(() => new Animated.Value(floated ? 1 : 0))
  const shown = useRef(floated)
  const running = useRef<Animated.CompositeAnimation | null>(null)
  useEffect(() => {
    if (shown.current === floated) return
    shown.current = floated
    running.current?.stop()
    const move = Animated.timing(progress, {
      toValue: floated ? 1 : 0,
      duration: LABEL_MOVE_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: nativeDriverFor(Platform.OS),
    })
    running.current = move
    move.start()
  }, [floated, progress])
  useEffect(
    () => () => {
      running.current?.stop()
    },
    [],
  )
  return progress
}
