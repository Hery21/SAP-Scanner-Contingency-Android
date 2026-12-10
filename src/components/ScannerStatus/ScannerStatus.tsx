import { Text, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { cleanScan } from '../../scan/scanCode'
import { useScanner } from '../../scan/useScanner'
import { useAppTheme } from '../../theme/useAppTheme'

// The scanner on Android: no field and no button. It listens for as long as this line is on the screen, and says so.
export function ScannerStatus({ onScan }: { onScan: (code: string) => void }) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  useScanner((text) => {
    const code = cleanScan(text)
    if (code !== null) onScan(code)
  })
  return (
    <View
      testID="scanner-status"
      style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}
    >
      <View
        style={{
          width: theme.spacing.md,
          height: theme.spacing.md,
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.success,
        }}
      />
      <Text
        style={{
          flexShrink: 1,
          color: theme.colors.text,
          fontFamily: theme.typography.family.semibold,
          fontSize: theme.typography.size.bodyLarge,
          lineHeight: theme.typography.lineHeight.bodyLarge,
        }}
      >
        {messages.scan.on}
      </Text>
    </View>
  )
}
