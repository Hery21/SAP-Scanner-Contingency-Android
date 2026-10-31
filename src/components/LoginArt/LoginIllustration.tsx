import { View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import {
  LOGIN_ILLUSTRATION_ASPECT_RATIO,
  LOGIN_ILLUSTRATION_XML,
} from '../../art/loginIllustration'

// The illustration of the sign-in card: 60 percent of the width of the box it is in, in the shape of the picture. It is only
// decoration: a screen reader skips it, and it takes no touches.
export function LoginIllustration() {
  return (
    <View
      testID="login-illustration"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: '60%', aspectRatio: LOGIN_ILLUSTRATION_ASPECT_RATIO }}
    >
      <SvgXml xml={LOGIN_ILLUSTRATION_XML} width="100%" height="100%" />
    </View>
  )
}
