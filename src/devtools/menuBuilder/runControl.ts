import type { ApplyBody, PlanAttempt } from './planFor'
import type { JobView, Outcome, ProjectState } from './builderClient'

// The client of the menu builder server, as much of it as the page uses (a fake has these three, and no more).
export type BuilderApi = {
  state(): Promise<Outcome<ProjectState>>
  run(body: ApplyBody, onUpdate?: (job: JobView) => void): Promise<Outcome<JobView>>
}

// What the page shows about the project and about the plan that runs. `job` is the last look at the job of the server, and `message` is the words of a call that did
// not work (a job that failed is not that: its lines say why).
export type RunState = {
  readonly status: 'idle' | 'working' | 'finished'
  readonly mode: 'check' | 'apply' | null
  readonly message: string | null
  readonly job: JobView | null
  readonly project: ProjectState | null
  readonly projectError: string | null
}

export const idleRun: RunState = {
  status: 'idle',
  mode: null,
  message: null,
  job: null,
  project: null,
  projectError: null,
}

export type RunPatch = (patch: Partial<RunState>) => void

export async function refreshProject(api: Pick<BuilderApi, 'state'>, set: RunPatch): Promise<void> {
  const looked = await api.state()
  if (looked.ok) set({ project: looked.value, projectError: null })
  else set({ project: null, projectError: looked.error })
}

// How a run ended: the plan went through, it stopped (the lines say why), or the call did not work.
export type RunResult = 'done' | 'failed' | 'error'

// Sends the plan as a check (a dry run, which writes nothing) or to be applied, and gives each look at the job to the page. Afterwards it looks at the project again,
// because an apply changes the branch and the files.
export async function startRun(
  api: BuilderApi,
  body: ApplyBody,
  mode: 'check' | 'apply',
  set: RunPatch,
): Promise<RunResult> {
  set({ status: 'working', mode, message: null, job: null })
  const outcome = await api.run({ ...body, dryRun: mode === 'check' }, (job) => set({ job }))
  let result: RunResult
  if (outcome.ok) {
    set({ status: 'finished', job: outcome.value })
    result = outcome.value.status === 'done' ? 'done' : 'failed'
  } else {
    set({ status: 'finished', message: outcome.error })
    result = 'error'
  }
  await refreshProject(api, set)
  return result
}

export type Gate = { readonly allowed: boolean; readonly reason: string | null }

const files = (count: number): string => String(count) + ' file' + (count === 1 ? '' : 's')

// Whether a plan may be sent now, and if not, why: the server and the runner refuse a plan on main, with files that are changed, or while another plan runs, and a plan
// that has an error is not made. The page says the reason instead of sending a plan that will be refused.
export function gate(input: {
  readonly project: ProjectState | null
  readonly projectError: string | null
  readonly attempt: PlanAttempt | null
  readonly working: boolean
}): Gate {
  const no = (reason: string): Gate => ({ allowed: false, reason })
  if (input.working) return no('A plan is running.')
  if (input.project === null) return no(input.projectError ?? 'Looking at the project...')
  if (input.project.busy) return no('The server is running another plan.')
  if (input.project.branch === 'main')
    return no('The project is on main. Switch to the branch that you work on.')
  if (input.project.dirty.length > 0) {
    const count = input.project.dirty.length + input.project.moreDirty
    return no(
      'The working tree is not clean: ' +
        files(count) +
        ' changed. Commit or stash them, as the runner needs a clean tree.',
    )
  }
  if (input.attempt === null) return no('Enter the unit number and a title to make the plan.')
  if (!input.attempt.ok) {
    if (input.attempt.error !== null) return no(input.attempt.error)
    const errors = input.attempt.problems.filter((problem) => problem.level === 'error').length
    return no(
      'Put right the ' +
        String(errors) +
        ' error' +
        (errors === 1 ? '' : 's') +
        ' of the draft first.',
    )
  }
  return { allowed: true, reason: null }
}
