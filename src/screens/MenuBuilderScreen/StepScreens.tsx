import { View } from 'react-native'
import { selectionKey } from '../../devtools/menuBuilder/guide'
import type { MenuBuilder } from '../../devtools/menuBuilder/useMenuBuilder'
import { containerPath, findScreen, type Selection } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { AddNodeForm, type AddKind } from './AddNodeForm'
import { OutlinePanel } from './OutlinePanel'
import { Explain, Hint } from './parts'
import { ScreenSettings } from './ScreenSettings'

type StepScreensProps = {
  builder: MenuBuilder
  onSelect: (selection: Selection) => void
  onAdd: (kind: AddKind, id: string, titleEn: string, titleId: string) => void
}

// Step 2: add a screen to a tile or a submenu, and set what it is besides its fields.
export function StepScreens({ builder, onSelect, onAdd }: StepScreensProps) {
  const { theme } = useAppTheme()
  const { ui, dispatch, rows, context } = builder
  const selected = ui.selected
  const place = containerPath(selected)
  const spec =
    selected !== null && selected.kind === 'screen' ? findScreen(ui.draft, selected.path) : null
  return (
    <View style={{ gap: theme.layout.sectionGap }} testID="step-screens">
      <Explain
        testID="explain-screens"
        title="What is a screen?"
        lines={[
          'A screen is one form that operators fill in and save to the server, for example "Loading IWI".',
          'First choose where it goes (a tile or a submenu), then name it. It starts with the usual fields of a loading.',
          'Below you set its basics. The boxes on the form are step 3.',
        ]}
      />
      <OutlinePanel
        rows={rows}
        selected={selected}
        onSelect={onSelect}
        onMove={(step) => dispatch({ type: 'move', step })}
        onRemove={() => dispatch({ type: 'remove' })}
        title="Where does the screen go?"
        intro="Select the tile or submenu that should hold the new screen, or select a screen to change it."
        emptyText="There is no tile yet. Go back to step 1 and add a tile first: a screen has to live inside one."
      />
      <AddNodeForm
        kind="screen"
        into={place === null ? null : place.join(' / ')}
        resetKey={String(rows.length) + '|' + selectionKey(selected)}
        onAdd={onAdd}
      />
      {spec === null ? (
        <Hint testID="screen-settings-hint">
          Select a screen in &quot;Where does the screen go?&quot; to set its names, what the
          operator is told after saving, the loading type, the list and who can open it.
        </Hint>
      ) : (
        <ScreenSettings
          spec={spec}
          draft={ui.draft}
          handwrittenTypes={context.env.handwrittenLoadingTypes}
          dispatch={dispatch}
        />
      )}
    </View>
  )
}
