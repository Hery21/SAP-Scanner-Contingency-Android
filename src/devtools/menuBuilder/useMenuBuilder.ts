import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { loadAppContext, type BuilderContext, type LoadedContext } from './appContext'
import { createBuilderClient, type FetchLike } from './builderClient'
import {
  createReducer,
  initialState,
  type BuilderAction,
  type BuilderUiState,
} from './builderReducer'
import { bodyOf, planFor, type PlanAttempt } from './planFor'
import {
  gate,
  idleRun,
  refreshProject,
  startRun,
  type Gate,
  type RunPatch,
  type RunState,
} from './runControl'
import { treeRows, type TreeRow } from './treeRows'
import { validateState, type Problem } from './validate'

// The server of the menu builder (tools/menu-builder), which `npm run builder` starts. The page is open at http://localhost:8081, an address that the server knows.
export const BUILDER_URL = 'http://127.0.0.1:8004'

const defaultFetch: FetchLike = (url, init) => fetch(url, init)

// What a test gives the page in place of the app: the draft and the surroundings, `fetch`, the address, and the wait between two looks at a job.
export type MenuBuilderDeps = {
  readonly context?: LoadedContext
  readonly baseUrl?: string
  readonly fetchImpl?: FetchLike
  readonly sleep?: (ms: number) => Promise<void>
  readonly intervalMs?: number
}

export type MenuBuilder = {
  // Why the page cannot start (the generated file is not as the builder writes it), or null.
  readonly loadError: string | null
  readonly ui: BuilderUiState
  readonly dispatch: (action: BuilderAction) => void
  readonly rows: readonly TreeRow[]
  readonly problems: readonly Problem[]
  readonly attempt: PlanAttempt | null
  readonly run: RunState
  readonly gate: Gate
  readonly context: BuilderContext
  readonly changed: boolean
  readonly refresh: () => void
  readonly check: () => void
  readonly apply: () => void
}

const NO_CONTEXT: BuilderContext = {
  base: [],
  env: {
    around: { handwrittenScreenIds: [], handwrittenCategoryIds: [], iconNames: [] },
    handwrittenLoadingTypes: [],
  },
  iconNames: [],
  soonIds: [],
}

export function useMenuBuilder(deps: MenuBuilderDeps = {}): MenuBuilder {
  const [loaded] = useState<LoadedContext>(() => deps.context ?? loadAppContext())
  const context = loaded.ok ? loaded.context : NO_CONTEXT
  const reducer = useMemo(() => createReducer(context.env), [context])
  const [ui, dispatch] = useReducer(reducer, context.base, initialState)
  const [run, setRun] = useState<RunState>(idleRun)
  const patchRun = useCallback<RunPatch>(
    (patch) => setRun((current) => ({ ...current, ...patch })),
    [],
  )
  const { baseUrl, fetchImpl, sleep, intervalMs } = deps
  const client = useMemo(
    () =>
      createBuilderClient({
        baseUrl: baseUrl ?? BUILDER_URL,
        fetchImpl: fetchImpl ?? defaultFetch,
        ...(sleep === undefined ? {} : { sleep }),
        ...(intervalMs === undefined ? {} : { intervalMs }),
      }),
    [baseUrl, fetchImpl, sleep, intervalMs],
  )

  const refresh = useCallback(() => {
    void refreshProject(client, patchRun)
  }, [client, patchRun])
  useEffect(() => {
    refresh()
  }, [refresh])

  const rows = useMemo(() => treeRows(ui.draft), [ui.draft])
  const problems = useMemo(() => validateState(ui.draft, context.env.around), [ui.draft, context])
  const started = ui.unit.trim() !== '' || ui.planTitle.trim() !== ''
  const attempt = useMemo(
    () =>
      started
        ? planFor(
            { unit: ui.unit.trim(), title: ui.planTitle.trim(), before: ui.base, after: ui.draft },
            context.env.around,
          )
        : null,
    [started, ui.unit, ui.planTitle, ui.base, ui.draft, context],
  )
  const allowed = gate({
    project: run.project,
    projectError: run.projectError,
    attempt,
    working: run.status === 'working',
  })

  const send = useCallback(
    (mode: 'check' | 'apply') => {
      if (!allowed.allowed || attempt === null || !attempt.ok) return
      void startRun(client, bodyOf(attempt.plan, attempt.name), mode, patchRun).then((result) => {
        if (mode === 'apply' && result === 'done') dispatch({ type: 'applied' })
      })
    },
    [allowed.allowed, attempt, client, patchRun],
  )
  const check = useCallback(() => send('check'), [send])
  const apply = useCallback(() => send('apply'), [send])

  return {
    loadError: loaded.ok ? null : loaded.error,
    ui,
    dispatch,
    rows,
    problems,
    attempt,
    run,
    gate: allowed,
    context,
    changed: ui.draft !== ui.base,
    refresh,
    check,
    apply,
  }
}
