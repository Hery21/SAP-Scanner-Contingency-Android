import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type ScanCardProps = {
  code: string
  // The time of the scan, written as HH:mm:ss.
  time: string
  // The code gets testID plus -code, and the time testID plus -time.
  testID?: string
}

// One scan as a card: the code, and the time. It is one thing for a screen reader, read as the code and then the time. More fields come with the
// scan record (open question Q4).
export function ScanCard({ code, time, testID }: ScanCardProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={code + ', ' + time}
      style={{
        padding: theme.spacing.lg,
        gap: theme.spacing.xs,
        borderRadius: theme.radius.large,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
      }}
    >
      <Text
        testID={part('-code')}
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.bodyLarge,
          lineHeight: theme.typography.lineHeight.bodyLarge,
        }}
      >
        {code}
      </Text>
      <Text
        testID={part('-time')}
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.regular,
          fontSize: theme.typography.size.bodySmall,
          lineHeight: theme.typography.lineHeight.bodySmall,
        }}
      >
        {time}
      </Text>
    </View>
  )
}
