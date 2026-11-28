import type { PropsWithChildren } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

// The small pieces that the panels of the menu builder page are made of. The page is a tool for the developer, in English only (the texts that it edits are in both languages).

// A card with a heading.
export function Section({
  title,
  testID,
  children,
}: PropsWithChildren<{ title: string; testID?: string }>) {
  const { theme } = useAppTheme()
  return (
    <View
      testID={testID}
      style={{
        gap: theme.spacing.md,
        padding: theme.spacing.lg,
        borderRadius: theme.radius.large,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.titleSmall,
          lineHeight: theme.typography.lineHeight.titleSmall,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  )
}

export function Hint({ children, testID }: PropsWithChildren<{ testID?: string }>) {
  const { theme } = useAppTheme()
  return (
    <Text
      testID={testID}
      style={{
        color: theme.colors.textSecondary,
        fontFamily: theme.typography.family.regular,
        fontSize: theme.typography.size.bodySmall,
        lineHeight: theme.typography.lineHeight.bodySmall,
      }}
    >
      {children}
    </Text>
  )
}

type ChipProps = {
  label: string
  onPress: () => void
  selected?: boolean
  disabled?: boolean
  // One of a group of which one is chosen: a screen reader says "radio", and "checked" for the chosen one. Without it the chip is a button.
  radio?: boolean
  // What a screen reader says, when the label is a sign (an arrow).
  accessibilityLabel?: string
  testID?: string
}

// A choice or a small action, as high as a touch target.
export function Chip({
  label,
  onPress,
  selected = false,
  disabled = false,
  radio = false,
  accessibilityLabel,
  testID,
}: ChipProps) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      accessibilityRole={radio ? 'radio' : 'button'}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={radio ? { checked: selected, disabled } : { selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={{
        minHeight: theme.layout.touchTargetMinimum,
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.md,
        borderRadius: theme.radius.medium,
        borderWidth: theme.layout.borderWidth,
        borderColor: selected ? theme.colors.primary : theme.colors.fieldBorder,
        backgroundColor: selected ? theme.colors.infoContainer : theme.colors.fieldFill,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Text
        style={{
          color: theme.colors.text,
          fontFamily: selected ? theme.typography.family.semibold : theme.typography.family.regular,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {label}
      </Text>
    </Pressable>
  )
}

export function ChipRow({ children }: PropsWithChildren) {
  const { theme } = useAppTheme()
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm }}>
      {children}
    </View>
  )
}

// A message that a screen reader announces: an error is red, and anything else is the colour of a notice.
export function NoticeBox({
  text,
  kind,
  testID,
}: {
  text: string
  kind: 'error' | 'info'
  testID?: string
}) {
  const { theme } = useAppTheme()
  return (
    <View
      accessibilityLiveRegion="polite"
      testID={testID}
      style={{
        padding: theme.spacing.md,
        borderRadius: theme.radius.medium,
        backgroundColor:
          kind === 'error' ? theme.colors.errorContainer : theme.colors.infoContainer,
      }}
    >
      <Text
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.medium,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {text}
      </Text>
    </View>
  )
}

// Lines of text in a fixed-width font, like the output of the runner.
export function MonoLines({ lines, testID }: { lines: readonly string[]; testID?: string }) {
  const { theme } = useAppTheme()
  return (
    <View
      testID={testID}
      style={{
        padding: theme.spacing.md,
        borderRadius: theme.radius.medium,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.fieldBorder,
        backgroundColor: theme.colors.fieldFill,
      }}
    >
      {lines.map((line, at) => (
        <Text
          key={String(at)}
          style={{
            color: theme.colors.text,
            fontFamily: 'monospace',
            fontSize: theme.typography.size.caption,
            lineHeight: theme.typography.lineHeight.caption,
          }}
        >
          {line}
        </Text>
      ))}
    </View>
  )
}
