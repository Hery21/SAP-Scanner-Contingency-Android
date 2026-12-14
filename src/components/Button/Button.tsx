import { ActivityIndicator, Pressable, Text } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon, type IconName } from '../Icon/Icon'

export type ButtonVariant = 'primary' | 'secondary' | 'navy'

export type ButtonProps = {
  label: string
  onPress: () => void
  // primary is filled with the primary colour; secondary is an outline with primary text. A disabled button is grey.
  variant?: ButtonVariant
  disabled?: boolean
  // A button that is off but will be on in a moment (the log-in): drawn in its colour, faded, and not grey.
  faded?: boolean
  // Shows a spinner and ignores presses, for a call that is under way.
  loading?: boolean
  // A symbol before the label (the navy button of the log-in has the scan corners).
  icon?: IconName
  testID?: string
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  faded = false,
  loading = false,
  icon,
  testID,
}: ButtonProps) {
  const { theme } = useAppTheme()
  const inactive = disabled || loading
  const navy = variant === 'navy'
  const filled = variant !== 'secondary'
  // The grey look of a button that is off.
  const grey = disabled && !faded
  const textColor = grey
    ? theme.colors.textDisabled
    : filled
      ? navy
        ? theme.colors.onNavy
        : theme.colors.onPrimary
      : theme.colors.primary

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
        minHeight: navy ? theme.layout.primaryButtonHeight : theme.layout.buttonHeight,
        paddingVertical: theme.spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        paddingHorizontal: theme.spacing.lg,
        borderRadius: theme.radius.button,
        ...(filled && !grey ? theme.shadow.card : {}),
        borderWidth: filled ? 0 : theme.layout.borderWidth,
        borderColor: grey ? theme.colors.border : theme.colors.primary,
        backgroundColor: grey
          ? filled
            ? theme.colors.disabled
            : 'transparent'
          : filled
            ? navy
              ? theme.colors.navy
              : pressed && !inactive
                ? theme.colors.primaryPressed
                : theme.colors.primary
            : pressed
              ? theme.colors.primaryContainer
              : 'transparent',
        opacity: loading || (disabled && faded) ? theme.opacity.disabled : 1,
      })}
    >
      {loading ? (
        <ActivityIndicator
          color={textColor}
          size="small"
          testID={testID === undefined ? undefined : testID + '-spinner'}
        />
      ) : null}
      {icon === undefined || loading ? null : (
        <Icon name={icon} size={theme.layout.iconXLarge - 2} color={textColor} />
      )}
      <Text
        style={{
          color: textColor,
          flexShrink: 1,
          textAlign: 'center',
          fontFamily: navy ? theme.typography.family.bold : theme.typography.family.semibold,
          fontSize: navy ? theme.typography.size.title : theme.typography.size.bodyLarge,
          lineHeight: navy
            ? theme.typography.lineHeight.title
            : theme.typography.lineHeight.bodyLarge,
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}
