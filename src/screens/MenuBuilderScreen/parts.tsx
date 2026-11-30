import type { PropsWithChildren } from 'react'
import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

// The small pieces that the cards of the menu builder page are made of. The page is a tool for the developer, in English (the texts that it edits are in both languages).

// A card with a heading, and under it, when there is one, a sentence that says what the card is for.
export function Section({
  title,
  intro,
  testID,
  children,
}: PropsWithChildren<{ title: string; intro?: string; testID?: string }>) {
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
      <View style={{ gap: theme.spacing.xs }}>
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
        {intro === undefined ? null : <Hint>{intro}</Hint>}
      </View>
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

// A box that explains: what the thing on this step is, in a few plain lines.
export function Explain({
  title,
  lines,
  testID,
}: {
  title: string
  lines: readonly string[]
  testID?: string
}) {
  const { theme } = useAppTheme()
  return (
    <View
      testID={testID}
      style={{
        gap: theme.spacing.xs,
        padding: theme.spacing.md,
        borderRadius: theme.radius.medium,
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.primary,
        backgroundColor: theme.colors.fieldFill,
      }}
    >
      <Text
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.semibold,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {title}
      </Text>
      {lines.map((line, at) => (
        <Text
          key={String(at)}
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.bodySmall,
            lineHeight: theme.typography.lineHeight.bodySmall,
          }}
        >
          {line}
        </Text>
      ))}
    </View>
  )
}

// An input with what it is for written under it: every input of the page has one, so that nobody has to guess. The help is required on purpose.
export function FieldBlock({
  help,
  example,
  testID,
  children,
}: PropsWithChildren<{ help: string; example?: string; testID?: string }>) {
  const { theme } = useAppTheme()
  return (
    <View style={{ gap: theme.spacing.xs }}>
      {children}
      <Hint testID={testID}>{example === undefined ? help : help + ' Example: ' + example}</Hint>
    </View>
  )
}
