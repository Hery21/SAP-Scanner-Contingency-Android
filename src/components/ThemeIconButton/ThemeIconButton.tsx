import { Pressable } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// One tap switches between light and dark. The icon shows the theme that is on: a sun in the light theme, a moon in the dark one.
// It is drawn for the header: in the text colour. The choice is kept in memory only, as the language is.
export function ThemeIconButton({
  onNavy = false,
  big = false,
}: {
  onNavy?: boolean
  big?: boolean
}) {
  const { theme, toggleTheme } = useAppTheme()
  const { messages } = useI18n()
  const size = big ? theme.layout.iconXLarge : theme.layout.iconLarge
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={theme.dark ? messages.theme.toLight : messages.theme.toDark}
      onPress={toggleTheme}
      testID="theme-icon-button"
      style={{
        minWidth: big ? theme.layout.headerButton : theme.layout.touchTargetMinimum,
        minHeight: big ? theme.layout.headerButton : theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
        // On navy: the same square, faint white button as the back button.
        ...(big && {
          borderRadius: theme.radius.button,
          backgroundColor: theme.colors.onNavyButton,
        }),
      }}
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={onNavy ? theme.colors.onNavy : theme.colors.text}
        strokeWidth={theme.layout.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {theme.dark ? (
          <Path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z" />
        ) : (
          <>
            <Circle cx={12} cy={12} r={4} />
            <Path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
          </>
        )}
      </Svg>
    </Pressable>
  )
}
