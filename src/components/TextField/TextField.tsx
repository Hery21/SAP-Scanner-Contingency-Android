import { useState, type ReactNode, type Ref } from 'react'
import { Text, TextInput, View, type TextInputProps } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type TextFieldProps = {
  label: string
  value: string
  onChangeText: (text: string) => void
  // The text under the field, announced to a screen reader. The border and the label turn to the error colour.
  error?: string
  disabled?: boolean
  secureTextEntry?: boolean
  autoCapitalize?: TextInputProps['autoCapitalize']
  autoComplete?: TextInputProps['autoComplete']
  autoCorrect?: boolean
  textContentType?: TextInputProps['textContentType']
  returnKeyType?: TextInputProps['returnKeyType']
  onSubmitEditing?: () => void
  inputRef?: Ref<TextInput>
  // Shown at the right end of the box, inside the border. The password toggle is one.
  endAdornment?: ReactNode
  // The parts get the id testID plus -box, -label-box, -label and -error. The input itself gets testID.
  testID?: string
}

// A field with a floating label: the label sits in the box as a placeholder while the field is empty and not focused, and moves
// to the top of the box, smaller, when the field is focused or has a value. The box is the legacy field: a pale fill and a border.
// shortcut: the label jumps to its place, with no animation. Add one when it can be checked on a device.
export function TextField({
  label,
  value,
  onChangeText,
  error,
  disabled = false,
  secureTextEntry,
  autoCapitalize,
  autoComplete,
  autoCorrect,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  inputRef,
  endAdornment,
  testID,
}: TextFieldProps) {
  const { theme } = useAppTheme()
  const [focused, setFocused] = useState(false)
  const hasError = error !== undefined && error !== ''
  const hasAdornment = endAdornment !== undefined && endAdornment !== null
  const floated = focused || value !== ''
  const accent = hasError ? theme.colors.error : focused ? theme.colors.primary : undefined
  const borderColor = accent ?? theme.colors.fieldBorder
  const labelColor = accent ?? theme.colors.textSecondary
  // In the middle of the inside of the box, whose height is the height of the field less its two borders.
  const restingTop =
    (theme.layout.floatingFieldHeight -
      2 * theme.layout.borderWidth -
      theme.typography.lineHeight.bodyLarge) /
    2
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <View
        testID={part('-box')}
        style={{
          height: theme.layout.floatingFieldHeight,
          minHeight: theme.layout.touchTargetMinimum,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: theme.spacing.md,
          paddingRight: hasAdornment ? 0 : theme.spacing.md,
          borderRadius: theme.radius.medium,
          borderWidth: theme.layout.borderWidth,
          borderColor,
          backgroundColor: theme.colors.fieldFill,
          opacity: disabled ? theme.opacity.disabled : 1,
        }}
      >
        <TextInput
          ref={inputRef}
          accessibilityLabel={label}
          value={value}
          onChangeText={onChangeText}
          editable={!disabled}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={autoCorrect}
          textContentType={textContentType}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          testID={testID}
          style={{
            flex: 1,
            alignSelf: 'stretch',
            margin: 0,
            paddingTop: theme.spacing.xl,
            paddingBottom: theme.spacing.xs,
            paddingHorizontal: 0,
            color: theme.colors.text,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.bodyLarge,
          }}
        />
        <View
          pointerEvents="none"
          testID={part('-label-box')}
          style={{
            position: 'absolute',
            left: theme.spacing.md,
            right: hasAdornment ? theme.layout.touchTargetMinimum : theme.spacing.md,
            top: floated ? theme.spacing.xs : restingTop,
          }}
        >
          <Text
            testID={part('-label')}
            numberOfLines={1}
            style={{
              color: labelColor,
              fontFamily: theme.typography.family.regular,
              fontSize: floated ? theme.typography.size.caption : theme.typography.size.bodyLarge,
              lineHeight: floated
                ? theme.typography.lineHeight.caption
                : theme.typography.lineHeight.bodyLarge,
            }}
          >
            {label}
          </Text>
        </View>
        {endAdornment}
      </View>
      {hasError ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={part('-error')}
          style={{
            color: theme.colors.error,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.bodySmall,
            lineHeight: theme.typography.lineHeight.bodySmall,
          }}
        >
          {error}
        </Text>
      ) : null}
    </View>
  )
}
