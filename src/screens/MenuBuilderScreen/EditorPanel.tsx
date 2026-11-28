import { View } from 'react-native'
import { TextField } from '../../components/TextField/TextField'
import type { BuilderAction, Language } from '../../devtools/menuBuilder/builderReducer'
import type { BuilderState } from '../../devtools/menuBuilder/model'
import {
  accessOf,
  findCategory,
  findGroup,
  findScreen,
  screenIdOf,
  type Selection,
} from '../../devtools/menuBuilder/treeRows'
import type { ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { FieldsPanel } from './FieldsPanel'
import { Chip, ChipRow, Hint, Section } from './parts'

type EditorPanelProps = {
  draft: BuilderState
  selected: Selection | null
  language: Language
  dispatch: (action: BuilderAction) => void
}

const LANGUAGES: readonly { language: Language; label: string }[] = [
  { language: 'en', label: 'English' },
  { language: 'id', label: 'Indonesian' },
]
const LOADING_TYPES = [1, 2, 3, 4, 5] as const

// What can be changed in what is selected: the title (in the language that is chosen) of a category, a group or a screen, and for a screen the loading type, the list, who
// sees it, the text of success and the fields. The id of a node never changes: to give one another id, delete it and add it again.
export function EditorPanel({ draft, selected, language, dispatch }: EditorPanelProps) {
  const { theme } = useAppTheme()
  if (selected === null) {
    return (
      <Section title="Edit" testID="editor-panel">
        <Hint testID="editor-empty">Select a category, a group or a screen to edit it.</Hint>
      </Section>
    )
  }
  const title =
    selected.kind === 'category'
      ? findCategory(draft, selected.id)?.title
      : selected.kind === 'group'
        ? findGroup(draft, selected.path)?.title
        : findScreen(draft, selected.path)?.title
  const spec: ScreenSpec | null =
    selected.kind === 'screen' ? findScreen(draft, selected.path) : null
  if (title === undefined || (selected.kind === 'screen' && spec === null)) {
    return (
      <Section title="Edit" testID="editor-panel">
        <Hint testID="editor-missing">What is selected is not in the draft any more.</Hint>
      </Section>
    )
  }
  const heading =
    selected.kind === 'category'
      ? 'Edit the category'
      : selected.kind === 'group'
        ? 'Edit the group'
        : 'Edit the screen'
  return (
    <Section title={heading} testID="editor-panel">
      <Hint testID="editor-id">
        {selected.kind === 'screen'
          ? 'Id: ' + screenIdOf(selected.path)
          : 'Id: ' + (selected.kind === 'category' ? selected.id : selected.path.join(' / '))}
      </Hint>
      <ChipRow>
        {LANGUAGES.map((item) => (
          <Chip
            key={item.language}
            label={item.label}
            radio
            selected={language === item.language}
            onPress={() => dispatch({ type: 'setLanguage', language: item.language })}
            testID={'editor-language-' + item.language}
          />
        ))}
      </ChipRow>
      <TextField
        label={'Title in ' + (language === 'en' ? 'English' : 'Indonesian')}
        value={title[language]}
        onChangeText={(text) => dispatch({ type: 'setTitle', language, text })}
        testID="editor-title"
      />
      {spec === null ? null : (
        <View style={{ gap: theme.spacing.md }}>
          <TextField
            label={'Text of success in ' + (language === 'en' ? 'English' : 'Indonesian')}
            value={spec.post.success[language]}
            onChangeText={(text) => dispatch({ type: 'setSuccess', language, text })}
            testID="editor-success"
          />
          <Hint>Keep {'{docId}'} in it: the number of the document goes there.</Hint>
          <Hint>Loading type: the server tells one posting from another by it.</Hint>
          <ChipRow>
            {LOADING_TYPES.map((value) => (
              <Chip
                key={value}
                label={String(value)}
                accessibilityLabel={'Loading type ' + String(value)}
                radio
                selected={spec.post.loadingType === value}
                onPress={() => dispatch({ type: 'setLoadingType', value })}
                testID={'editor-loading-' + String(value)}
              />
            ))}
          </ChipRow>
          <Hint>The list under the form:</Hint>
          <ChipRow>
            <Chip
              label="Scan batches"
              radio
              selected={spec.scanList.mode === 'scan'}
              onPress={() => dispatch({ type: 'setListMode', mode: 'scan' })}
              testID="editor-list-scan"
            />
            <Chip
              label="Batches from the server"
              radio
              selected={spec.scanList.mode === 'retrieve'}
              onPress={() => dispatch({ type: 'setListMode', mode: 'retrieve' })}
              testID="editor-list-retrieve"
            />
          </ChipRow>
          <Hint>Who sees it:</Hint>
          <ChipRow>
            <Chip
              label="Everyone"
              radio
              selected={accessOf(spec) === 'everyone'}
              onPress={() => dispatch({ type: 'setAccess', mode: 'everyone' })}
              testID="editor-access-everyone"
            />
            <Chip
              label="Pulp users (A01 and X)"
              radio
              selected={accessOf(spec) === 'pulp'}
              onPress={() => dispatch({ type: 'setAccess', mode: 'pulp' })}
              testID="editor-access-pulp"
            />
            {accessOf(spec) === 'custom' ? (
              <Chip
                label="Custom (kept as it is)"
                radio
                selected
                disabled
                onPress={() => undefined}
                testID="editor-access-custom"
              />
            ) : null}
          </ChipRow>
          <FieldsPanel spec={spec} dispatch={dispatch} />
        </View>
      )}
    </Section>
  )
}
