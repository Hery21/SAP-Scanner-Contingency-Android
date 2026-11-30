import { Pressable, Text, View } from 'react-native'
import { kindWord } from '../../devtools/menuBuilder/guide'
import { sameSelection, type Selection, type TreeRow } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, Hint, Section } from './parts'

type OutlinePanelProps = {
  rows: readonly TreeRow[]
  selected: Selection | null
  onSelect: (selection: Selection) => void
  onMove: (step: -1 | 1) => void
  onRemove: () => void
  title: string
  // What the card is for, in a sentence.
  intro: string
  // What to say when there is nothing in it yet.
  emptyText: string
}

// What has been built so far, as an outline: a tile, the submenus and screens inside it, in the order of the menu. A press selects a row, and the buttons under the list are
// for the row that is selected. A tile keeps its place (the menu puts it where its tile is), so a tile is only deleted.
export function OutlinePanel({
  rows,
  selected,
  onSelect,
  onMove,
  onRemove,
  title,
  intro,
  emptyText,
}: OutlinePanelProps) {
  const { theme } = useAppTheme()
  const canMove = selected !== null && selected.kind !== 'category'
  return (
    <Section title={title} intro={intro} testID="tree-panel">
      {rows.length === 0 ? <Hint testID="tree-empty">{emptyText}</Hint> : null}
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
                {kindWord(row.kind) + ' · ' + row.detail}
              </Text>
            </Pressable>
          )
        })}
      </View>
      {rows.length === 0 ? null : (
        <View style={{ gap: theme.spacing.xs }}>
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
            <Chip
              label="Delete"
              disabled={selected === null}
              onPress={onRemove}
              testID="tree-delete"
            />
          </ChipRow>
          <Hint testID="tree-help">
            Move changes the order inside a tile or submenu. Delete takes away the selected row and
            everything inside it. Nothing is saved until you Apply (step 4), and &quot;Discard
            changes&quot; brings back what you deleted.
          </Hint>
        </View>
      )}
    </Section>
  )
}
