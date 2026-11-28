import { Pressable, Text, View } from 'react-native'
import { sameSelection, type Selection, type TreeRow } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, Hint, Section } from './parts'

type TreePanelProps = {
  rows: readonly TreeRow[]
  selected: Selection | null
  onSelect: (selection: Selection) => void
  onMove: (step: -1 | 1) => void
  onRemove: () => void
}

// The menu that the builder made: its categories, and under each the groups and screens, in the order of the menu. A press selects one, and the actions under the list
// are for what is selected. A category keeps its place (the menu puts it where its tile is), so it is only deleted.
export function TreePanel({ rows, selected, onSelect, onMove, onRemove }: TreePanelProps) {
  const { theme } = useAppTheme()
  const canMove = selected !== null && selected.kind !== 'category'
  return (
    <Section title="Menu" testID="tree-panel">
      {rows.length === 0 ? (
        <Hint testID="tree-empty">Nothing here yet. Add a category below.</Hint>
      ) : null}
      <View style={{ gap: theme.spacing.xs }}>
        {rows.map((row) => {
          const isSelected = sameSelection(selected, row.selection)
          return (
            <Pressable
              key={row.key}
              accessibilityRole="button"
              accessibilityLabel={row.kind + ' ' + row.title}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(row.selection)}
              testID={'tree-row-' + row.key}
              style={{
                minHeight: theme.layout.touchTargetMinimum,
                justifyContent: 'center',
                paddingVertical: theme.spacing.xs,
                paddingRight: theme.spacing.md,
                paddingLeft: theme.spacing.md + row.depth * theme.spacing.xl,
                borderRadius: theme.radius.medium,
                borderWidth: theme.layout.borderWidth,
                borderColor: isSelected ? theme.colors.primary : 'transparent',
                backgroundColor: isSelected ? theme.colors.infoContainer : 'transparent',
              }}
            >
              <Text
                style={{
                  color: theme.colors.text,
                  fontFamily:
                    row.kind === 'screen'
                      ? theme.typography.family.regular
                      : theme.typography.family.bold,
                  fontSize: theme.typography.size.body,
                  lineHeight: theme.typography.lineHeight.body,
                }}
              >
                {row.title}
              </Text>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.family.regular,
                  fontSize: theme.typography.size.caption,
                  lineHeight: theme.typography.lineHeight.caption,
                }}
              >
                {row.kind + ' · ' + row.detail}
              </Text>
            </Pressable>
          )
        })}
      </View>
      <ChipRow>
        <Chip
          label="Move up"
          accessibilityLabel="Move up"
          disabled={!canMove}
          onPress={() => onMove(-1)}
          testID="tree-up"
        />
        <Chip
          label="Move down"
          accessibilityLabel="Move down"
          disabled={!canMove}
          onPress={() => onMove(1)}
          testID="tree-down"
        />
        <Chip label="Delete" disabled={selected === null} onPress={onRemove} testID="tree-delete" />
      </ChipRow>
    </Section>
  )
}
