import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type SegmentOption<T extends string> = {
  value: T
  // The text of the option, and its name for a screen reader.
  label: string
  testID?: string
}

export type SegmentedControlProps<T extends string> = {
  // Shown above the control, and the name of the group for a screen reader.
  label: string
  options: readonly SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
  // The group gets testID, its label testID plus -label. An option gets its own testID.
  testID?: string
}

// One choice out of a few, as one rounded track in the look of the fields, with equal segments. The chosen segment is filled with the
// primary colour. It is a radio group for a screen reader. The language switch and the theme switch are made of it.
// shortcut: the chosen segment does not slide, it changes at once. Add a sliding thumb when it can be checked on a device.
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  testID,
}: SegmentedControlProps<T>) {
  const { theme } = useAppTheme()
  return (
    <View style={{ gap: theme.spacing.xs }}>
      <Text
        testID={testID === undefined ? undefined : testID + '-label'}
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.bodySmall,
          lineHeight: theme.typography.lineHeight.bodySmall,
        }}
      >
        {label}
      </Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        testID={testID}
        style={{
          flexDirection: 'row',
          overflow: 'hidden',
          borderRadius: theme.radius.medium,
          borderWidth: theme.layout.borderWidth,
          borderColor: theme.colors.fieldBorder,
          backgroundColor: theme.colors.fieldFill,
        }}
      >
        {options.map((option) => {
          const chosen = option.value === value
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: chosen }}
              onPress={() => {
                if (!chosen) onChange(option.value)
              }}
              testID={option.testID}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: theme.layout.touchTargetMinimum,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: theme.spacing.sm,
                backgroundColor: chosen ? theme.colors.primary : 'transparent',
                opacity: pressed && !chosen ? theme.opacity.pressed : 1,
              })}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: chosen ? theme.colors.onPrimary : theme.colors.text,
                  fontFamily: chosen
                    ? theme.typography.family.semibold
                    : theme.typography.family.medium,
                  fontSize: theme.typography.size.body,
                  lineHeight: theme.typography.lineHeight.body,
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
