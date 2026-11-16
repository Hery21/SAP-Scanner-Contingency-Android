import { useRef, useState, type RefObject } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'
import { useI18n } from '../../i18n/useI18n'
import { cleanScan } from '../../scan/scanCode'
import { useAppTheme } from '../../theme/useAppTheme'

export type ScanInputProps = {
  // Called with the cleaned code each time a scan comes in: the scanner types the code and presses Enter. Not called for an Enter with
  // nothing before it.
  onScan: (code: string) => void
  // The reference of the field, so that the screen can focus it when the tab is opened.
  inputRef: RefObject<TextInput | null>
}

// The field that a hardware scanner types into. The scanner software types the code and ends it with Enter (the keyboard wedge, see
// src/scan/README.md). The soft keyboard stays away, the focus stays after Enter, and a line says whether the field has the focus, because a
// scanner types into whatever has it. The ids: scan-input-area, scan-input-box, scan-input, scan-status and scan-status-dot.
export function ScanInput({ onScan, inputRef }: ScanInputProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  // What was typed last, read when Enter comes: a scanner types fast, and the state of a render may be one character behind.
  const typed = useRef('')

  function change(text: string) {
    typed.current = text
    setValue(text)
  }

  function submit() {
    const code = cleanScan(typed.current)
    typed.current = ''
    setValue('')
    if (code !== null) onScan(code)
  }

  return (
    <Pressable
      testID="scan-input-area"
      accessible={false}
      onPress={() => inputRef.current?.focus()}
      style={{ gap: theme.spacing.sm }}
    >
      <View
        testID="scan-input-box"
        style={{
          height: theme.layout.floatingFieldHeight,
          justifyContent: 'center',
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.medium,
          borderWidth: theme.layout.borderWidth,
          borderColor: focused ? theme.colors.primary : theme.colors.fieldBorder,
          backgroundColor: theme.colors.fieldFill,
        }}
      >
        <TextInput
          ref={inputRef}
          testID="scan-input"
          accessibilityLabel={messages.scan.inputLabel}
          value={value}
          onChangeText={change}
          onSubmitEditing={submit}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          showSoftInputOnFocus={false}
          submitBehavior="submit"
          returnKeyType="done"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          style={{
            margin: 0,
            padding: 0,
            color: theme.colors.text,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.bodyLarge,
          }}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <View
          testID="scan-status-dot"
          style={{
            width: theme.spacing.sm,
            height: theme.spacing.sm,
            borderRadius: theme.radius.pill,
            backgroundColor: focused ? theme.colors.success : theme.colors.warning,
          }}
        />
        <Text
          testID="scan-status"
          style={{
            flex: 1,
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.bodySmall,
            lineHeight: theme.typography.lineHeight.bodySmall,
          }}
        >
          {focused ? messages.scan.ready : messages.scan.notReady}
        </Text>
      </View>
    </Pressable>
  )
}
