import { StyleSheet, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { LOGIN_BACKGROUND_XML } from '../../art/loginBackground'

// The navy background of the sign-in screen. It fills the box it is in, behind what comes after it, and is cut to fill it ("slice"),
// so that it covers a tall phone and a tablet. It is only decoration: a screen reader skips it, and it takes no touches.
export function LoginBackground() {
  return (
    <View
      testID="login-background"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <SvgXml
        xml={LOGIN_BACKGROUND_XML}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      />
    </View>
  )
}
