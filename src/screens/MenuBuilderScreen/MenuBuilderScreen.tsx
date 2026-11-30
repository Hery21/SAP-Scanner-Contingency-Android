import { useMemo, useState, type ReactNode } from 'react'
import { Platform, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import { homeTiles, suggestTitle, type BaseTile } from '../../devtools/menuBuilder/guide'
import {
  breadcrumbs,
  countChanges,
  currentView,
  hasInspector,
  itemCards,
  parentSelection,
  tileAction,
  viewHint,
  viewKey,
  type AddingKind,
  type ItemCard,
  type Target,
} from '../../devtools/menuBuilder/navigate'
import { findScreen, type Selection } from '../../devtools/menuBuilder/treeRows'
import { useMenuBuilder, type MenuBuilderDeps } from '../../devtools/menuBuilder/useMenuBuilder'
import { useAppTheme } from '../../theme/useAppTheme'
import { AddFieldPanel } from './AddFieldPanel'
import { AddNodeForm, type AddKind, type IconChoice } from './AddNodeForm'
import { Breadcrumbs } from './Breadcrumbs'
import { FormCanvas } from './FormCanvas'
import { Inspector } from './Inspector'
import { HandwrittenGrid, ItemGrid } from './ItemGrid'
import { Chip, ChipRow, Hint, NoticeBox, Section } from './parts'
import { ReviewView } from './ReviewView'
import { ServerBanner } from './ServerBanner'
import { TileGrid } from './TileGrid'

type MenuBuilderScreenProps = {
  deps?: MenuBuilderDeps
  // The page works in the web build, in development only: it talks to a server on this computer. A test turns it on.
  enabled?: boolean
  // Draw the settings beside the cards (true) or under them (false). Without it, the width of the window decides.
  wide?: boolean
}

const WIDTH_FOR_TWO_COLUMNS = 960
const INSPECTOR_WIDTH = 400
// Icons that are drawn for the screens of the app (a back arrow, a check mark, a warning sign), not for a tile of the Home page.
const NOT_FOR_TILES = ['back', 'check', 'success', 'error', 'warning', 'chevronRight']

export function MenuBuilderScreen({
  deps,
  enabled = __DEV__ && Platform.OS === 'web',
  wide,
}: MenuBuilderScreenProps) {
  const { theme } = useAppTheme()
  if (!enabled) {
    return (
      <View
        testID="menu-builder-off"
        style={{
          flex: 1,
          padding: theme.layout.screenPadding,
          backgroundColor: theme.colors.background,
        }}
      >
        <NoticeBox
          kind="info"
          text="The menu builder works in the web build, in development only (npm run web, then npm run builder)."
        />
      </View>
    )
  }
  return <MenuBuilderBody deps={deps} wide={wide} />
}

// What is being added, and where: it is only open in the place where it was started, and a field that is added closes it (the number of fields changed).
type Adding = { readonly kind: AddingKind; readonly key: string; readonly count: number }

// The page: Home with its tiles and a dotted tile that adds one; a tile with its submenus and a dotted tile that adds one; a submenu with its form, where a field is tapped to be
// changed and a dotted bar adds one. The way from Home is always on top and every step of it can be pressed. A change is a draft until Apply: the plan is run by the
// phase-runner, through the server that `npm run builder` starts.
function MenuBuilderBody({
  deps,
  wide,
}: {
  deps: MenuBuilderDeps | undefined
  wide: boolean | undefined
}) {
  const { theme } = useAppTheme()
  const { width } = useWindowDimensions()
  const isWide = wide ?? width >= WIDTH_FOR_TWO_COLUMNS
  const builder = useMenuBuilder(deps)
  const { ui, dispatch, context } = builder
  const [review, setReview] = useState(false)
  const [viewing, setViewing] = useState<string | null>(null)
  const [lang, setLang] = useState<Language>('en')
  const [adding, setAdding] = useState<Adding | null>(null)
  const [picked, setPicked] = useState<{ readonly key: string; readonly id: string } | null>(null)

  const view = currentView({ selected: ui.selected, viewing, review, draft: ui.draft })
  const key = viewKey(view)
  const spec = view.kind === 'form' ? findScreen(ui.draft, view.path) : null
  const fieldCount = spec === null ? 0 : spec.fields.length
  const addingNow =
    adding !== null &&
    adding.key === key &&
    (adding.kind !== 'field' || adding.count === fieldCount)
      ? adding
      : null
  const fieldId =
    picked !== null &&
    picked.key === key &&
    spec !== null &&
    spec.fields.some((field) => field.id === picked.id)
      ? picked.id
      : null

  const tiles = useMemo(
    () => homeTiles(context.homeTiles ?? [], ui.draft),
    [context.homeTiles, ui.draft],
  )
  // The icons that no tile uses yet (the ones of the builder and the ones written by hand, like Pulp), without the ones that are drawn for screens: the tiles that say
  // not available yet first, then the others.
  const icons = useMemo<IconChoice[]>(() => {
    const used = new Set([
      ...ui.draft.map((category) => category.id),
      ...context.env.around.handwrittenCategoryIds,
    ])
    const free = context.iconNames.filter(
      (name) => !used.has(name) && !NOT_FOR_TILES.includes(name),
    )
    const first = free.filter((name) => context.soonIds.includes(name))
    return [
      ...first.map((id) => ({ id, takeOver: true })),
      ...free.filter((name) => !first.includes(name)).map((id) => ({ id, takeOver: false })),
    ]
  }, [ui.draft, context])
  const crumbs = useMemo(
    () => breadcrumbs(view, ui.draft, tiles, lang),
    [view, ui.draft, tiles, lang],
  )
  const suggestion = useMemo(() => suggestTitle(ui.base, ui.draft), [ui.base, ui.draft])
  const changes = useMemo(() => countChanges(ui.base, ui.draft), [ui.base, ui.draft])

  function go(target: Target) {
    setAdding(null)
    setPicked(null)
    if (target.kind === 'review') {
      setReview(true)
      return
    }
    setReview(false)
    if (target.kind === 'home') {
      dispatch({ type: 'select', selection: null })
      setViewing(null)
    } else if (target.kind === 'view') {
      dispatch({ type: 'select', selection: null })
      setViewing(target.id)
    } else {
      dispatch({ type: 'select', selection: target.selection })
      setViewing(null)
    }
  }
  function select(selection: Selection) {
    go({ kind: 'select', selection })
  }
  // A tile that was built is opened, one that is written by hand is looked at, and one that says not available yet is taken over by a new tile with its name: the draft has it
  // from then on, and the page shows it empty, ready for its first submenu.
  function openTile(tile: BaseTile) {
    const action = tileAction(tile)
    if (action === 'open') select({ kind: 'category', id: tile.id })
    else if (action === 'view') go({ kind: 'view', id: tile.id })
    else {
      setAdding(null)
      setPicked(null)
      setReview(false)
      setViewing(null)
      dispatch({ type: 'addCategory', id: tile.id, titleEn: tile.title.en, titleId: tile.title.id })
    }
  }
  // What a card does to its own entry: it is selected for the moment, acted on, and the place that is open is selected again.
  function onEntry(card: ItemCard, action: 'move-earlier' | 'move-later' | 'delete') {
    const here = ui.selected
    dispatch({ type: 'select', selection: card.selection })
    if (action === 'delete') dispatch({ type: 'remove' })
    else dispatch({ type: 'move', step: action === 'move-earlier' ? -1 : 1 })
    dispatch({ type: 'select', selection: here })
  }
  function deleteOpen() {
    const open = ui.selected
    if (open === null) return
    dispatch({ type: 'remove' })
    dispatch({ type: 'select', selection: parentSelection(open) })
    setAdding(null)
    setPicked(null)
  }
  function add(kind: AddKind, id: string, titleEn: string, titleId: string) {
    if (kind === 'tile') dispatch({ type: 'addCategory', id, titleEn, titleId })
    else if (kind === 'group') dispatch({ type: 'addGroup', id, titleEn, titleId })
    else dispatch({ type: 'addScreen', name: id, titleEn, titleId })
  }
  function startAdding(kind: AddingKind) {
    setAdding({ kind, key, count: fieldCount })
  }

  if (builder.loadError !== null) {
    return (
      <ScrollView
        testID="menu-builder"
        contentContainerStyle={{ padding: theme.layout.screenPadding }}
        style={{ backgroundColor: theme.colors.background }}
      >
        <Section title="Menu builder">
          <NoticeBox kind="error" testID="load-error" text={builder.loadError} />
          <Hint>
            src/modules/generated/generatedMenus.ts is written by the builder only. Put it back with
            git, or fix the place that is named.
          </Hint>
        </Section>
      </ScrollView>
    )
  }

  const container = view.kind === 'tile' ? [view.id] : view.kind === 'folder' ? view.path : null
  let canvas: ReactNode = null
  if (view.kind === 'review') {
    canvas = <ReviewView builder={builder} suggestion={suggestion} onGo={select} />
  } else if (addingNow !== null && addingNow.kind === 'field' && spec !== null) {
    canvas = <AddFieldPanel spec={spec} dispatch={dispatch} onCancel={() => setAdding(null)} />
  } else if (addingNow !== null) {
    canvas = (
      <View style={{ gap: theme.spacing.md }} testID="adding">
        {addingNow.kind === 'tile' ? null : (
          <View style={{ gap: theme.spacing.xs }}>
            <Hint>What is it?</Hint>
            <ChipRow>
              <Chip
                label="A form"
                radio
                selected={addingNow.kind === 'screen'}
                onPress={() => setAdding({ ...addingNow, kind: 'screen' })}
                testID="add-kind-screen"
              />
              <Chip
                label="A folder"
                radio
                selected={addingNow.kind === 'group'}
                onPress={() => setAdding({ ...addingNow, kind: 'group' })}
                testID="add-kind-group"
              />
            </ChipRow>
          </View>
        )}
        <AddNodeForm
          kind={
            addingNow.kind === 'tile' ? 'tile' : addingNow.kind === 'group' ? 'group' : 'screen'
          }
          into={container === null ? null : container.join(' / ')}
          icons={icons}
          resetKey={String(ui.draft.length) + '|' + key + '|' + addingNow.kind}
          onAdd={add}
        />
        <Button
          label="Cancel"
          variant="secondary"
          onPress={() => setAdding(null)}
          testID="add-cancel"
        />
      </View>
    )
  } else if (view.kind === 'home') {
    canvas = (
      <TileGrid tiles={tiles} lang={lang} onTile={openTile} onAdd={() => startAdding('tile')} />
    )
  } else if (view.kind === 'handwritten') {
    canvas = <HandwrittenGrid items={context.handwrittenItems?.[view.id] ?? []} lang={lang} />
  } else if (container !== null) {
    canvas = (
      <ItemGrid
        cards={itemCards(ui.draft, container)}
        lang={lang}
        onOpen={(card) => select(card.selection)}
        onMove={(card, step) => onEntry(card, step < 0 ? 'move-earlier' : 'move-later')}
        onDelete={(card) => onEntry(card, 'delete')}
        onAdd={() => startAdding('screen')}
      />
    )
  } else if (spec !== null) {
    canvas = (
      <FormCanvas
        spec={spec}
        lang={lang}
        fieldId={fieldId}
        onField={(id) => setPicked({ key, id })}
        onAddField={() => startAdding('field')}
      />
    )
  }
  const inspector =
    view.kind !== 'review' && addingNow === null && hasInspector(view) ? (
      <Inspector
        view={view}
        builder={builder}
        context={context}
        fieldId={fieldId}
        onField={(id) => setPicked(id === null ? null : { key, id })}
        onDelete={deleteOpen}
      />
    ) : null
  const notice =
    ui.notice === null ? null : <NoticeBox kind="error" testID="builder-notice" text={ui.notice} />

  return (
    <View testID="menu-builder" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View
        style={{
          gap: theme.spacing.xs,
          padding: theme.layout.screenPadding,
          backgroundColor: theme.colors.surface,
        }}
      >
        <Text
          accessibilityRole="header"
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.title,
            lineHeight: theme.typography.lineHeight.title,
          }}
        >
          Menu builder
        </Text>
        <Hint testID="page-purpose">
          Design the menu of the app: open a tile, then a submenu, then change its fields. Nothing
          is saved until you press Review and save.
        </Hint>
        <ServerBanner
          project={builder.run.project}
          error={builder.run.projectError}
          onRefresh={builder.refresh}
        />
      </View>
      <Breadcrumbs
        crumbs={crumbs}
        onGo={go}
        lang={lang}
        onLang={setLang}
        changes={changes}
        onReview={() => go({ kind: 'review' })}
      />
      <View style={{ paddingHorizontal: theme.layout.screenPadding, paddingTop: theme.spacing.md }}>
        <Hint testID="view-hint">{viewHint(view, addingNow === null ? null : addingNow.kind)}</Hint>
      </View>
      <View
        testID={isWide && inspector !== null ? 'layout-wide' : 'layout-narrow'}
        style={{ flex: 1, flexDirection: isWide && inspector !== null ? 'row' : 'column' }}
      >
        <ScrollView
          key={key}
          testID="canvas-scroll"
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: theme.layout.screenPadding,
            gap: theme.layout.sectionGap,
          }}
        >
          {notice}
          {canvas}
          {isWide || inspector === null ? null : inspector}
        </ScrollView>
        {isWide && inspector !== null ? (
          <ScrollView
            key={'inspector:' + key}
            testID="inspector-scroll"
            style={{ width: INSPECTOR_WIDTH }}
            contentContainerStyle={{ padding: theme.layout.screenPadding }}
          >
            {inspector}
          </ScrollView>
        ) : null}
      </View>
    </View>
  )
}
