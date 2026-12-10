import { StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { useAppTheme } from '../../theme/useAppTheme'

// A blue wash over the dark of a dark theme is stronger than over the light of a light one.
const TINT_OPACITY = { light: 0.16, dark: 0.35 } as const
// How strong the colour of the page is, from the top of the photo downwards. It holds at the top and eases out, so that the photo has no edge.
const FADE = [
  [0, 1],
  [0.06, 1],
  [0.16, 0.8],
  [0.28, 0.4],
  [0.38, 0.12],
  [0.46, 0],
] as const

// What lies over the warehouse photo of the sign-in, as in the mockup: a blue tint, and a fade from the colour of the page at the top, so that the photo comes out of
// the page. It is drawn in a box of 100 by 100 that is stretched to the box of the photo, so that it follows any screen. It is decoration only:
// a screen reader skips it, and a finger goes through it. The colours are the ones of the theme.
export function SignInPhotoOverlay() {
  const { theme } = useAppTheme()
  return (
    <View
      testID="sign-in-photo-overlay"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="signInPhotoFade" x1="0" y1="0" x2="0" y2="1">
            {FADE.map(([offset, opacity]) => (
              <Stop
                key={offset}
                offset={offset}
                stopColor={theme.colors.background}
                stopOpacity={opacity}
              />
            ))}
          </LinearGradient>
        </Defs>
        {/* Starts where the fade is still solid: two top edges on one pixel leave a line. */}
        <Rect
          x="0"
          y="6"
          width="100"
          height="94"
          fill={theme.colors.primary}
          fillOpacity={theme.dark ? TINT_OPACITY.dark : TINT_OPACITY.light}
        />
        <Rect x="0" y="0" width="100" height="100" fill="url(#signInPhotoFade)" />
      </Svg>
    </View>
  )
}
