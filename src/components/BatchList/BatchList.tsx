import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Icon } from '../Icon/Icon'

export type BatchListProps = {
  // The batches in the order that they came in. The list shows the newest first.
  batches: readonly string[]
  title: string
  emptyText: string
  // Pressing a row asks to remove its batch. Without it the rows are not buttons (the batches of an IWI cannot be removed).
  onPressBatch?: (batch: string) => void
  pressHint: string
  // The parts add -title, -empty and -row-<batch> (its cells are -row-<batch>-number and -row-<batch>-batch).
  testID?: string
}

// The scanned batches, the newest on top and tinted: a number badge, the batch code and a tick. The numbers count down from the newest.
// A list is a plain column and not a FlatList: a loading has as many batches as its Quantity, which is tens at most.
export function BatchList({
  batches,
  title,
  emptyText,
  onPressBatch,
  pressHint,
  testID,
}: BatchListProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  const rows = [...batches].reverse()
  return (
    <View testID={testID} style={{ gap: theme.spacing.sm }}>
      <Text
        accessibilityRole="header"
        testID={part('-title')}
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.bold,
          fontSize: theme.typography.size.bodyLarge,
          letterSpacing: theme.typography.tracking,
        }}
      >
        {title}
      </Text>
      {rows.length === 0 ? (
        <Text
          testID={part('-empty')}
          style={{
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.body,
          }}
        >
          {emptyText}
        </Text>
      ) : (
        <View
          style={{
            overflow: 'hidden',
            borderRadius: theme.radius.card,
            backgroundColor: theme.colors.surface,
            ...theme.shadow.card,
          }}
        >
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
                  minHeight: theme.layout.touchTargetMinimum + theme.spacing.lg,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingHorizontal: theme.spacing.lg,
                  borderTopWidth: index === 0 ? 0 : theme.layout.borderWidth,
                  borderTopColor: theme.colors.border,
                  backgroundColor: index === 0 ? theme.colors.successTint : theme.colors.surface,
                }}
              >
                <View
                  style={{
                    minWidth: 32,
                    height: 32,
                    paddingHorizontal: theme.spacing.xs,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: theme.radius.medium,
                    backgroundColor: theme.colors.navy,
                  }}
                >
                  <Text
                    testID={part('-row-' + batch + '-number')}
                    style={{
                      color: theme.colors.onNavy,
                      fontFamily: theme.typography.family.bold,
                      fontSize: theme.typography.size.body + 1,
                    }}
                  >
                    {number}
                  </Text>
                </View>
                <Text
                  testID={part('-row-' + batch + '-batch')}
                  style={{
                    flex: 1,
                    color: theme.colors.text,
                    fontFamily: theme.typography.family.bold,
                    fontSize: theme.typography.size.titleSmall,
                    letterSpacing: 0.2,
                  }}
                >
                  {batch}
                </Text>
                <Icon name="check" size={22} color={theme.colors.deepSuccess} />
              </Pressable>
            )
          })}
        </View>
      )}
    </View>
  )
}
