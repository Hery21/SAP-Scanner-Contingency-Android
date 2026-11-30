import { useMemo, useState } from 'react'
import { Platform, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { Button } from '../../components/Button/Button'
import type { Language } from '../../devtools/menuBuilder/builderReducer'
import {
  STEP_IDS,
  STEP_LABELS,
  homeTiles,
  stepStatuses,
  suggestTitle,
  type BaseTile,
  type Place,
  type StepId,
} from '../../devtools/menuBuilder/guide'
import { useMenuBuilder, type MenuBuilderDeps } from '../../devtools/menuBuilder/useMenuBuilder'
import type { Selection } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import type { AddKind, IconChoice } from './AddNodeForm'
import { Hint, NoticeBox, Section } from './parts'
import { PreviewPanel, type PreviewTab } from './PreviewPanel'
import { ServerBanner } from './ServerBanner'
import { StepBar } from './StepBar'
import { StepFields } from './StepFields'
import { StepMenu } from './StepMenu'
import { StepReview } from './StepReview'
import { StepScreens } from './StepScreens'

type MenuBuilderScreenProps = {
  deps?: MenuBuilderDeps
  // The page works in the web build, in development only: it talks to a server on this computer. A test turns it on.
  enabled?: boolean
  // Draw the preview beside the steps (true) or under them (false). Without it, the width of the window decides.
  wide?: boolean
}

const WIDTH_FOR_TWO_COLUMNS = 960
const PREVIEW_WIDTH = 400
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

// The page, in four steps that can be opened in any order: the tiles and submenus, the screens, the fields, and the review. The steps and the buttons to move between them
// stay in view while the step scrolls, and a step starts at its top (the scroll view of a step has its own key). Beside the steps (or under them on a narrow window) is a
// preview of what operators will see. A change is a draft until Apply: the plan is run by the phase-runner, through the server that `npm run builder` starts.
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
  const [step, setStep] = useState<StepId>(1)
  const [override, setOverride] = useState<PreviewTab | null>(null)
  const [lang, setLang] = useState<Language>('en')
  const [starting, setStarting] = useState<BaseTile | null>(null)

  const tiles = useMemo(
    () => homeTiles(context.homeTiles ?? [], ui.draft),
    [context.homeTiles, ui.draft],
  )
  // The icons that no tile uses yet (the ones of the builder and the ones written by hand, like Pulp), without the ones that are drawn for screens: the tiles that say
  // "not available yet" first, then the others.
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
  const statuses = useMemo(
    () => stepStatuses({ draft: ui.draft, problems: builder.problems, changed: builder.changed }),
    [ui.draft, builder.problems, builder.changed],
  )
  const suggestion = useMemo(() => suggestTitle(ui.base, ui.draft), [ui.base, ui.draft])

  // Selecting something also lets the preview follow it again.
  function select(selection: Selection) {
    dispatch({ type: 'select', selection })
    setOverride(null)
  }
  function go(place: Place) {
    select(place.selection)
    setStep(place.step)
  }
  function startTile(id: string) {
    const tile = tiles.find((candidate) => candidate.id === id)
    if (tile !== undefined) setStarting(tile)
  }
  function add(kind: AddKind, id: string, titleEn: string, titleId: string) {
    if (kind === 'tile') {
      dispatch({ type: 'addCategory', id, titleEn, titleId })
      setStarting(null)
    } else if (kind === 'submenu') {
      dispatch({ type: 'addGroup', id, titleEn, titleId })
    } else {
      dispatch({ type: 'addScreen', name: id, titleEn, titleId })
    }
    setOverride(null)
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

  const preview = (
    <PreviewPanel
      draft={ui.draft}
      tiles={tiles}
      selected={ui.selected}
      lang={lang}
      onLang={setLang}
      override={override}
      onTab={setOverride}
    />
  )
  const body =
    step === 1 ? (
      <StepMenu
        builder={builder}
        tiles={tiles}
        icons={icons}
        starting={starting}
        onStartTile={startTile}
        onSelect={select}
        onAdd={add}
      />
    ) : step === 2 ? (
      <StepScreens builder={builder} onSelect={select} onAdd={add} />
    ) : step === 3 ? (
      <StepFields builder={builder} onSelect={select} />
    ) : (
      <StepReview builder={builder} suggestion={suggestion} onGo={go} />
    )
  const back = (STEP_IDS[STEP_IDS.indexOf(step) - 1] ?? step) as StepId
  const next = (STEP_IDS[STEP_IDS.indexOf(step) + 1] ?? step) as StepId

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
          Design the menu of the app here: the tiles on Home, the submenus, and the form screens.
          The builder writes the code, runs your tests and saves it for you.
        </Hint>
      </View>
      <StepBar statuses={statuses} current={step} onSelect={setStep} />
      <View
        testID={isWide ? 'layout-wide' : 'layout-narrow'}
        style={{ flex: 1, flexDirection: isWide ? 'row' : 'column' }}
      >
        <ScrollView
          key={step}
          testID="step-scroll"
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: theme.layout.screenPadding,
            gap: theme.layout.sectionGap,
          }}
        >
          <ServerBanner
            project={builder.run.project}
            error={builder.run.projectError}
            onRefresh={builder.refresh}
          />
          {ui.notice === null ? null : (
            <NoticeBox kind="error" testID="builder-notice" text={ui.notice} />
          )}
          {body}
          {isWide ? null : preview}
        </ScrollView>
        {isWide ? (
          <ScrollView
            testID="preview-scroll"
            style={{ width: PREVIEW_WIDTH }}
            contentContainerStyle={{ padding: theme.layout.screenPadding }}
          >
            {preview}
          </ScrollView>
        ) : null}
      </View>
      <View
        testID="nav-bar"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: theme.spacing.md,
          padding: theme.spacing.md,
          borderTopWidth: theme.layout.borderWidth,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}
      >
        <View style={{ minWidth: 120 }}>
          <Button
            label="Back"
            variant="secondary"
            onPress={() => setStep(back)}
            disabled={step === 1}
            testID="nav-back"
          />
        </View>
        <Text
          testID="nav-position"
          style={{
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.body,
          }}
        >
          {'Step ' + String(step) + ' of ' + String(STEP_IDS.length) + ' · ' + STEP_LABELS[step]}
        </Text>
        <View style={{ minWidth: 120 }}>
          <Button
            label="Next"
            onPress={() => setStep(next)}
            disabled={step === STEP_IDS.length}
            testID="nav-next"
          />
        </View>
      </View>
    </View>
  )
}
