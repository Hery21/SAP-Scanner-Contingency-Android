import { useMemo } from 'react'
import { Platform, ScrollView, View } from 'react-native'
import { useMenuBuilder, type MenuBuilderDeps } from '../../devtools/menuBuilder/useMenuBuilder'
import { containerPath } from '../../devtools/menuBuilder/treeRows'
import { useAppTheme } from '../../theme/useAppTheme'
import { AddPanel, type AddKind, type IconChoice } from './AddPanel'
import { EditorPanel } from './EditorPanel'
import { Hint, NoticeBox, Section } from './parts'
import { PlanPanel } from './PlanPanel'
import { TreePanel } from './TreePanel'

type MenuBuilderScreenProps = {
  deps?: MenuBuilderDeps
  // The page works in the web build, in development only: it talks to a server on this computer. A test turns it on.
  enabled?: boolean
}

const WIDTH = 960

export function MenuBuilderScreen({
  deps,
  enabled = __DEV__ && Platform.OS === 'web',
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
  return <MenuBuilderBody deps={deps} />
}

// The page: the menu that the builder made, what can be added to it, what is selected, and the plan that makes the change. A change is a draft until "Apply": the plan is
// run by the phase-runner, through the server that `npm run builder` starts.
function MenuBuilderBody({ deps }: { deps: MenuBuilderDeps | undefined }) {
  const { theme } = useAppTheme()
  const builder = useMenuBuilder(deps)
  const { ui, dispatch, context } = builder

  // The icons that no category uses yet (the ones of the builder and the ones written by hand, like Pulp): the tiles that say "not available yet" first, then the others.
  const icons = useMemo<IconChoice[]>(() => {
    const used = new Set([
      ...ui.draft.map((category) => category.id),
      ...context.env.around.handwrittenCategoryIds,
    ])
    const free = context.iconNames.filter((name) => !used.has(name))
    const first = free.filter((name) => context.soonIds.includes(name))
    return [
      ...first.map((id) => ({ id, takeOver: true })),
      ...free.filter((name) => !first.includes(name)).map((id) => ({ id, takeOver: false })),
    ]
  }, [ui.draft, context])

  const place = containerPath(ui.selected)
  const selectionKey =
    ui.selected === null
      ? '-'
      : ui.selected.kind +
        ':' +
        (ui.selected.kind === 'category' ? ui.selected.id : ui.selected.path.join('/'))

  function add(kind: AddKind, id: string, titleEn: string, titleId: string) {
    if (kind === 'category') dispatch({ type: 'addCategory', id, titleEn, titleId })
    else if (kind === 'group') dispatch({ type: 'addGroup', id, titleEn, titleId })
    else dispatch({ type: 'addScreen', name: id, titleEn, titleId })
  }

  const project = builder.run.project
  const status =
    project !== null
      ? 'Branch ' +
        project.branch +
        ' · ' +
        String(project.dirty.length + project.moreDirty) +
        ' files changed' +
        (project.busy ? ' · a plan is running' : '')
      : (builder.run.projectError ?? 'Looking at the project...')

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

  return (
    <ScrollView
      testID="menu-builder"
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: theme.layout.screenPadding }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: WIDTH,
          alignSelf: 'center',
          gap: theme.layout.sectionGap,
        }}
      >
        <Section title="Menu builder" testID="project-panel">
          <Hint testID="project-status">{status}</Hint>
          <Hint>
            Changes are a draft until Apply. Apply runs a plan of the phase-runner: tests first, the
            files, the four checks, and the commits.
          </Hint>
        </Section>
        {ui.notice === null ? null : (
          <NoticeBox kind="error" testID="builder-notice" text={ui.notice} />
        )}
        <TreePanel
          rows={builder.rows}
          selected={ui.selected}
          onSelect={(selection) => dispatch({ type: 'select', selection })}
          onMove={(step) => dispatch({ type: 'move', step })}
          onRemove={() => dispatch({ type: 'remove' })}
        />
        <AddPanel
          into={place === null ? null : place.join(' / ')}
          icons={icons}
          resetKey={selectionKey + '|' + String(builder.rows.length)}
          onAdd={add}
        />
        <EditorPanel
          draft={ui.draft}
          selected={ui.selected}
          language={ui.language}
          dispatch={dispatch}
        />
        <PlanPanel
          unit={ui.unit}
          planTitle={ui.planTitle}
          onUnit={(text) => dispatch({ type: 'setUnit', text })}
          onPlanTitle={(text) => dispatch({ type: 'setPlanTitle', text })}
          problems={builder.problems}
          attempt={builder.attempt}
          gate={builder.gate}
          run={builder.run}
          changed={builder.changed}
          onCheck={builder.check}
          onApply={builder.apply}
          onDiscard={() => dispatch({ type: 'discard' })}
          onRefresh={builder.refresh}
        />
      </View>
    </ScrollView>
  )
}
