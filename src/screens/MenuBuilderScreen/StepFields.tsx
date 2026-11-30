import { View } from 'react-native'
import type { MenuBuilder } from '../../devtools/menuBuilder/useMenuBuilder'
import { findScreen, type Selection } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { FieldsEditor } from './FieldsEditor'
import { OutlinePanel } from './OutlinePanel'
import { Explain, Hint } from './parts'

type StepFieldsProps = {
  builder: MenuBuilder
  onSelect: (selection: Selection) => void
}

// Step 3: the boxes of the selected screen.
export function StepFields({ builder, onSelect }: StepFieldsProps) {
  const { theme } = useAppTheme()
  const { ui, dispatch, rows } = builder
  const selected = ui.selected
  const spec =
    selected !== null && selected.kind === 'screen' ? findScreen(ui.draft, selected.path) : null
  return (
    <View style={{ gap: theme.layout.sectionGap }} testID="step-fields">
      <Explain
        testID="explain-fields"
        title="What are fields?"
        lines={[
          'Fields are the boxes on a form. A text box is typed in, and a dropdown is picked from a list.',
          'The operator sees them in three cards: Warehouse (where), Transaction (what) and Storage (from and to). A field knows which card it belongs to.',
          'Some fields are checked with the server when they are filled, for example the material number.',
        ]}
      />
      <OutlinePanel
        rows={rows}
        selected={selected}
        onSelect={onSelect}
        onMove={(step) => dispatch({ type: 'move', step })}
        onRemove={() => dispatch({ type: 'remove' })}
        title="Which screen?"
        intro="Select the screen whose fields you want to change."
        emptyText="There is no screen yet. Add a tile in step 1 and a screen in step 2 first."
      />
      {spec === null ? (
        <Hint testID="fields-hint">Select a screen above to see and change its fields.</Hint>
      ) : (
        <FieldsEditor spec={spec} dispatch={dispatch} />
      )}
    </View>
  )
}
