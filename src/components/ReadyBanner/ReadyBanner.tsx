import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'

export type ReadyBannerState = 'ready' | 'notReady' | 'done'

// "Ready to scan": the green banner of the scan screen. It is only green when a scan will be taken; a scanner that cannot take one is grey,
// and when every batch is in it says so. The scan symbol sits in a white box at the left.
export function ReadyBanner({
  state,
  title,
  caption,
  testID,
}: {
  state: ReadyBannerState
  title: string
  caption?: string
  testID?: string
}) {
  const { theme } = useAppTheme()
  const fill = state === 'notReady' ? theme.colors.textSecondary : theme.colors.deepSuccess
  return (
    <View
      testID={testID}
      accessibilityRole="summary"
      accessibilityLiveRegion="polite"
      accessibilityLabel={caption === undefined ? title : title + ', ' + caption}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        padding: theme.spacing.sm,
        borderRadius: theme.radius.card,
        backgroundColor: fill,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.large,
          backgroundColor: theme.colors.onNavy,
        }}
      >
        <Icon name={state === 'done' ? 'check' : 'scan'} size={24} color={fill} />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: theme.colors.onNavy,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.bodyLarge,
            letterSpacing: theme.typography.tracking,
          }}
        >
          {title}
        </Text>
        {caption === undefined ? null : (
          <Text
            style={{
              color: theme.colors.onNavy,
              fontFamily: theme.typography.family.medium,
              fontSize: theme.typography.size.body,
            }}
          >
            {caption}
          </Text>
        )}
      </View>
    </View>
  )
}
