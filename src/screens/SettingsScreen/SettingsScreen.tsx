import { ScrollView, Text, View } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { LanguageSwitch } from '../../components/LanguageSwitch/LanguageSwitch'
import { ThemeSwitch } from '../../components/ThemeSwitch/ThemeSwitch'
import { readApiMode } from '../../config/apiMode/apiMode'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

export type SettingsScreenProps = {
  // The line about the API is for a system administrator, in a development build only.
  showDevTools?: boolean
}

// The settings: the language and the theme, in a card as the sign-in card is drawn, and the sign-out button. Both choices are kept in memory
// only, for now. They wait for the storage decision of Phase 5.
export function SettingsScreen({ showDevTools = __DEV__ }: SettingsScreenProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const { session, signOut } = useAuth()
  const showApi = showDevTools && (session?.user.roles.includes('Administrator') ?? false)
  return (
    <View testID="settings-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={{ padding: theme.layout.screenPadding, gap: theme.spacing.lg }}
      >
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
        <Button
          label={messages.home.signOut}
          variant="secondary"
          onPress={() => void signOut()}
          testID="settings-sign-out"
        />
        {showApi ? (
          <Text
            testID="settings-dev-api"
            style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.size.bodySmall,
            }}
          >
            {readApiMode() === 'mock' ? messages.home.devApiMock : messages.home.devApiLive}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  )
}
