import type { JobView, Outcome, ProjectState } from './builderClient'
import { aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import { bodyOf, planFor, type ApplyBody, type PlanAttempt } from './planFor'
import {
  gate,
  idleRun,
  refreshProject,
  startRun,
  type BuilderApi,
  type RunState,
} from './runControl'
import type { Surroundings } from './validate'

const AROUND: Surroundings = {
  handwrittenScreenIds: [],
  handwrittenCategoryIds: ['pulp'],
  iconNames: ['pulp', 'apr'],
}
const BODY: ApplyBody = {
  fileName: 'phase11.5-menu-apr-screens.plan.mjs',
  name: 'Phase 11.5: APR screens',
  steps: [{ type: 'note', text: 'x' }],
}
const project = (patch: Partial<ProjectState> = {}): ProjectState => ({
  branch: 'feature',
  dirty: [],
  moreDirty: 0,
  busy: false,
  ...patch,
})
const job = (patch: Partial<JobView> = {}): JobView => ({
  id: 'j1',
  status: 'done',
  phase: 'apply',
  dryRun: false,
  fileName: BODY.fileName,
  exitCode: 0,
  error: null,
  files: ['a.ts'],
  commits: ['abc feat'],
  lines: ['ok'],
  ...patch,
})
const ok = <T>(value: T): Outcome<T> => ({ ok: true, value })
const bad = (error: string, status: number | null = 409): Outcome<never> => ({
  ok: false,
  error,
  status,
})

// A state that records every patch, applied in order, as the page does.
function recorder() {
  let current: RunState = idleRun
  const patches: Partial<RunState>[] = []
  return {
    set: (patch: Partial<RunState>) => {
      patches.push(patch)
      current = { ...current, ...patch }
    },
    get: () => current,
    patches,
  }
}

const readyAttempt = planFor(
  { unit: '11.5', title: 'APR screens', before: [], after: aprState },
  AROUND,
)
const broken: BuilderState = [{ id: 'apr', title: { en: 'APR', id: '' }, children: [] }]
const errorAttempt = planFor(
  { unit: '11.5', title: 'APR screens', before: [], after: broken },
  AROUND,
)
const nothingAttempt = planFor(
  { unit: '11.5', title: 'APR screens', before: aprState, after: aprState },
  AROUND,
)
const input = (patch: Partial<Parameters<typeof gate>[0]> = {}): Parameters<typeof gate>[0] => ({
  project: project(),
  projectError: null,
  attempt: readyAttempt,
  working: false,
  ...patch,
})

describe('refreshProject', () => {
  it('gives the project that the server says, and no error', async () => {
    const r = recorder()
    await refreshProject({ state: () => Promise.resolve(ok(project({ branch: 'trial' }))) }, r.set)
    expect(r.get().project?.branch).toBe('trial')
    expect(r.get().projectError).toBeNull()
  })

  it('gives the words of the call and no project when it did not work, and forgets an old project', async () => {
    const r = recorder()
    r.set({ project: project() })
    await refreshProject(
      { state: () => Promise.resolve(bad('Cannot reach the menu builder server', null)) },
      r.set,
    )
    expect(r.get().project).toBeNull()
    expect(r.get().projectError).toContain('Cannot reach')
  })
})

describe('startRun', () => {
  const api = (
    outcome: Outcome<JobView>,
    seen: ApplyBody[] = [],
    looks: JobView[] = [],
  ): BuilderApi => ({
    state: () => Promise.resolve(ok(project())),
    run: (body, onUpdate) => {
      seen.push(body)
      for (const look of looks) onUpdate?.(look)
      return Promise.resolve(outcome)
    },
  })

  it('sends the plan as a dry run for a check, and says that it is working before the answer comes', async () => {
    const seen: ApplyBody[] = []
    const r = recorder()
    const result = await startRun(
      api(ok(job({ dryRun: true, phase: 'check' })), seen),
      BODY,
      'check',
      r.set,
    )
    expect(seen[0]?.dryRun).toBe(true)
    expect(r.patches[0]).toEqual({ status: 'working', mode: 'check', message: null, job: null })
    expect(result).toBe('done')
  })

  it('sends the plan to be applied, with the dry run off', async () => {
    const seen: ApplyBody[] = []
    await startRun(api(ok(job()), seen), BODY, 'apply', recorder().set)
    expect(seen[0]?.dryRun).toBe(false)
    expect(seen[0]?.fileName).toBe(BODY.fileName)
    expect(seen[0]?.steps).toEqual(BODY.steps)
  })

  it('gives each look at the job to the page, and the last one when it is over', async () => {
    const r = recorder()
    await startRun(
      api(
        ok(job()),
        [],
        [job({ status: 'running', lines: ['a'] }), job({ status: 'running', lines: ['a', 'b'] })],
      ),
      BODY,
      'apply',
      r.set,
    )
    const lines = r.patches.flatMap((patch) =>
      patch.job !== undefined && patch.job !== null ? [patch.job.lines.length] : [],
    )
    expect(lines).toEqual([1, 2, 1])
    expect(r.get()).toMatchObject({ status: 'finished', message: null })
    expect(r.get().job?.status).toBe('done')
  })

  it('says "failed" for a job that stopped, keeps its lines, and has no message of its own', async () => {
    const r = recorder()
    const result = await startRun(
      api(
        ok(job({ status: 'failed', exitCode: 1, error: 'The plan stopped.', lines: ['STOP: x'] })),
      ),
      BODY,
      'apply',
      r.set,
    )
    expect(result).toBe('failed')
    expect(r.get().job?.lines).toEqual(['STOP: x'])
    expect(r.get().message).toBeNull()
    expect(r.get().status).toBe('finished')
  })

  it('says "error" with the words of the call when the plan could not be sent or followed', async () => {
    const r = recorder()
    const result = await startRun(
      api(bad('The project is on main. Switch to the branch that you work on first.')),
      BODY,
      'apply',
      r.set,
    )
    expect(result).toBe('error')
    expect(r.get().message).toContain('on main')
    expect(r.get().job).toBeNull()
    expect(r.get().status).toBe('finished')
  })

  it('looks at the project again when it is over, whatever the result', async () => {
    for (const outcome of [ok(job()), ok(job({ status: 'failed' })), bad('x')]) {
      const r = recorder()
      await startRun(api(outcome), BODY, 'apply', r.set)
      expect(r.get().project?.branch).toBe('feature')
    }
  })
})

describe('gate', () => {
  it('allows a plan that is ready, on a clean branch, while nothing runs', () => {
    expect(gate(input())).toEqual({ allowed: true, reason: null })
  })

  it('does not allow a plan while one runs, and says so before anything else', () => {
    expect(gate(input({ working: true, project: null }))).toEqual({
      allowed: false,
      reason: 'A plan is running.',
    })
  })

  it('says that it is looking at the project, or why it could not, when there is no project', () => {
    expect(gate(input({ project: null })).reason).toContain('Looking at the project')
    expect(
      gate(input({ project: null, projectError: 'Cannot reach the menu builder server at x.' }))
        .reason,
    ).toContain('Cannot reach')
    expect(gate(input({ project: null })).allowed).toBe(false)
  })

  it('does not allow a plan while the server runs another one, on main, or with files that are changed', () => {
    expect(gate(input({ project: project({ busy: true }) })).reason).toContain('another plan')
    expect(gate(input({ project: project({ branch: 'main' }) })).reason).toContain('on main')
    const dirty = gate(input({ project: project({ dirty: ['a.ts', 'b.ts'], moreDirty: 3 }) }))
    expect(dirty.allowed).toBe(false)
    expect(dirty.reason).toContain('5 files changed')
    expect(gate(input({ project: project({ dirty: ['a.ts'] }) })).reason).toContain(
      '1 file changed',
    )
  })

  it('asks for the unit and the title when there is no plan yet', () => {
    expect(gate(input({ attempt: null })).reason).toContain('Enter the unit number and a title')
  })

  it('says how many errors of the draft stop the plan, in the singular and the plural', () => {
    expect(errorAttempt.ok).toBe(false)
    const reason = gate(input({ attempt: errorAttempt })).reason ?? ''
    expect(reason).toMatch(/Put right the \d+ errors? of the draft first/)
    const one: PlanAttempt = {
      ok: false,
      error: null,
      problems: [
        { level: 'error', where: 'x', message: 'y' },
        { level: 'warning', where: 'x', message: 'z' },
      ],
    }
    expect(gate(input({ attempt: one })).reason).toBe('Put right the 1 error of the draft first.')
  })

  it('says the words of the plan maker when it could not make a plan', () => {
    expect(nothingAttempt.ok).toBe(false)
    expect(gate(input({ attempt: nothingAttempt })).reason).toContain('nothing to do')
  })

  it('gives the body that bodyOf makes for a plan that the gate allows', () => {
    if (!readyAttempt.ok) throw new Error('the draft is ready')
    expect(bodyOf(readyAttempt.plan, readyAttempt.name).fileName).toBe(readyAttempt.plan.fileName)
  })
})
