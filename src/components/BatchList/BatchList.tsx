import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { formatClockTime } from '../../utils/formatClockTime/formatClockTime'

export type BatchListProps = {
  // The batches in the order that they came in. The list shows the newest first.
  batches: readonly string[]
  // When each batch was scanned. A batch with no time shows none.
  times?: Readonly<Record<string, number>>
  title: string
  // "Latest first", shown once there is a batch.
  latestFirst: string
  emptyText: string
  // Pressing a row asks to remove its batch. Without it the rows are not buttons (the batches of an IWI cannot be removed).
  onPressBatch?: (batch: string) => void
  pressHint: string
  // The parts add -title, -empty and -row-<batch> (the batch and its time are -row-<batch>-batch and -row-<batch>-time).
  testID?: string
}

// The scanned batches: a title with "Latest first" at the right, and a row for each batch with its time. A list is a plain column and not a FlatList:
// a loading has as many batches as its Quantity, which is tens at most.
export function BatchList({
  batches,
  times,
  title,
  latestFirst,
  emptyText,
  onPressBatch,
  pressHint,
  testID,
}: BatchListProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  const cell = {
    color: theme.colors.text,
    fontFamily: theme.typography.family.regular,
    fontSize: theme.typography.size.body,
    lineHeight: theme.typography.lineHeight.body,
  }
  const quiet = {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.bodySmall,
    lineHeight: theme.typography.lineHeight.bodySmall,
  }
  const rows = [...batches].reverse()
  return (
    <View
      testID={testID}
      style={{
        gap: theme.spacing.sm,
        padding: theme.spacing.lg,
        borderRadius: theme.radius.large,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surfaceRaised,
        ...theme.shadow.card,
      }}
    >
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.spacing.md }}
      >
        <Text
          accessibilityRole="header"
          testID={part('-title')}
          style={{ ...cell, flexShrink: 1, fontFamily: theme.typography.family.semibold }}
        >
          {title}
        </Text>
        {rows.length === 0 ? null : <Text style={quiet}>{latestFirst}</Text>}
      </View>
      {rows.length === 0 ? (
        <Text testID={part('-empty')} style={quiet}>
          {emptyText}
        </Text>
      ) : (
        <View>
          {rows.map((batch) => {
            const at = times?.[batch]
            const time = at === undefined ? null : formatClockTime(at)
            return (
              <Pressable
                key={batch}
                disabled={onPressBatch === undefined}
                accessibilityRole={onPressBatch === undefined ? 'text' : 'button'}
                accessibilityLabel={time === null ? batch : batch + ', ' + time}
                accessibilityHint={onPressBatch === undefined ? undefined : pressHint}
                onPress={() => onPressBatch?.(batch)}
                testID={part('-row-' + batch)}
                style={{
                  minHeight: theme.layout.touchTargetMinimum,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: theme.spacing.md,
                  borderTopWidth: theme.layout.borderWidth,
                  borderTopColor: theme.colors.border,
                }}
              >
                <Text testID={part('-row-' + batch + '-batch')} style={{ ...cell, flexShrink: 1 }}>
                  {batch}
                </Text>
                {time === null ? null : (
                  <Text testID={part('-row-' + batch + '-time')} style={cell}>
                    {time}
                  </Text>
                )}
              </Pressable>
            )
          })}
        </View>
      )}
    </View>
  )
}
