import { Pressable } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// One tap switches between light and dark, and the icon shows where the tap goes: a moon in the light theme, a sun in the dark one.
// It is drawn for the header, so it uses the brand colours. The choice is kept in memory only, as the language is.
export function ThemeIconButton() {
  const { theme, toggleTheme } = useAppTheme()
  const { messages } = useI18n()
  const size = theme.layout.iconLarge
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={theme.dark ? messages.theme.toLight : messages.theme.toDark}
      onPress={toggleTheme}
      testID="theme-icon-button"
      style={{
        minWidth: theme.layout.touchTargetMinimum,
        minHeight: theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={theme.colors.onBrand}
        strokeWidth={theme.layout.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {theme.dark ? (
          <>
            <Circle cx={12} cy={12} r={4} />
            <Path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
          </>
        ) : (
          <Path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z" />
        )}
      </Svg>
    </Pressable>
  )
}
