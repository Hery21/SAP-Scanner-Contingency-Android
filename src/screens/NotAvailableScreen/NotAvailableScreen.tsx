import { Text, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// The page that a category with no screens yet opens.
export function NotAvailableScreen() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  return (
    <View
      style={{
        flex: 1,
        padding: theme.layout.screenPadding,
        gap: theme.spacing.md,
        backgroundColor: theme.colors.background,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.heading,
          lineHeight: theme.typography.lineHeight.heading,
        }}
      >
        {messages.home.notAvailableTitle}
      </Text>
      <Text
        style={{
          color: theme.colors.text,
          fontSize: theme.typography.size.bodyLarge,
          lineHeight: theme.typography.lineHeight.bodyLarge,
        }}
      >
        {messages.home.notAvailableBody}
      </Text>
    </View>
  )
}
