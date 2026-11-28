import { useState } from 'react'
import { View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { TextField } from '../../components/TextField/TextField'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, Hint, Section } from './parts'

export type AddKind = 'category' | 'group' | 'screen'
export type IconChoice = { readonly id: string; readonly takeOver: boolean }

type AddPanelProps = {
  // The place that a group or a screen goes into, as the words "apr / more", or null when nothing is selected.
  into: string | null
  // The icons that exist and are not used by a category yet, the ones of a "not available yet" tile first.
  icons: readonly IconChoice[]
  // The inputs start again when this changes (a node was added, and it is selected now).
  resetKey: string
  onAdd: (kind: AddKind, id: string, titleEn: string, titleId: string) => void
}

const KINDS: readonly { kind: AddKind; label: string }[] = [
  { kind: 'category', label: 'Category' },
  { kind: 'group', label: 'Group' },
  { kind: 'screen', label: 'Screen' },
]

// Adds a category, a group or a screen. The id of a category is the name of its icon: the icons that exist are offered, and one that is a "not available yet" tile of
// the menu is taken over by the category (the tile has the same id). Any other id is allowed, and the tile has no icon until the developer draws one.
// What is being added (the kind) stays when an item was added, so that several can be added in a row. What was typed is in AddForm, which starts again from nothing when
// the key changes: React gives a component with another key a new state (https://react.dev/learn/you-might-not-need-an-effect), so no effect has to clear it.
export function AddPanel({ into, icons, resetKey, onAdd }: AddPanelProps) {
  const [kind, setKind] = useState<AddKind>('category')
  const needsPlace = kind !== 'category'
  return (
    <Section title="Add" testID="add-panel">
      <ChipRow>
        {KINDS.map((item) => (
          <Chip
            key={item.kind}
            label={item.label}
            radio
            selected={kind === item.kind}
            onPress={() => setKind(item.kind)}
            testID={'add-kind-' + item.kind}
          />
        ))}
      </ChipRow>
      <Hint testID="add-into">
        {needsPlace
          ? into === null
            ? 'Select a category or a group first: the ' + kind + ' goes into it.'
            : 'Goes into ' + into + '.'
          : 'A category is a tile of Home.'}
      </Hint>
      <AddForm key={resetKey} kind={kind} icons={icons} onAdd={onAdd} />
    </Section>
  )
}

type AddFormProps = {
  kind: AddKind
  icons: readonly IconChoice[]
  onAdd: (kind: AddKind, id: string, titleEn: string, titleId: string) => void
}

function AddForm({ kind, icons, onAdd }: AddFormProps) {
  const { theme } = useAppTheme()
  const [id, setId] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [titleId, setTitleId] = useState('')
  return (
    <View style={{ gap: theme.spacing.md }}>
      {kind === 'category' ? (
        <View style={{ gap: theme.spacing.sm }}>
          <Hint>The id names the icon of the tile. Pick one, or type another id.</Hint>
          <ChipRow>
            {icons.map((icon) => (
              <Chip
                key={icon.id}
                label={icon.takeOver ? icon.id + ' (takes over a tile)' : icon.id}
                accessibilityLabel={icon.id}
                selected={id === icon.id}
                onPress={() => setId(icon.id)}
                testID={'add-icon-' + icon.id}
              />
            ))}
          </ChipRow>
        </View>
      ) : null}
      <TextField
        label={kind === 'screen' ? 'Name (the end of its id)' : 'Id'}
        value={id}
        onChangeText={setId}
        autoCapitalize="none"
        autoCorrect={false}
        testID="add-id"
      />
      <TextField
        label="Title in English"
        value={titleEn}
        onChangeText={setTitleEn}
        testID="add-title-en"
      />
      <TextField
        label="Title in Indonesian"
        value={titleId}
        onChangeText={setTitleId}
        testID="add-title-id"
      />
      <Button
        label={'Add ' + kind}
        onPress={() => onAdd(kind, id, titleEn, titleId)}
        testID="add-submit"
      />
    </View>
  )
}
