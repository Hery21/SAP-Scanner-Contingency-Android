import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type BatchListProps = {
  // The batches in the order that they came in. The list shows the newest first, with the number of its place counted down (the PRD asks for a
  // descending number).
  batches: readonly string[]
  // "3 of 5", or nothing on a screen that has no count.
  progress: string | null
  title: string
  emptyText: string
  numberHeader: string
  batchHeader: string
  // Pressing a row asks to remove its batch. Without it the rows are not buttons (the batches of an IWI cannot be removed).
  onPressBatch?: (batch: string) => void
  pressHint: string
  // The parts add -title, -progress, -empty and -row-<batch> (the number and the batch are -row-<batch>-number and -row-<batch>-batch).
  testID?: string
}

// The table of the scanned barcodes: a title with the count, a header with the two columns of the PRD (No, Batch), and a row for each batch. A list is
// a plain column and not a FlatList: a loading has as many batches as its Quantity, which is tens at most.
export function BatchList({
  batches,
  progress,
  title,
  emptyText,
  numberHeader,
  batchHeader,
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
  const header = {
    color: theme.colors.textSecondary,
    fontFamily: theme.typography.family.medium,
    fontSize: theme.typography.size.bodySmall,
    lineHeight: theme.typography.lineHeight.bodySmall,
  }
  const rows = batches.map((batch, at) => ({ batch, number: at + 1 })).reverse()
  return (
    <View
      testID={testID}
      style={{
        gap: theme.spacing.sm,
        padding: theme.spacing.lg,
        borderRadius: theme.radius.large,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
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
        {progress === null ? null : (
          <Text testID={part('-progress')} accessibilityLiveRegion="polite" style={header}>
            {progress}
          </Text>
        )}
      </View>
      {rows.length === 0 ? (
        <Text testID={part('-empty')} style={header}>
          {emptyText}
        </Text>
      ) : (
        <View>
          <View
            style={{ flexDirection: 'row', gap: theme.spacing.md, paddingBottom: theme.spacing.xs }}
          >
            <Text style={{ ...header, width: theme.layout.touchTargetMinimum }}>
              {numberHeader}
            </Text>
            <Text style={{ ...header, flex: 1 }}>{batchHeader}</Text>
          </View>
          {rows.map((row) => (
            <Pressable
              key={row.batch}
              disabled={onPressBatch === undefined}
              accessibilityRole={onPressBatch === undefined ? 'text' : 'button'}
              accessibilityLabel={String(row.number) + ', ' + row.batch}
              accessibilityHint={onPressBatch === undefined ? undefined : pressHint}
              onPress={() => onPressBatch?.(row.batch)}
              testID={part('-row-' + row.batch)}
              style={{
                minHeight: theme.layout.touchTargetMinimum,
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                borderTopWidth: theme.layout.borderWidth,
                borderTopColor: theme.colors.border,
              }}
            >
              <Text
                testID={part('-row-' + row.batch + '-number')}
                style={{ ...cell, width: theme.layout.touchTargetMinimum }}
              >
                {row.number}
              </Text>
              <Text testID={part('-row-' + row.batch + '-batch')} style={{ ...cell, flex: 1 }}>
                {row.batch}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  )
}
