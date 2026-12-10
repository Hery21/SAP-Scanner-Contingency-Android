import { Platform, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'
import { ScanInput } from '../ScanInput/ScanInput'
import { ScannerStatus } from '../ScannerStatus/ScannerStatus'
import type { RefObject } from 'react'
import type { TextInput } from 'react-native'

export type ScanFieldProps = {
  // The label of the field, from the spec (Batch).
  label: string
  // The form above is complete, so a scan is allowed (rule B2 of src/spec/README.md).
  ready: boolean
  // What is said instead of the field while it is not ready.
  lockedText: string
  // What the card says when it is ready: press the scan button on the device.
  readyText: string
  onScan: (code: string) => void
  inputRef: RefObject<TextInput | null>
  // The parts add -label, -card and -locked.
  testID?: string
}

// The barcode field of a screen. Ready: a card with the scan symbol and the words "press the scan button on the device", above the field that the scanner
// types into (ScanInput, unit 3.0). Before the form is complete it is a box that says why a scan cannot be taken yet, so that a scanner that fires into
// nothing is not a mystery. There is no field to focus while it is locked, so the reference of the field is empty then.
export function ScanField({
  label,
  ready,
  lockedText,
  readyText,
  onScan,
  inputRef,
  testID,
}: ScanFieldProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  // The Android scanner sends a broadcast, so it needs no card, field or focus. Web and iOS have a typed field.
  if (ready && Platform.OS === 'android') return <ScannerStatus onScan={onScan} />
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text
        testID={part('-label')}
        accessibilityRole="header"
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.bodySmall,
          lineHeight: theme.typography.lineHeight.bodySmall,
        }}
      >
        {label}
      </Text>
      {ready ? (
        <View
          testID={part('-card')}
          style={{
            minHeight: theme.layout.scanCardMinHeight,
            justifyContent: 'center',
            alignItems: 'center',
            gap: theme.spacing.md,
            padding: theme.spacing.lg,
            borderRadius: theme.radius.card,
            backgroundColor: theme.colors.primaryContainer,
          }}
        >
          <Icon name="scan" size={theme.layout.scanIcon} />
          <Text
            style={{
              textAlign: 'center',
              color: theme.colors.text,
              fontFamily: theme.typography.family.semibold,
              fontSize: theme.typography.size.bodyLarge,
              lineHeight: theme.typography.lineHeight.bodyLarge,
            }}
          >
            {readyText}
          </Text>
          <View style={{ alignSelf: 'stretch' }}>
            <ScanInput onScan={onScan} inputRef={inputRef} />
          </View>
        </View>
      ) : (
        <View
          testID={part('-locked')}
          accessibilityLabel={label + ', ' + lockedText}
          accessible
          style={{
            minHeight: theme.layout.floatingFieldHeight,
            justifyContent: 'center',
            paddingHorizontal: theme.spacing.md,
            borderRadius: theme.radius.medium,
            borderWidth: theme.layout.borderWidth,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.fieldFill,
          }}
        >
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.body,
              lineHeight: theme.typography.lineHeight.body,
            }}
          >
            {lockedText}
          </Text>
        </View>
      )}
    </View>
  )
}
