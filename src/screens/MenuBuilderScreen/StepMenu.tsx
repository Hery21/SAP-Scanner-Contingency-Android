import { View } from 'react-native'
import { selectionKey, type BaseTile } from '../../devtools/menuBuilder/guide'
import type { MenuBuilder } from '../../devtools/menuBuilder/useMenuBuilder'
import {
  containerPath,
  findCategory,
  findGroup,
  type Selection,
} from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { AddNodeForm, type AddKind, type IconChoice } from './AddNodeForm'
import { OutlinePanel } from './OutlinePanel'
import { Explain, Hint, Section } from './parts'
import { HomePreview } from './Previews'
import { TitleFields } from './ScreenSettings'

type StepMenuProps = {
  builder: MenuBuilder
  tiles: readonly BaseTile[]
  icons: readonly IconChoice[]
  // The tile that says "not available yet" that was pressed to be built, or null.
  starting: BaseTile | null
  onStartTile: (id: string) => void
  onSelect: (selection: Selection) => void
  onAdd: (kind: AddKind, id: string, titleEn: string, titleId: string) => void
}

// Step 1: what is on the Home page, what has been built in it, how to rename it, and how to add a tile or a submenu.
export function StepMenu({
  builder,
  tiles,
  icons,
  starting,
  onStartTile,
  onSelect,
  onAdd,
}: StepMenuProps) {
  const { theme } = useAppTheme()
  const { ui, dispatch, rows } = builder
  const selected = ui.selected
  const place = containerPath(selected)
  const placeText = place === null ? null : place.join(' / ')
  const node = selected !== null && selected.kind !== 'screen' ? selected : null
  const title =
    node === null
      ? null
      : node.kind === 'category'
        ? findCategory(ui.draft, node.id)?.title
        : findGroup(ui.draft, node.path)?.title
  const resetKey = String(rows.length) + '|' + selectionKey(selected) + '|' + (starting?.id ?? '-')
  return (
    <View style={{ gap: theme.layout.sectionGap }} testID="step-menu">
      <Explain
        testID="explain-how"
        title="How this page works"
        lines={[
          'You design on this side. The preview shows what operators will see, and it changes as you build.',
          'Nothing is saved until step 4. Until then everything is a draft, and "Discard changes" throws it away.',
          'In step 4 the builder writes the files, runs your tests and saves the result as git commits.',
        ]}
      />
      <Explain
        testID="explain-structure"
        title="Tiles, submenus and screens"
        lines={[
          'A tile is a big button on the Home page, like Pulp. Tapping it opens a list.',
          'A submenu is a folder inside a tile. It is optional: use it to keep a long list tidy.',
          'A screen is a form that operators fill in and save. You add screens in step 2.',
        ]}
      />
      <Section
        title="The Home page today"
        intro='These are the tiles that the app has now. A tile that says "Not available yet" is waiting to be built: tap it to start. Tiles written by hand, like Pulp, cannot be changed here.'
        testID="home-overview"
      >
        <HomePreview
          tiles={tiles}
          lang="en"
          annotate
          idPrefix="overview-tile"
          testID="overview-tiles"
          onStartTile={onStartTile}
          selectedId={
            selected === null
              ? null
              : selected.kind === 'category'
                ? selected.id
                : (selected.path[0] ?? null)
          }
        />
      </Section>
      <OutlinePanel
        rows={rows}
        selected={selected}
        onSelect={onSelect}
        onMove={(step) => dispatch({ type: 'move', step })}
        onRemove={() => dispatch({ type: 'remove' })}
        title="Your menu"
        intro="What you have built with this page so far. Tap a row to select it: the preview shows it, and you can rename it below."
        emptyText='Nothing built yet. Tap a "Not available yet" tile above, or add a new tile further down.'
      />
      {node === null || title === null || title === undefined ? null : (
        <Section
          title={'Rename the selected ' + (node.kind === 'category' ? 'tile' : 'submenu')}
          testID="node-settings"
        >
          <TitleFields
            what={node.kind === 'category' ? 'tile' : 'submenu'}
            codeName={node.kind === 'category' ? node.id : (node.path[node.path.length - 1] ?? '')}
            title={title}
            dispatch={dispatch}
          />
        </Section>
      )}
      <AddNodeForm
        kind="tile"
        into={null}
        icons={icons}
        {...(starting === null
          ? {}
          : {
              initial: { titleEn: starting.title.en, titleId: starting.title.id, id: starting.id },
            })}
        resetKey={resetKey}
        onAdd={onAdd}
      />
      {node === null ? (
        <Hint testID="add-submenu-hint">
          To add a submenu, select a tile (or another submenu) in &quot;Your menu&quot; first.
        </Hint>
      ) : (
        <AddNodeForm kind="submenu" into={placeText} resetKey={resetKey} onAdd={onAdd} />
      )}
      <View style={{ height: theme.spacing.md }} />
    </View>
  )
}
