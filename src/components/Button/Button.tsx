import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type ButtonVariant = 'primary' | 'secondary'

export type ButtonProps = {
  label: string
  onPress: () => void
  // primary is filled with the primary colour; secondary is an outline.
  variant?: ButtonVariant
  disabled?: boolean
  // Shows a spinner and ignores presses, for a call that is under way.
  loading?: boolean
  testID?: string
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  testID,
}: ButtonProps) {
  const { theme } = useAppTheme()
  const inactive = disabled || loading
  const filled = variant === 'primary'
  const textColor = filled ? theme.colors.onPrimary : theme.colors.primary

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={inactive ? undefined : onPress}
      testID={testID}
      style={({ pressed }) => ({
        // A minimum, not a fixed height: a label that wraps to two lines grows the button. A label of one line is as tall as before.
        minHeight: theme.layout.buttonHeight,
        paddingVertical: theme.spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radius.medium,
        // The thinnest line the screen can draw: the theme has no border width.
        borderWidth: filled ? 0 : StyleSheet.hairlineWidth,
        borderColor: theme.colors.primary,
        backgroundColor: filled
          ? pressed && !inactive
            ? theme.colors.primaryPressed
            : theme.colors.primary
          : theme.colors.surface,
        opacity: inactive ? theme.opacity.disabled : !filled && pressed ? theme.opacity.pressed : 1,
      })}
    >
      {loading ? (
        <ActivityIndicator
          color={textColor}
          size="small"
          testID={testID === undefined ? undefined : testID + '-spinner'}
        />
      ) : null}
      <Text
        style={{
          color: textColor,
          flexShrink: 1,
          textAlign: 'center',
          fontFamily: theme.typography.family.semibold,
          fontSize: theme.typography.size.bodyLarge,
          lineHeight: theme.typography.lineHeight.bodyLarge,
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}
