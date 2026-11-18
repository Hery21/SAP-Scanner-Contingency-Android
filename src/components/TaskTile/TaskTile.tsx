import { Pressable, Text } from 'react-native'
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.tile,
        { opacity: pressed ? theme.opacity.pressed : 1, flexBasis: '47%', flexGrow: 1 },
      ]}
    >
      {icon === undefined ? null : <Icon name={icon} size={theme.layout.iconXLarge} />}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  )
}
