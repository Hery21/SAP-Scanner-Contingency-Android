import { View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { TAB_ICON_PATHS, TAB_ICON_VIEW_BOX, type TabIconName } from '../../art/tabIcons'
import { useAppTheme } from '../../theme/useAppTheme'

export type TabIconProps = {
  name: TabIconName
  // The colour of the lines. The icon is not filled.
  color: string
  size: number
}

// One of the tab icons, stroked in a colour. It is only decoration: the tab around it carries the name, so a screen reader skips it,
// and it takes no touches. The testID is tab-icon- and the name.
export function TabIcon({ name, color, size }: TabIconProps) {
  const { theme } = useAppTheme()
  const paths: readonly string[] = TAB_ICON_PATHS[name]
  return (
    <View
      testID={'tab-icon-' + name}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} viewBox={TAB_ICON_VIEW_BOX} fill="none">
        {paths.map((path) => (
          <Path
            key={path}
            d={path}
            fill="none"
            stroke={color}
            strokeWidth={theme.layout.iconStroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    </View>
  )
}
