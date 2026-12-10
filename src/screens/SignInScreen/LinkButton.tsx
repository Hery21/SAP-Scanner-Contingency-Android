import { Pressable, Text } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

type LinkButtonProps = {
  label: string
  onPress: () => void
  disabled?: boolean
  // Where the link sits in the column of the card: at the end, or in the middle.
  align?: 'flex-end' | 'center'
  testID?: string
}

// A text that is pressed, for the actions that are not the main one of the screen: "Forgot password?" and "Back to sign in". It takes only the height of its
// text, and hitSlop widens the press area to the smallest touch target. A screen reader says it is a button.
export function LinkButton({
  label,
  onPress,
  disabled = false,
  align = 'center',
  testID,
}: LinkButtonProps) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      hitSlop={(theme.layout.touchTargetMinimum - theme.typography.lineHeight.body) / 2}
      style={{
        alignSelf: align,
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.sm,
      }}
    >
      <Text
        style={{
          color: theme.colors.primary,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}
