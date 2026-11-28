import { useState } from 'react'
import { Text, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { SelectField, type SelectRow } from '../../components/SelectField/SelectField'
import { TextField } from '../../components/TextField/TextField'
import type { BuilderAction } from '../../devtools/menuBuilder/builderReducer'
import { LIBRARY_FIELDS } from '../../devtools/menuBuilder/screenEdit'
import type { ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, Hint } from './parts'

type FieldsPanelProps = {
  spec: ScreenSpec
  dispatch: (action: BuilderAction) => void
}

type NewKind = 'text' | 'select'

// The fields of the selected screen, in the order that the screen draws them inside each card. A field is taken from the library of src/spec/fields.ts (so that it is the
// same on every screen), or made here: a text field, or a dropdown with a list of its own. A field that is made here is changed by taking it out and adding it again.
export function FieldsPanel({ spec, dispatch }: FieldsPanelProps) {
  const { theme } = useAppTheme()
  const [kind, setKind] = useState<NewKind>('text')
  const count = spec.fields.length

  const has = new Set(spec.fields.map((field) => field.id))
  const rows: SelectRow[] = LIBRARY_FIELDS.filter((entry) => !has.has(entry.field.id)).map(
    (entry) => ({
      value: entry.key,
      label: entry.key + ' · ' + entry.field.label.en,
      selected: false,
    }),
  )

  return (
    <View style={{ gap: theme.spacing.md }} testID="fields-panel">
      <Text
        accessibilityRole="header"
        style={{
          color: theme.colors.text,
          fontFamily: theme.typography.family.semibold,
          fontSize: theme.typography.size.bodyLarge,
          lineHeight: theme.typography.lineHeight.bodyLarge,
        }}
      >
        Fields
      </Text>
      <View style={{ gap: theme.spacing.xs }}>
        {spec.fields.map((field, at) => (
          <View
            key={field.id}
            testID={'field-row-' + field.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: theme.spacing.sm,
            }}
          >
            <View style={{ flex: 1, minWidth: 180 }}>
              <Text
                style={{
                  color: theme.colors.text,
                  fontFamily: theme.typography.family.medium,
                  fontSize: theme.typography.size.body,
                  lineHeight: theme.typography.lineHeight.body,
                }}
              >
                {field.label.en}
              </Text>
              <Hint>
                {field.id + ' · ' + field.kind + ' · ' + (field.section ?? 'transaction')}
              </Hint>
            </View>
            <ChipRow>
              <Chip
                label={'\u2191'}
                accessibilityLabel={'Move ' + field.id + ' up'}
                disabled={at === 0}
                onPress={() => dispatch({ type: 'moveField', id: field.id, step: -1 })}
                testID={'field-up-' + field.id}
              />
              <Chip
                label={'\u2193'}
                accessibilityLabel={'Move ' + field.id + ' down'}
                disabled={at === count - 1}
                onPress={() => dispatch({ type: 'moveField', id: field.id, step: 1 })}
                testID={'field-down-' + field.id}
              />
              <Chip
                label="Remove"
                accessibilityLabel={'Remove ' + field.id}
                onPress={() => dispatch({ type: 'removeField', id: field.id })}
                testID={'field-remove-' + field.id}
              />
            </ChipRow>
          </View>
        ))}
      </View>
      <SelectField
        label="Add a field of the library"
        valueText=""
        rows={rows}
        onChange={(key) => dispatch({ type: 'addLibraryField', key })}
        placeholder="Pick a field"
        title="Fields of the library"
        closeLabel="Close"
        lockedHint=""
        noOptionsText="The screen has all of them."
        testID="field-library"
      />
      <Hint>Or make a field that only this screen has:</Hint>
      <ChipRow>
        <Chip
          label="Text"
          radio
          selected={kind === 'text'}
          onPress={() => setKind('text')}
          testID="new-field-text"
        />
        <Chip
          label="Dropdown"
          radio
          selected={kind === 'select'}
          onPress={() => setKind('select')}
          testID="new-field-select"
        />
      </ChipRow>
      <NewFieldForm key={spec.id + ':' + String(count)} kind={kind} dispatch={dispatch} />
    </View>
  )
}

type NewFieldFormProps = {
  kind: NewKind
  dispatch: (action: BuilderAction) => void
}

// What was typed for a new field. It starts again from nothing when its key changes (another screen, or a field that was added or taken out): React gives a component with
// another key a new state, so no effect has to clear it (https://react.dev/learn/you-might-not-need-an-effect).
function NewFieldForm({ kind, dispatch }: NewFieldFormProps) {
  const [id, setId] = useState('')
  const [labelEn, setLabelEn] = useState('')
  const [labelId, setLabelId] = useState('')
  const [numeric, setNumeric] = useState(false)
  const [optionsText, setOptionsText] = useState('')
  const { theme } = useAppTheme()
  return (
    <View style={{ gap: theme.spacing.md }}>
      <TextField
        label="Id of the field"
        value={id}
        onChangeText={setId}
        autoCapitalize="none"
        autoCorrect={false}
        testID="new-field-id"
      />
      <TextField
        label="Label in English"
        value={labelEn}
        onChangeText={setLabelEn}
        testID="new-field-label-en"
      />
      <TextField
        label="Label in Indonesian"
        value={labelId}
        onChangeText={setLabelId}
        testID="new-field-label-id"
      />
      {kind === 'text' ? (
        <ChipRow>
          <Chip
            label="Numbers only"
            radio
            selected={numeric}
            onPress={() => setNumeric(!numeric)}
            testID="new-field-numeric"
          />
        </ChipRow>
      ) : (
        <View style={{ gap: theme.spacing.xs }}>
          <TextField
            label="Choices"
            value={optionsText}
            onChangeText={setOptionsText}
            autoCapitalize="none"
            autoCorrect={false}
            testID="new-field-options"
          />
          <Hint>
            One choice is value|English|Indonesian, and a ; goes between choices: A|Morning|Pagi;
            B|Night|Malam
          </Hint>
        </View>
      )}
      <Button
        label={kind === 'text' ? 'Add text field' : 'Add dropdown'}
        onPress={() =>
          kind === 'text'
            ? dispatch({ type: 'addTextField', id, labelEn, labelId, numeric })
            : dispatch({ type: 'addSelectField', id, labelEn, labelId, optionsText })
        }
        testID="new-field-submit"
      />
    </View>
  )
}
