import { Pressable, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type HeaderBackButtonProps = {
  // The name of the button for a screen reader. Nothing is written on it: the arrow is drawn.
  label: string
  onPress: () => void
  // The chevron gets testID plus -chevron.
  testID?: string
}

// The back arrow of a header: a chevron that points left, drawn from Views in the text colour, in a 44 point touch target. The
// native back button is not used: the sign-in has to cancel the write that waits for it before it leaves.
export function HeaderBackButton({ label, onPress, testID }: HeaderBackButtonProps) {
  const { theme } = useAppTheme()
  const arm = theme.layout.iconMedium * 0.6
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({
        width: theme.layout.touchTargetMinimum,
        height: theme.layout.touchTargetMinimum,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? theme.opacity.pressed : 1,
      })}
    >
      <View
        testID={testID === undefined ? undefined : testID + '-chevron'}
        style={{
          width: arm,
          height: arm,
          borderLeftWidth: theme.layout.iconStroke,
          borderBottomWidth: theme.layout.iconStroke,
          borderColor: theme.colors.text,
          // A turned square looks too far to the left, so it is moved back a little.
          marginLeft: theme.spacing.xs,
          transform: [{ rotate: '45deg' }],
        }}
      />
    </Pressable>
  )
}
