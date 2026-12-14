import { Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

// "The main system is down": shown while the contingency is active, which is the only time the app can be used. Not a button.
export function OfflineBar({ compact = false }: { compact?: boolean }) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const text = {
    fontFamily: theme.typography.family.semibold,
    fontSize: theme.typography.size.body,
  }
  return (
    <View
      testID="offline-bar"
      accessibilityRole="alert"
      accessibilityLabel={messages.home.offlineDown + ', ' + messages.home.offlineMode}
      style={{
        height: compact ? theme.layout.offlineBarHeight - 4 : theme.layout.offlineBarHeight,
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.sm,
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radius.input - 2,
        backgroundColor: theme.colors.warningOnNavy,
      }}
    >
      <Svg
        width={theme.layout.iconMedium - 2}
        height={theme.layout.iconMedium - 2}
        viewBox="0 0 24 24"
        fill="none"
        stroke={theme.colors.warning}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Path d="M3 3l18 18M5 12.5a10 10 0 0 1 4-2.3M2 9a15 15 0 0 1 4-2.6M10.5 5a15 15 0 0 1 11.5 4M15.5 10.8a10 10 0 0 1 3.5 1.7M8.5 16a5 5 0 0 1 6.5-.5M12 19.5h.01" />
      </Svg>
      <Text numberOfLines={1} style={[text, { flex: 1, color: theme.colors.warning }]}>
        {messages.home.offlineDown}
      </Text>
      <Text numberOfLines={1} style={[text, { color: theme.colors.onNavy }]}>
        {messages.home.offlineMode}
      </Text>
    </View>
  )
}
