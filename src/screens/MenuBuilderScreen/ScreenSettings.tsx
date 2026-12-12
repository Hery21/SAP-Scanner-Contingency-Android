import { View } from 'react-native'
import { TextField } from '../../components/TextField/TextField'
import type { BuilderAction } from '../../devtools/menuBuilder/builderReducer'
import { takenLoadingTypes } from '../../devtools/menuBuilder/guide'
import type { BuilderState } from '../../devtools/menuBuilder/model'
import { accessOf } from '../../devtools/menuBuilder/treeRows'
import type { Localized, ScreenSpec } from '../../spec/types'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, FieldBlock, Hint, Section } from './parts'

type TitleFieldsProps = {
  // What is being renamed, in words ("tile", "submenu", "screen").
  what: string
  codeName: string
  title: Localized
  dispatch: (action: BuilderAction) => void
}

// The name of a tile, a submenu or a screen in both languages. The code name is fixed: it is the name of files and of the menu, so it is shown and not edited.
export function TitleFields({ what, codeName, title, dispatch }: TitleFieldsProps) {
  const { theme } = useAppTheme()
  return (
    <View style={{ gap: theme.spacing.md }}>
      <Hint testID="editor-id">
        {'Code name: ' +
          codeName +
          ' (fixed: to change it, delete the ' +
          what +
          ' and add it again).'}
      </Hint>
      <FieldBlock help={'The name of the ' + what + ' when the app is in English.'}>
        <TextField
          label="Name in English"
          value={title.en}
          onChangeText={(text) => dispatch({ type: 'setTitle', language: 'en', text })}
          testID="editor-title-en"
        />
      </FieldBlock>
      <FieldBlock help={'The name of the ' + what + ' when the app is in Indonesian.'}>
        <TextField
          label="Name in Indonesian"
          value={title.id}
          onChangeText={(text) => dispatch({ type: 'setTitle', language: 'id', text })}
          testID="editor-title-id"
        />
      </FieldBlock>
    </View>
  )
}

type ScreenSettingsProps = {
  spec: ScreenSpec
  draft: BuilderState
  handwrittenTypes: readonly number[]
  dispatch: (action: BuilderAction) => void
}

const LOADING_TYPES = [1, 2, 3, 4, 5] as const

// What a screen is besides its fields: its names, what the operator is told after saving, the loading type, how the list of batches works, and who may open it.
export function ScreenSettings({ spec, draft, handwrittenTypes, dispatch }: ScreenSettingsProps) {
  const { theme } = useAppTheme()
  const taken = takenLoadingTypes(draft, handwrittenTypes, spec.id)
  const freeTypes = LOADING_TYPES.filter((type) => !taken.some((item) => item.type === type))
  const access = accessOf(spec)
  return (
    <Section
      title="Settings of this screen"
      intro="Its names, what the operator is told after saving, and how it behaves."
      testID="screen-settings"
    >
      <TitleFields what="screen" codeName={spec.id} title={spec.title} dispatch={dispatch} />

      <FieldBlock help='Shown to the operator after saving. Keep {docId}: it is replaced by the number of the document that the server returns, for example "IWI successfully posted. IWI# 4900123".'>
        <TextField
          label="After saving, in English"
          value={spec.post.success.en}
          onChangeText={(text) => dispatch({ type: 'setSuccess', language: 'en', text })}
          testID="editor-success-en"
        />
      </FieldBlock>
      <FieldBlock help="The same text for when the app is in Indonesian. Keep {docId} in it too.">
        <TextField
          label="After saving, in Indonesian"
          value={spec.post.success.id}
          onChangeText={(text) => dispatch({ type: 'setSuccess', language: 'id', text })}
          testID="editor-success-id"
        />
      </FieldBlock>

      <View style={{ gap: theme.spacing.sm }}>
        <Hint>
          Loading type: a number from 1 to 5 that tells the server which kind of posting this screen
          sends. Every screen needs its own number.
        </Hint>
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
        <Hint testID="editor-loading-taken">
          {(taken.length === 0
            ? 'No other screen uses one yet.'
            : 'Used by other screens: ' +
              taken.map((item) => String(item.type) + ' (' + item.by + ')').join(', ') +
              '.') +
            (freeTypes.length === 0
              ? ' No number is free: two screens would share one.'
              : ' Free: ' + freeTypes.join(', ') + '.')}
        </Hint>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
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
        <Hint testID="editor-list-scan-help">
          Scan batches: the operator scans batch barcodes one by one. Each one is checked with the
          server and added to the list, and the count is compared with the Quantity field.
        </Hint>
        <Hint testID="editor-list-retrieve-help">
          Batches from the server: the server gives the list of batches (for example for an IWI
          number that the operator typed). Nothing is scanned.
        </Hint>
      </View>

      <View style={{ gap: theme.spacing.sm }}>
        <Hint>Who can open this screen:</Hint>
        <ChipRow>
          <Chip
            label="Everyone"
            radio
            selected={access === 'everyone'}
            onPress={() => dispatch({ type: 'setAccess', mode: 'everyone' })}
            testID="editor-access-everyone"
          />
          <Chip
            label="Pulp users (A01 and X)"
            radio
            selected={access === 'pulp'}
            onPress={() => dispatch({ type: 'setAccess', mode: 'pulp' })}
            testID="editor-access-pulp"
          />
          {access === 'custom' ? (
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
        <Hint testID="editor-access-help">
          Everyone: any user who is logged in. Pulp users: only users whose warehouse is A01 and
          whose Loading flag is X, as for the Pulp screens.
        </Hint>
      </View>
    </Section>
  )
}
