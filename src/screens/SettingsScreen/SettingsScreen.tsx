import { ScrollView, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { LanguageSwitch } from '../../components/LanguageSwitch/LanguageSwitch'
import { ThemeSwitch } from '../../components/ThemeSwitch/ThemeSwitch'

// The settings tab: the language and the theme, in a card as the sign-in card is drawn. Both choices are kept in memory only, for now.
// They wait for the storage decision of Phase 5.
export function SettingsScreen() {
  const { theme } = useAppTheme()
  return (
    <View testID="settings-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView contentContainerStyle={{ padding: theme.layout.screenPadding }}>
        <View
          testID="settings-card"
          style={{
            padding: theme.spacing.lg,
            gap: theme.layout.sectionGap,
            borderRadius: theme.radius.large,
            borderWidth: theme.layout.borderWidth,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
          }}
        >
          <LanguageSwitch />
          <ThemeSwitch />
        </View>
      </ScrollView>
    </View>
  )
}
