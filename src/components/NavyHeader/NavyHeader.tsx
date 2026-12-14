import { useContext, type ReactNode } from 'react'
import { View } from 'react-native'
import { SafeAreaInsetsContext } from 'react-native-safe-area-context'
import { useAppTheme } from '../../theme/useAppTheme'

// The navy band on top of every Konsep C screen. It reaches behind the status bar, so it adds the inset of the status bar on top.
export function NavyHeader({
  children,
  testID,
  compact = false,
}: {
  children: ReactNode
  testID?: string
  // A short screen (under 760 dp) takes a tighter band.
  compact?: boolean
}) {
  const { theme } = useAppTheme()
  // No provider (a test) means no status bar.
  const top = useContext(SafeAreaInsetsContext)?.top ?? 0
  return (
    <View
      testID={testID}
      style={{
        backgroundColor: theme.colors.navy,
        paddingTop: top + theme.spacing.md,
        paddingBottom: compact ? theme.spacing.md : theme.spacing.lg,
        paddingHorizontal: theme.layout.screenPadding + theme.spacing.xs,
        gap: compact ? theme.spacing.sm : theme.spacing.md,
      }}
    >
      {children}
    </View>
  )
}
