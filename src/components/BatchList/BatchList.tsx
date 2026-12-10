import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type BatchListProps = {
  // The batches in the order that they came in. The list shows the newest first.
  batches: readonly string[]
  title: string
  // The headings of the two columns of the PRD's table.
  numberLabel: string
  batchLabel: string
  emptyText: string
  // Pressing a row asks to remove its batch. Without it the rows are not buttons (the batches of an IWI cannot be removed).
  onPressBatch?: (batch: string) => void
  pressHint: string
  // The parts add -title, -empty and -row-<batch> (its cells are -row-<batch>-number and -row-<batch>-batch).
  testID?: string
}

// The scanned batches: the PRD's table of Number and Batch, the newest on top, the numbers counting down. A list is a plain column and not a FlatList:
// a loading has as many batches as its Quantity, which is tens at most.
export function BatchList({
  batches,
  title,
  numberLabel,
  batchLabel,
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
  const numberWidth = theme.layout.touchTargetMinimum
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
      <Text
        accessibilityRole="header"
        testID={part('-title')}
        style={{ ...cell, fontFamily: theme.typography.family.semibold }}
      >
        {title}
      </Text>
      {rows.length === 0 ? (
        <Text testID={part('-empty')} style={quiet}>
          {emptyText}
        </Text>
      ) : (
        <View>
          <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
            <Text style={[quiet, { width: numberWidth }]}>{numberLabel}</Text>
            <Text style={quiet}>{batchLabel}</Text>
          </View>
          {rows.map((batch, index) => {
            const number = rows.length - index
            return (
              <Pressable
                key={batch}
                disabled={onPressBatch === undefined}
                accessibilityRole={onPressBatch === undefined ? 'text' : 'button'}
                accessibilityLabel={number + ', ' + batch}
                accessibilityHint={onPressBatch === undefined ? undefined : pressHint}
                onPress={() => onPressBatch?.(batch)}
                testID={part('-row-' + batch)}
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
                  testID={part('-row-' + batch + '-number')}
                  style={{ ...cell, width: numberWidth }}
                >
                  {number}
                </Text>
                <Text testID={part('-row-' + batch + '-batch')} style={{ ...cell, flexShrink: 1 }}>
                  {batch}
                </Text>
              </Pressable>
            )
          })}
        </View>
      )}
    </View>
  )
}
