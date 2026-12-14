import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { Illustration } from '../Illustration/Illustration'
import type { IllustrationName } from '../Illustration/illustrations'

// A task of a category: its art on the tint of the category, then the name and an arrow in the colour of the category.
// The whole card is the button. A card with no art shows the tint only.
export function TaskCard({
  label,
  art,
  color,
  tint,
  artHeight,
  onPress,
  testID,
}: {
  label: string
  art?: IllustrationName
  color: string
  tint: string
  artHeight: number
  onPress: () => void
  testID?: string
}) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      android_ripple={{ color: theme.colors.chip }}
      style={{
        overflow: 'hidden',
        borderRadius: theme.radius.card,
        backgroundColor: theme.colors.surface,
        ...theme.shadow.card,
      }}
    >
      <View
        style={{
          height: artHeight,
          alignItems: 'center',
          justifyContent: 'center',
          paddingVertical: theme.spacing.sm,
          backgroundColor: tint,
        }}
      >
        {art === undefined ? null : <Illustration name={art} width="70%" height="100%" />}
      </View>
      <View
        style={{
          minHeight: theme.layout.bigTouchTarget + theme.spacing.xl,
          flexDirection: 'row',
          alignItems: 'center',
          gap: theme.spacing.md,
          paddingVertical: theme.spacing.md,
          paddingLeft: theme.spacing.lg + 2,
          paddingRight: theme.spacing.lg,
        }}
      >
        <Text
          style={{
            flex: 1,
            color: theme.colors.text,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.title,
            letterSpacing: theme.typography.tracking,
          }}
        >
          {label}
        </Text>
        <View
          style={{
            width: theme.layout.bigTouchTarget,
            height: theme.layout.bigTouchTarget,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: theme.radius.button,
            backgroundColor: color,
          }}
        >
          <Icon name="chevronRight" size={theme.layout.iconXLarge} color={theme.colors.onNavy} />
        </View>
      </View>
    </Pressable>
  )
}
