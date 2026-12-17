import { Pressable, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type BatchListProps = {
  // The batches in the order that they came in. The list shows them in that order: the newest at the bottom.
  batches: readonly string[]
  title: string
  emptyText: string
  // Each row has a red button that removes its batch. Without it there is no button (the batches of an IWI cannot be removed).
  onRemoveBatch?: (batch: string) => void
  // The label of that button, as a screen reader says it before the batch.
  removeLabel: string
  // The parts add -title, -empty and -row-<batch> (its cells are -row-<batch>-number and -row-<batch>-batch).
  testID?: string
}

// The scanned batches, the newest at the bottom and tinted: a number badge, the batch code and a red remove button. The numbers count up.
// A list is a plain column and not a FlatList: a loading has as many batches as its Quantity, which is tens at most.
export function BatchList({
  batches,
  title,
  emptyText,
  onRemoveBatch,
  removeLabel,
  testID,
}: BatchListProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  const rows = batches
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
            const number = index + 1
            return (
              <View
                key={batch}
                accessible
                accessibilityLabel={number + ', ' + batch}
                testID={part('-row-' + batch)}
                style={{
                  minHeight: theme.layout.touchTargetMinimum + theme.spacing.lg,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  paddingHorizontal: theme.spacing.lg,
                  borderTopWidth: index === 0 ? 0 : theme.layout.borderWidth,
                  borderTopColor: theme.colors.border,
                  backgroundColor:
                    index === rows.length - 1 ? theme.colors.successTint : theme.colors.surface,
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
                {onRemoveBatch === undefined ? null : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={removeLabel + ' ' + batch}
                    onPress={() => onRemoveBatch(batch)}
                    testID={part('-row-' + batch + '-remove')}
                    style={{
                      minHeight: theme.layout.touchTargetMinimum - theme.spacing.xs,
                      justifyContent: 'center',
                      paddingHorizontal: theme.spacing.md,
                      borderRadius: theme.radius.button,
                      borderWidth: theme.layout.inputBorderWidth,
                      borderColor: theme.colors.error,
                      backgroundColor: theme.colors.errorContainer,
                    }}
                  >
                    <Text
                      style={{
                        color: theme.colors.error,
                        fontFamily: theme.typography.family.bold,
                        fontSize: theme.typography.size.body,
                      }}
                    >
                      {removeLabel}
                    </Text>
                  </Pressable>
                )}
              </View>
            )
          })}
        </View>
      )}
    </View>
  )
}
