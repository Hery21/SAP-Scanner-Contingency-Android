import { useState, type Ref } from 'react'
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type TextFieldProps = {
  label: string
  value: string
  onChangeText: (text: string) => void
  // The text under the field, announced to a screen reader. The border turns to the error colour.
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
  // The error text gets the id testID plus -error.
  testID?: string
}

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
  testID,
}: TextFieldProps) {
  const { theme } = useAppTheme()
  const [focused, setFocused] = useState(false)
  const hasError = error !== undefined && error !== ''
  const borderColor = hasError
    ? theme.colors.error
    : focused
      ? theme.colors.primary
      : theme.colors.border

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.bodySmall,
          lineHeight: theme.typography.lineHeight.bodySmall,
        }}
      >
        {label}
      </Text>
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
          height: theme.layout.fieldHeight,
          minHeight: theme.layout.touchTargetMinimum,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.input,
          // The thinnest line the screen can draw: the theme has no border width.
          borderWidth: StyleSheet.hairlineWidth,
          borderColor,
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          fontFamily: theme.typography.family.regular,
          fontSize: theme.typography.size.bodyLarge,
          opacity: disabled ? theme.opacity.disabled : 1,
        }}
      />
      {hasError ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          testID={testID === undefined ? undefined : testID + '-error'}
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
