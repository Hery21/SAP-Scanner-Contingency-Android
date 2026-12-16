import { useState, type ReactNode, type Ref } from 'react'
import {
  Animated,
  Platform,
  Text,
  TextInput,
  View,
  type TextInputProps,
  useWindowDimensions,
} from 'react-native'
import { SMALL_SCREEN_WIDTH } from '../../theme/theme'
import { useAppTheme } from '../../theme/useAppTheme'
import { floatingLabelGeometry, useFloatingProgress } from './floatingLabel'
import { browserFocusReset } from './webFocus'

export type TextFieldProps = {
  label: string
  value: string
  onChangeText: (text: string) => void
  // The text under the field, announced to a screen reader. The border and the label turn to the error colour.
  error?: string
  // The border, the label and the icon turn to the error colour, with no text under the field (a banner says what is wrong).
  invalid?: boolean
  // The log-in look: a thicker border and round corners.
  prominent?: boolean
  disabled?: boolean
  // The label at the left and a plain box at the right, in one row of the height of a touch target, as in the form of the mockup.
  inline?: boolean
  secureTextEntry?: boolean
  autoCapitalize?: TextInputProps['autoCapitalize']
  autoComplete?: TextInputProps['autoComplete']
  autoCorrect?: boolean
  textContentType?: TextInputProps['textContentType']
  returnKeyType?: TextInputProps['returnKeyType']
  // The keyboard that opens. A number that is typed is still text, so that 00123 keeps its zeros.
  keyboardType?: TextInputProps['keyboardType']
  onSubmitEditing?: () => void
  // Called when the field loses the focus, so that a form can check it then.
  onBlur?: () => void
  inputRef?: Ref<TextInput>
  // Shown at the left of the box, before the text: an icon. It is for a field with a floating label.
  startAdornment?: ReactNode
  // Shown at the right end of the box, inside the border. The password toggle is one.
  endAdornment?: ReactNode
  // The parts get the id testID plus -box, -label-box, -label and -error. The input itself gets testID.
  testID?: string
}

// A field with a floating label: the label sits in the box as a placeholder while the field is empty and not focused, and moves
// up to the top of the box, smaller, when the field is focused or has a value. The box is the legacy field: a pale fill and a border.
// The label is drawn at the size of the text and is moved and scaled by an animation (see floatingLabel.ts), from its top-left corner.
export function TextField({
  label,
  value,
  onChangeText,
  error,
  invalid = false,
  prominent = false,
  disabled = false,
  inline = false,
  secureTextEntry,
  autoCapitalize,
  autoComplete,
  autoCorrect,
  textContentType,
  returnKeyType,
  keyboardType,
  onSubmitEditing,
  onBlur,
  inputRef,
  startAdornment,
  endAdornment,
  testID,
}: TextFieldProps) {
  const { theme } = useAppTheme()
  const { width } = useWindowDimensions()
  // On a small handheld the label goes above the box, so that both have the room that the bigger text needs.
  const stacked = inline && width <= SMALL_SCREEN_WIDTH
  const [focused, setFocused] = useState(false)
  const hasText = error !== undefined && error !== ''
  const hasError = hasText || invalid
  const hasAdornment = endAdornment !== undefined && endAdornment !== null
  const floated = focused || value !== ''
  const progress = useFloatingProgress(floated)
  const geometry = floatingLabelGeometry(theme)
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, geometry.floatedShift],
  })
  const scale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [1, geometry.floatedScale],
  })
  const accent = hasError ? theme.colors.error : focused ? theme.colors.primary : undefined
  const borderColor = accent ?? theme.colors.fieldBorder
  const labelColor = accent ?? theme.colors.textSecondary
  const hasStart = startAdornment !== undefined && startAdornment !== null
  // Where the text starts, from the left edge of the box: after the icon when there is one.
  const textStart = hasStart
    ? theme.spacing.md + theme.layout.iconMedium + theme.spacing.sm
    : theme.spacing.md
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  return (
    <View
      style={
        inline
          ? stacked
            ? { gap: theme.spacing.xs }
            : { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }
          : { gap: theme.spacing.xs }
      }
    >
      {inline ? (
        <Text
          numberOfLines={stacked ? undefined : 2}
          testID={part('-label')}
          style={{
            flexBasis: stacked ? undefined : '38%',
            color: hasError ? theme.colors.error : theme.colors.text,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {label}
        </Text>
      ) : null}
      <View
        style={inline && !stacked ? { flex: 1, gap: theme.spacing.xs } : { gap: theme.spacing.xs }}
      >
        <View
          // Its opacity changes while a form is sent. Without this, Android hoists the children of the box up to the screen and moves them back
          // into the box when the opacity changes, and React Native crashes ("child already has a parent") when that comes with a screen change.
          collapsable={false}
          testID={part('-box')}
          style={{
            height: inline ? theme.layout.touchTargetMinimum : theme.layout.floatingFieldHeight,
            minHeight: theme.layout.touchTargetMinimum,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: theme.spacing.md,
            paddingRight: hasAdornment ? 0 : theme.spacing.md,
            borderRadius: prominent ? theme.radius.button : theme.radius.medium,
            borderWidth: prominent ? theme.layout.inputBorderWidth : theme.layout.borderWidth,
            borderColor,
            backgroundColor: theme.colors.fieldFill,
            opacity: disabled ? theme.opacity.disabled : 1,
          }}
        >
          {hasStart ? (
            <View style={{ width: theme.layout.iconMedium, marginRight: theme.spacing.sm }}>
              {startAdornment}
            </View>
          ) : null}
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
            keyboardType={keyboardType}
            onSubmitEditing={onSubmitEditing}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false)
              onBlur?.()
            }}
            testID={testID}
            style={{
              flex: 1,
              alignSelf: 'stretch',
              margin: 0,
              paddingTop: inline ? 0 : theme.spacing.xl,
              paddingBottom: inline ? 0 : theme.spacing.xs,
              paddingHorizontal: 0,
              color: theme.colors.text,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.bodyLarge,
              ...browserFocusReset(Platform.OS),
            }}
          />
          {inline ? null : (
            <Animated.View
              pointerEvents="none"
              testID={part('-label-box')}
              style={{
                position: 'absolute',
                left: textStart,
                right: hasAdornment ? theme.layout.touchTargetMinimum : theme.spacing.md,
                top: geometry.restingTop,
                transformOrigin: 'left top',
                transform: [{ translateY }, { scale }],
              }}
            >
              <Text
                testID={part('-label')}
                numberOfLines={1}
                style={{
                  color: labelColor,
                  fontFamily: theme.typography.family.regular,
                  fontSize: theme.typography.size.bodyLarge,
                  lineHeight: theme.typography.lineHeight.bodyLarge,
                }}
              >
                {label}
              </Text>
            </Animated.View>
          )}
          {endAdornment}
        </View>
        {hasText ? (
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
    </View>
  )
}
