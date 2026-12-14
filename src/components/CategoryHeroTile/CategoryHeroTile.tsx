import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { Illustration } from '../Illustration/Illustration'
import type { IllustrationName } from '../Illustration/illustrations'

// The first category of Home, wide: a stripe of the identity colour, the name big, how many tasks, the art and an arrow.
// The whole tile is the button.
export function CategoryHeroTile({
  label,
  caption,
  art,
  color,
  tint,
  height,
  onPress,
  testID,
}: {
  label: string
  caption?: string
  art?: IllustrationName
  color: string
  tint: string
  height: number
  onPress: () => void
  testID?: string
}) {
  const { theme } = useAppTheme()
  const { family, size, tracking } = theme.typography
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={caption === undefined ? label : label + ', ' + caption}
      onPress={onPress}
      testID={testID}
      android_ripple={{ color: theme.colors.chip }}
      style={{
        height,
        flexDirection: 'row',
        alignItems: 'center',
        overflow: 'hidden',
        borderRadius: theme.radius.card,
        backgroundColor: tint,
        ...theme.shadow.card,
      }}
    >
      <View style={{ width: theme.spacing.sm, alignSelf: 'stretch', backgroundColor: color }} />
      <View style={{ flexShrink: 1, paddingLeft: theme.spacing.xl - theme.spacing.xs }}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            color: theme.colors.text,
            fontFamily: family.bold,
            fontSize:
              height < theme.layout.pulpTileHeight ? size.heading : theme.typography.displaySize,
            letterSpacing: tracking,
          }}
        >
          {label}
        </Text>
        {caption === undefined ? null : (
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: family.semibold,
              fontSize: size.body,
            }}
          >
            {caption}
          </Text>
        )}
      </View>
      <View style={{ flex: 1, alignSelf: 'stretch', paddingVertical: theme.spacing.xs }}>
        {art === undefined ? null : (
          <View style={{ position: 'absolute', top: 4, bottom: 4, left: 0, right: 0 }}>
            <Illustration name={art} width="100%" height="100%" />
          </View>
        )}
      </View>
      <View
        style={{
          width: theme.layout.headerButton - theme.spacing.sm,
          height: theme.layout.bigTouchTarget,
          marginRight: theme.spacing.lg,
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: theme.radius.large,
          backgroundColor: color,
        }}
      >
        <Icon name="chevronRight" size={theme.layout.iconXLarge} color={theme.colors.onNavy} />
      </View>
    </Pressable>
  )
}
