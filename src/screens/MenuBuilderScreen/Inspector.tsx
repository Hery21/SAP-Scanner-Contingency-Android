import { View } from 'react-native'
import { Button } from '../../components/Button/Button'
import { isIconName } from '../../components/Icon/Icon'
import type { BuilderContext } from '../../devtools/menuBuilder/appContext'
import { cardOf, describeField } from '../../devtools/menuBuilder/guide'
import type { View as Place } from '../../devtools/menuBuilder/navigate'
import type { MenuBuilder } from '../../devtools/menuBuilder/useMenuBuilder'
import { findCategory, findGroup, findScreen } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { Chip, ChipRow, Hint, Section } from './parts'
import { ScreenSettings, TitleFields } from './ScreenSettings'

type InspectorProps = {
  view: Place
  builder: MenuBuilder
  context: BuilderContext
  // The field that is picked in the form, or null.
  fieldId: string | null
  onField: (id: string | null) => void
  // Delete what is open, and go one step up.
  onDelete: () => void
}

function DeleteBox({ what, onDelete, help }: { what: string; onDelete: () => void; help: string }) {
  const { theme } = useAppTheme()
  return (
    <Section title={'Delete this ' + what} testID="delete-box">
      <Hint testID="delete-help">{help}</Hint>
      <View style={{ flexDirection: 'row' }}>
        <View style={{ minWidth: 200 }}>
          <Button
            label={'Delete this ' + what}
            variant="secondary"
            onPress={onDelete}
            testID="delete-node"
          />
        </View>
      </View>
      <View style={{ height: theme.spacing.xs }} />
    </Section>
  )
}

// What can be changed in what is open: the names of a tile or a folder, or the settings and the fields of a form. It is drawn beside the cards on a wide window and under them
// on a narrow one.
export function Inspector({ view, builder, context, fieldId, onField, onDelete }: InspectorProps) {
  const { theme } = useAppTheme()
  const { ui, dispatch } = builder
  const column = { gap: theme.layout.sectionGap }
  if (view.kind === 'tile') {
    const category = findCategory(ui.draft, view.id)
    if (category === null) return null
    return (
      <View style={column} testID="inspector">
        <Section
          title="This tile"
          intro="Change its names here. The tile on the Home page follows."
          testID="tile-settings"
        >
          <TitleFields
            what="tile"
            codeName={category.id}
            title={category.title}
            dispatch={dispatch}
          />
          <Hint testID="tile-icon-help">
            {isIconName(category.id)
              ? 'The tile shows the icon named ' + category.id + '.'
              : 'There is no icon named ' +
                category.id +
                ' yet, so the tile shows its first letter until the developer draws one in src/components/Icon/Icon.tsx.'}
          </Hint>
        </Section>
        <DeleteBox
          what="tile"
          onDelete={onDelete}
          help="Takes the tile and everything in it out of your draft. If the tile was one that said not available yet, it goes back to saying that. Nothing is saved until you press Review and save."
        />
      </View>
    )
  }
  if (view.kind === 'folder') {
    const group = findGroup(ui.draft, view.path)
    if (group === null) return null
    return (
      <View style={column} testID="inspector">
        <Section title="This folder" intro="Change its names here." testID="folder-settings">
          <TitleFields
            what="folder"
            codeName={view.path.join(' / ')}
            title={group.title}
            dispatch={dispatch}
          />
        </Section>
        <DeleteBox
          what="folder"
          onDelete={onDelete}
          help="Takes the folder and everything in it out of your draft. Nothing is saved until you press Review and save."
        />
      </View>
    )
  }
  if (view.kind !== 'form') return null
  const spec = findScreen(ui.draft, view.path)
  if (spec === null) return null
  const field =
    fieldId === null ? undefined : spec.fields.find((candidate) => candidate.id === fieldId)
  const at = field === undefined ? -1 : spec.fields.indexOf(field)
  return (
    <View style={column} testID="inspector">
      {field === undefined ? null : (
        <Section
          title={'Field: ' + field.label.en}
          intro="The field that you tapped in the form."
          testID="field-inspector"
        >
          <Hint testID="field-details">
            {cardOf(field) + ' · ' + describeField(field) + ' · code name ' + field.id}
          </Hint>
          <Hint>
            A field that was made on this page is changed by removing it and adding it again.
          </Hint>
          <ChipRow>
            <Chip
              label="Earlier"
              accessibilityLabel={'Move ' + field.id + ' earlier'}
              disabled={at === 0}
              onPress={() => dispatch({ type: 'moveField', id: field.id, step: -1 })}
              testID="field-earlier"
            />
            <Chip
              label="Later"
              accessibilityLabel={'Move ' + field.id + ' later'}
              disabled={at === spec.fields.length - 1}
              onPress={() => dispatch({ type: 'moveField', id: field.id, step: 1 })}
              testID="field-later"
            />
            <Chip
              label="Remove"
              accessibilityLabel={'Remove ' + field.id}
              onPress={() => {
                dispatch({ type: 'removeField', id: field.id })
                onField(null)
              }}
              testID="field-remove"
            />
            <Chip label="Close" onPress={() => onField(null)} testID="field-close" />
          </ChipRow>
        </Section>
      )}
      <ScreenSettings
        spec={spec}
        draft={ui.draft}
        handwrittenTypes={context.env.handwrittenLoadingTypes}
        dispatch={dispatch}
      />
      <DeleteBox
        what="submenu"
        onDelete={onDelete}
        help="Takes the submenu and its form out of your draft. Nothing is saved until you press Review and save."
      />
    </View>
  )
}
