import { Text, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// The body of the page that a category with no screens yet opens; the title is the PageTitle of its route.
export function NotAvailableScreen() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  return (
    <View
      style={{
        flex: 1,
        padding: theme.layout.screenPadding,
        backgroundColor: theme.colors.background,
      }}
    >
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
