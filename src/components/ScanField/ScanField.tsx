import type { RefObject } from 'react'
import { Text, View, type TextInput } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { ScanInput } from '../ScanInput/ScanInput'

export type ScanFieldProps = {
  // The label of the field, from the spec (Batch).
  label: string
  // The form above is complete, so a scan is allowed (rule B2 of src/spec/README.md).
  ready: boolean
  // What is said instead of the field while it is not ready.
  lockedText: string
  onScan: (code: string) => void
  inputRef: RefObject<TextInput | null>
  // The parts add -label and -locked.
  testID?: string
}

// The barcode field of a screen: the field that the scanner types into (ScanInput, unit 3.0), under its label, once the form above it is complete. Before
// that it is a box that says why a scan cannot be taken yet, so that a scanner that fires into nothing is not a mystery. There is no field to focus while it
// is locked, so the reference of the field is empty then.
export function ScanField({ label, ready, lockedText, onScan, inputRef, testID }: ScanFieldProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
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
        <ScanInput onScan={onScan} inputRef={inputRef} />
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
