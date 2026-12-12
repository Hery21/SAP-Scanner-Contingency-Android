import { Pressable, Text, View } from 'react-native'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import { CARD_NAMES } from '../../devtools/menuBuilder/guide'
import { accessOf } from '../../devtools/menuBuilder/treeRows'
import { groupBySection } from '../../spec/engine'
import type { FieldDef, ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { PlusCard } from './cards'
import { Hint } from './parts'

type FormCanvasProps = {
  spec: ScreenSpec
  lang: Language
  // The field that is picked, or null.
  fieldId: string | null
  onField: (id: string) => void
  onAddField: () => void
}

const ACCESS_WORDS = {
  everyone: 'Everyone who is logged in can open it.',
  pulp: 'Only Pulp users (warehouse A01 with Loading X) can open it.',
  custom: 'Only users who match its own condition can open it.',
} as const

function placeholderOf(field: FieldDef): string {
  if (field.default !== undefined) return field.default
  if (field.kind === 'select')
    return field.options.from === 'user' ? '(from the account)' : 'Choose…'
  return field.keyboard === 'numeric' ? '123' : ' '
}

type FieldBoxProps = { field: FieldDef; lang: Language; picked: boolean; onPress: () => void }

function FieldBox({ field, lang, picked, onPress }: FieldBoxProps) {
  const { theme } = useAppTheme()
  return (
    <View style={{ gap: 2 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={'Field ' + field.label[lang]}
        accessibilityState={{ selected: picked }}
        onPress={onPress}
        testID={'field-' + field.id}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 52,
          paddingHorizontal: theme.spacing.md,
          borderRadius: theme.radius.medium,
          borderWidth: picked ? 2 : theme.layout.borderWidth,
          borderColor: picked ? theme.colors.primary : theme.colors.fieldBorder,
          backgroundColor: theme.colors.surface,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            testID={'field-label-' + field.id}
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.caption,
              lineHeight: theme.typography.lineHeight.caption,
            }}
          >
            {field.label[lang]}
          </Text>
          <Text
            style={{
              color: field.default === undefined ? theme.colors.textSecondary : theme.colors.text,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.body,
              lineHeight: theme.typography.lineHeight.body,
            }}
          >
            {placeholderOf(field)}
          </Text>
        </View>
        {field.kind === 'select' ? (
          <Text style={{ color: theme.colors.textSecondary }}>▾</Text>
        ) : null}
      </Pressable>
      {field.lookup === undefined ? null : <Hint>The server checks this when it is filled</Hint>}
    </View>
  )
}

// The form of a submenu, drawn as the operator sees it: its name, its fields in their cards, the list of batches, and Save and Cancel. A field can be pressed (to change it),
// and a dotted bar with a plus adds a field. Under it is what the form sends, who can open it, and what the operator is told after saving.
export function FormCanvas({ spec, lang, fieldId, onField, onAddField }: FormCanvasProps) {
  const { theme } = useAppTheme()
  const target =
    spec.scanList.mode === 'scan'
      ? spec.fields.find(
          (field) => field.id === (spec.scanList.mode === 'scan' ? spec.scanList.target : ''),
        )
      : undefined
  const frame = {
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.medium,
    backgroundColor: theme.colors.surface,
    borderWidth: theme.layout.borderWidth,
    borderColor: theme.colors.border,
  }
  return (
    <View testID="form-canvas" style={{ gap: theme.spacing.md }}>
      <View
        style={{
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderRadius: theme.radius.large,
          borderWidth: 2,
          borderColor: theme.colors.border,
          backgroundColor: theme.colors.background,
        }}
      >
        <Text
          testID="form-title"
          accessibilityRole="header"
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.bodyLarge,
            lineHeight: theme.typography.lineHeight.bodyLarge,
          }}
        >
          {spec.title[lang]}
        </Text>
        {groupBySection(spec.fields).map((group) => (
          <View key={group.section} testID={'form-card-' + group.section} style={frame}>
            <Hint>{CARD_NAMES[group.section]}</Hint>
            {group.fields.map((field) => (
              <FieldBox
                key={field.id}
                field={field}
                lang={lang}
                picked={fieldId === field.id}
                onPress={() => onField(field.id)}
              />
            ))}
          </View>
        ))}
        <PlusCard
          bar
          label="Add a field"
          note="Ready-made, or one that only this form has"
          onPress={onAddField}
          testID="form-add-field"
        />
        <View testID="form-list" style={frame}>
          {spec.scanList.mode === 'scan' ? (
            <>
              <Hint>{spec.scanList.input.label[lang] + ': the operator scans here'}</Hint>
              <Hint testID="form-list-count">
                {'Scanned: 0' + (target === undefined ? '' : ' of ' + target.label[lang])}
              </Hint>
            </>
          ) : (
            <Hint testID="form-list-count">
              The batches are loaded from the server: the operator does not scan.
            </Hint>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: theme.spacing.md }}>
          <Hint>{lang === 'id' ? 'Batal' : 'Cancel'}</Hint>
          <Hint>{lang === 'id' ? 'Simpan' : 'Save'}</Hint>
        </View>
      </View>
      <Hint testID="form-facts">
        {'It posts to ' +
          spec.post.path +
          ' with loading type ' +
          String(spec.post.loadingType) +
          '. ' +
          ACCESS_WORDS[accessOf(spec)]}
      </Hint>
      <Hint testID="form-success">
        {'After saving the operator sees: "' +
          spec.post.success[lang].replace('{docId}', '4900123') +
          '"'}
      </Hint>
    </View>
  )
}
