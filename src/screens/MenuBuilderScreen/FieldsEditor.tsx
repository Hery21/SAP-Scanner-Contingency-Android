import { useState } from 'react'
import { Text, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { SelectField, type SelectRow } from '../../components/SelectField/SelectField'
import { TextField } from '../../components/TextField/TextField'
import type { BuilderAction } from '../../devtools/menuBuilder/builderReducer'
import { cardOf, describeField, idFromTitle } from '../../devtools/menuBuilder/guide'
import { LIBRARY_FIELDS } from '../../devtools/menuBuilder/screenEdit'
import { parseOptions } from '../../devtools/menuBuilder/treeRows'
import type { ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, FieldBlock, Hint, Section } from './parts'

type FieldsEditorProps = {
  spec: ScreenSpec
  dispatch: (action: BuilderAction) => void
}

type NewKind = 'text' | 'select'

// The fields of the selected screen, in the order that the screen draws them inside each card. A field is taken from the library (so that it is the same on every screen), or
// made here: a text box, or a dropdown with a list of its own. A field that is made here is changed by taking it out and adding it again.
export function FieldsEditor({ spec, dispatch }: FieldsEditorProps) {
  const { theme } = useAppTheme()
  const [kind, setKind] = useState<NewKind>('text')
  const count = spec.fields.length
  const has = new Set(spec.fields.map((field) => field.id))
  const rows: SelectRow[] = LIBRARY_FIELDS.filter((entry) => !has.has(entry.field.id)).map(
    (entry) => ({
      value: entry.key,
      label: entry.field.label.en + ' (' + entry.key + '): ' + describeField(entry.field),
      selected: false,
    }),
  )
  return (
    <Section
      title={'Fields of "' + spec.title.en + '"'}
      intro="The boxes of this form. Operators see them in cards (Warehouse, Transaction, Storage), and inside a card in the order below."
      testID="fields-panel"
    >
      <View style={{ gap: theme.spacing.sm }}>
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
            <View style={{ flex: 1, minWidth: 200 }}>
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
              <Hint testID={'field-help-' + field.id}>
                {cardOf(field) + ' · ' + describeField(field) + ' · code name ' + field.id}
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
        {count === 0 ? (
          <Hint testID="fields-empty">The screen has no field yet. Add one below.</Hint>
        ) : null}
      </View>

      <FieldBlock help="Ready-made fields are the same on every screen, so they always look and behave the same. Each one already knows its card and what the server checks.">
        <SelectField
          label="Add a ready-made field"
          valueText=""
          rows={rows}
          onChange={(key) => dispatch({ type: 'addLibraryField', key })}
          placeholder="Pick a field"
          title="Ready-made fields"
          closeLabel="Close"
          lockedHint=""
          noOptionsText="This screen has all of them."
          testID="field-library"
        />
      </FieldBlock>

      <View style={{ gap: theme.spacing.sm }}>
        <Hint>Or make a field that only this screen has:</Hint>
        <ChipRow>
          <Chip
            label="Text box"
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
        <Hint testID="new-field-kind-help">
          {kind === 'text'
            ? 'Text box: the operator types in it, for example a ticket number.'
            : 'Dropdown: the operator picks one of the choices that you type below, for example a shift.'}
        </Hint>
      </View>
      <NewFieldForm key={spec.id + ':' + String(count)} kind={kind} dispatch={dispatch} />
    </Section>
  )
}

type NewFieldFormProps = {
  kind: NewKind
  dispatch: (action: BuilderAction) => void
}

// What was typed for a new field. It starts again from nothing when its key changes (another screen, or a field that was added or taken out): React gives a component with
// another key a new state, so no effect has to clear it.
function NewFieldForm({ kind, dispatch }: NewFieldFormProps) {
  const { theme } = useAppTheme()
  const [labelEn, setLabelEn] = useState('')
  const [labelId, setLabelId] = useState('')
  const [typedId, setTypedId] = useState('')
  const [idTyped, setIdTyped] = useState(false)
  const [numeric, setNumeric] = useState(false)
  const [optionsText, setOptionsText] = useState('')
  const id = idTyped ? typedId : idFromTitle(labelEn)
  const parsed = parseOptions(optionsText)
  const labelIdOrEn = labelId.trim() === '' ? labelEn : labelId
  const choices =
    optionsText.trim() === ''
      ? 'Nothing typed yet.'
      : parsed.ok
        ? 'Choices: ' +
          parsed.options
            .map((option) => option.value + ' = ' + option.label.en + ' / ' + option.label.id)
            .join('; ')
        : parsed.error
  return (
    <View style={{ gap: theme.spacing.md }}>
      <FieldBlock help="The text above the box on the form." example="Ticket number">
        <TextField
          label="Label in English"
          value={labelEn}
          onChangeText={setLabelEn}
          testID="new-field-label-en"
        />
      </FieldBlock>
      <FieldBlock help="The same label for when the app is in Indonesian. Leave it empty to use the English one.">
        <TextField
          label="Label in Indonesian (optional)"
          value={labelId}
          onChangeText={setLabelId}
          testID="new-field-label-id"
        />
      </FieldBlock>
      <FieldBlock help="Made from the English label, and used inside the files. Letters and digits only, starting with a small letter.">
        <TextField
          label="Code name (made for you)"
          value={id}
          onChangeText={(text) => {
            setTypedId(text)
            setIdTyped(true)
          }}
          autoCapitalize="none"
          autoCorrect={false}
          testID="new-field-id"
        />
      </FieldBlock>
      {idTyped ? (
        <Chip
          label="Use the code name made for you"
          onPress={() => {
            setIdTyped(false)
            setTypedId('')
          }}
          testID="new-field-id-auto"
        />
      ) : null}
      {kind === 'text' ? (
        <FieldBlock help="Opens the number keyboard and keeps what is typed as text, so a number like 00123 keeps its zeros.">
          <ChipRow>
            <Chip
              label="Numbers only"
              radio
              selected={numeric}
              onPress={() => setNumeric(!numeric)}
              testID="new-field-numeric"
            />
          </ChipRow>
        </FieldBlock>
      ) : (
        <View style={{ gap: theme.spacing.xs }}>
          <FieldBlock
            help="Type each choice as value|English|Indonesian, and put a ; between choices. The value is what is sent to the server."
            example="A|Morning|Pagi; B|Night|Malam"
          >
            <TextField
              label="Choices"
              value={optionsText}
              onChangeText={setOptionsText}
              autoCapitalize="none"
              autoCorrect={false}
              testID="new-field-options"
            />
          </FieldBlock>
          <Hint testID="new-field-parsed">{choices}</Hint>
        </View>
      )}
      <Button
        label={kind === 'text' ? 'Add text box' : 'Add dropdown'}
        onPress={() =>
          kind === 'text'
            ? dispatch({ type: 'addTextField', id, labelEn, labelId: labelIdOrEn, numeric })
            : dispatch({ type: 'addSelectField', id, labelEn, labelId: labelIdOrEn, optionsText })
        }
        testID="new-field-submit"
      />
    </View>
  )
}
