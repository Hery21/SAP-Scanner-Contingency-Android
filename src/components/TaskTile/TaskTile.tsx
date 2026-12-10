import { Pressable, Text, useWindowDimensions } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon, type IconName } from '../Icon/Icon'
import { createStyles } from './TaskTile.styles'

// A square-ish card of the Home grid: the icon above the name of the category.
export function TaskTile({
  label,
  icon,
  onPress,
  testID,
}: {
  label: string
  icon?: IconName
  onPress: () => void
  testID?: string
}) {
  const { theme } = useAppTheme()
  const styles = createStyles(theme)
  const { height } = useWindowDimensions()
  const { tileHeight, tileHeightShare, tileMinHeight } = theme.layout
  const minHeight = Math.min(
    tileHeight,
    Math.max(tileMinHeight, Math.round(height * tileHeightShare)),
  )
  const compact = minHeight < tileHeight
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.tile,
        { opacity: pressed ? theme.opacity.pressed : 1, flexBasis: '47%', flexGrow: 1 },
        compact && { minHeight, padding: theme.spacing.sm, gap: theme.spacing.xs },
      ]}
    >
      {icon === undefined ? null : (
        <Icon name={icon} size={compact ? theme.layout.iconLarge : theme.layout.iconXLarge} />
      )}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  )
}
