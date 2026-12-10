import { StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Polygon, Rect, Stop } from 'react-native-svg'
import { useAppTheme } from '../../theme/useAppTheme'

// A blue wash over the dark of a dark theme is stronger than over the light of a light one.
const TINT_OPACITY = { light: 0.16, dark: 0.35 } as const
// The band rises to the right, as in the mockup. The numbers are percentages of the box of the photo.
const BAND = '0,84 100,62 100,70 0,92'

// What lies over the warehouse photo of the sign-in, as in the mockup: a blue tint, a fade from the colour of the page at the top, so that the photo comes out of
// the page, and a blue band. It is drawn in a box of 100 by 100 that is stretched to the box of the photo, so that it follows any screen. It is decoration only:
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
            <Stop offset="0" stopColor={theme.colors.background} stopOpacity={1} />
            <Stop offset="0.35" stopColor={theme.colors.background} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect
          x="0"
          y="0"
          width="100"
          height="100"
          fill={theme.colors.primary}
          fillOpacity={theme.dark ? TINT_OPACITY.dark : TINT_OPACITY.light}
        />
        <Rect x="0" y="0" width="100" height="100" fill="url(#signInPhotoFade)" />
        <Polygon points={BAND} fill={theme.colors.primary} fillOpacity={0.85} />
      </Svg>
    </View>
  )
}
