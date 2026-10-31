import { Text, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// The scan tab, a placeholder until the scanner phase (Phase 3).
export function ScanScreen() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  return (
    <View
      testID="scan-screen"
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.layout.screenPadding,
        backgroundColor: theme.colors.background,
      }}
    >
      <Text
        testID="scan-placeholder"
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.regular,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
          textAlign: 'center',
        }}
      >
        {messages.scan.placeholder}
      </Text>
    </View>
  )
}
