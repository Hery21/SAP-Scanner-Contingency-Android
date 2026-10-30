import { View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type EyeIconProps = {
  // A slash through the eye: the thing that the eye stands for is hidden.
  crossed?: boolean
}

// An eye for the password toggle, drawn from Views in the theme colours, so no icon package is needed. It is a pill with a
// dot, and a slash when crossed. It is hidden from a screen reader: the button around it carries the name.
// shortcut: a drawn shape, not a library icon. Replace this file if an icon package is added later.
export function EyeIcon({ crossed = false }: EyeIconProps) {
  const { theme } = useAppTheme()
  const size = theme.layout.iconMedium
  const stroke = theme.layout.iconStroke
  const color = theme.colors.textSecondary
  const outlineHeight = size * 0.6
  const pupil = size * 0.3
  return (
    <View
      testID="eye-icon"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <View
        testID="eye-icon-outline"
        style={{
          width: size,
          height: outlineHeight,
          borderRadius: outlineHeight / 2,
          borderWidth: stroke,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          testID="eye-icon-pupil"
          style={{
            width: pupil,
            height: pupil,
            borderRadius: pupil / 2,
            backgroundColor: color,
          }}
        />
      </View>
      {crossed ? (
        <View
          testID="eye-icon-slash"
          style={{
            position: 'absolute',
            width: size * 1.2,
            height: stroke,
            backgroundColor: color,
            transform: [{ rotate: '-45deg' }],
          }}
        />
      ) : null}
    </View>
  )
}
