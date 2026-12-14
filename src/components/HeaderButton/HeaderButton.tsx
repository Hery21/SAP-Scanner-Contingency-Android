import { Pressable } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon, type IconName } from '../Icon/Icon'

// The square button on the navy header (back, manual entry): a white icon on a faint white fill, 56 x 56.
export function HeaderButton({
  icon,
  label,
  onPress,
  testID,
}: {
  icon: IconName
  label: string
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
      android_ripple={{ color: theme.colors.onNavyTrack }}
      style={{
        width: theme.layout.headerButton,
        height: theme.layout.headerButton,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: theme.radius.button,
        backgroundColor: theme.colors.onNavyButton,
      }}
    >
      <Icon name={icon} size={theme.layout.iconXLarge} color={theme.colors.onNavy} />
    </Pressable>
  )
}
