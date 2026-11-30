import type { PropsWithChildren, ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Icon, isIconName } from '../../components/Icon/Icon'
import { useAppTheme } from '../../theme/useAppTheme'

// The cards of the page: a tile of Home, an entry of a tile, and the dotted card with a plus that adds one. They are drawn like the app draws them (an icon, a name), so that
// the page shows what is being built and not a list of controls about it.

export function CardGrid({ testID, children }: PropsWithChildren<{ testID?: string }>) {
  const { theme } = useAppTheme()
  return (
    <View testID={testID} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}>
      {children}
    </View>
  )
}

// The icon of a tile when there is one with the name of its code name, and a round mark with its first letter when there is not.
export function TileIcon({ id, title, testID }: { id: string; title: string; testID: string }) {
  const { theme } = useAppTheme()
  if (isIconName(id)) return <Icon name={id} size={32} />
  return (
    <View
      testID={testID}
      style={{
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.fieldFill,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.fieldBorder,
      }}
    >
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.body,
        }}
      >
        {title.charAt(0).toUpperCase()}
      </Text>
    </View>
  )
}

type CardProps = {
  icon: ReactNode
  title: string
  note: string
  // What a screen reader says for a card that can be pressed.
  label: string
  onPress?: () => void
  selected?: boolean
  // Buttons under the card (earlier, later, delete).
  footer?: ReactNode
  testID: string
  titleTestID: string
  noteTestID: string
}

const CARD_WIDTH = { flexBasis: 190, flexGrow: 1, maxWidth: 300, minHeight: 112 } as const

export function Card({
  icon,
  title,
  note,
  label,
  onPress,
  selected = false,
  footer,
  testID,
  titleTestID,
  noteTestID,
}: CardProps) {
  const { theme } = useAppTheme()
  const inside = (
    <>
      {icon}
      <Text
        testID={titleTestID}
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {title}
      </Text>
      <Text
        testID={noteTestID}
        style={{
          color: theme.colors.textSecondary,
          fontFamily: theme.typography.family.regular,
          fontSize: theme.typography.size.caption,
          lineHeight: theme.typography.lineHeight.caption,
        }}
      >
        {note}
      </Text>
    </>
  )
  const inner = { gap: theme.spacing.xs, padding: theme.spacing.md }
  return (
    <View
      style={{
        ...CARD_WIDTH,
        borderRadius: theme.radius.large,
        borderWidth: selected ? 2 : theme.layout.borderWidth,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        backgroundColor: theme.colors.surface,
        overflow: 'hidden',
      }}
    >
      {onPress === undefined ? (
        <View testID={testID} style={inner}>
          {inside}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={onPress}
          testID={testID}
          style={inner}
        >
          {inside}
        </Pressable>
      )}
      {footer === undefined ? null : (
        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: theme.spacing.xs,
            padding: theme.spacing.sm,
            borderTopWidth: theme.layout.borderWidth,
            borderTopColor: theme.colors.border,
          }}
        >
          {footer}
        </View>
      )}
    </View>
  )
}

type PlusCardProps = {
  label: string
  // The sentence under the plus that says what it does.
  note: string
  onPress: () => void
  // A long bar instead of a card (for a field of a form).
  bar?: boolean
  testID: string
}

// The card with a dotted outline and a plus: it adds a new one.
export function PlusCard({ label, note, onPress, bar = false, testID }: PlusCardProps) {
  const { theme } = useAppTheme()
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      testID={testID}
      style={{
        ...(bar
          ? { width: '100%' as const, minHeight: 56, flexDirection: 'row' as const }
          : CARD_WIDTH),
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.sm,
        padding: theme.spacing.md,
        borderRadius: theme.radius.large,
        borderWidth: 2,
        borderStyle: 'dotted',
        borderColor: theme.colors.primary,
        backgroundColor: theme.colors.background,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 2,
          borderStyle: 'dotted',
          borderColor: theme.colors.primary,
        }}
      >
        <Text
          style={{
            color: theme.colors.primary,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.titleSmall,
            lineHeight: theme.typography.lineHeight.titleSmall,
          }}
        >
          +
        </Text>
      </View>
      <View style={{ alignItems: bar ? 'flex-start' : 'center' }}>
        <Text
          style={{
            color: theme.colors.primary,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {label}
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.caption,
            lineHeight: theme.typography.lineHeight.caption,
          }}
        >
          {note}
        </Text>
      </View>
    </Pressable>
  )
}
