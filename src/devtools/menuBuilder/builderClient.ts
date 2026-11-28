import type { ApplyBody } from './planFor'

// The client of the menu builder server (tools/menu-builder): it asks for the token first, sends it with every other request, and follows a job until it is over.
// The page gives it `fetch` and the address, so that no test needs a server, and the page needs no other way to talk to it. Every answer is an Outcome: what came
// back, or the words to show. The words of the server are shown as they are: this is a page for the developer, not for an operator.

export type FetchResponse = { readonly status: number; json(): Promise<unknown> }
export type FetchLike = (
  url: string,
  init?: { method?: string; headers?: Record<string, string>; body?: string },
) => Promise<FetchResponse>

export type Outcome<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string; readonly status: number | null }

export type ProjectState = {
  readonly branch: string
  readonly dirty: readonly string[]
  readonly moreDirty: number
  readonly busy: boolean
}
export type ApplyStarted = {
  readonly jobId: string
  readonly fileName: string
  readonly dryRun: boolean
}
export type JobView = {
  readonly id: string
  readonly status: 'running' | 'done' | 'failed'
  readonly phase: 'check' | 'apply'
  readonly dryRun: boolean
  readonly fileName: string
  readonly exitCode: number | null
  readonly error: string | null
  readonly files: readonly string[]
  readonly commits: readonly string[]
  readonly lines: readonly string[]
}

export type BuilderClientOptions = {
  readonly baseUrl: string
  readonly fetchImpl: FetchLike
  readonly sleep?: (ms: number) => Promise<void>
  // How long to wait between two looks at a job, and how many looks to make: a plan runs for minutes (the server stops one after 20 minutes).
  readonly intervalMs?: number
  readonly maxPolls?: number
}

type Raw = { readonly status: number; readonly body: Record<string, unknown> }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    globalThis.setTimeout(resolve, ms)
  })

function toJobView(value: unknown): JobView | null {
  if (!isRecord(value)) return null
  const { id, status, phase, fileName } = value
  if (typeof id !== 'string' || typeof fileName !== 'string') return null
  if (status !== 'running' && status !== 'done' && status !== 'failed') return null
  return {
    id,
    status,
    phase: phase === 'apply' ? 'apply' : 'check',
    dryRun: value.dryRun === true,
    fileName,
    exitCode: typeof value.exitCode === 'number' ? value.exitCode : null,
    error: typeof value.error === 'string' ? value.error : null,
    files: strings(value.files),
    commits: strings(value.commits),
    lines: strings(value.lines),
  }
}

export function createBuilderClient(options: BuilderClientOptions) {
  const base = options.baseUrl.replace(/\/+$/, '')
  const sleep = options.sleep ?? defaultSleep
  const intervalMs = options.intervalMs ?? 700
  const maxPolls = options.maxPolls ?? 2000
  let token: string | null = null

  const unreachable = (): { ok: false; error: string; status: null } => ({
    ok: false,
    status: null,
    error:
      'Cannot reach the menu builder server at ' +
      base +
      '. Start it with npm run builder, and open this page in the web build (npm run web).',
  })
  const notUnderstood = (status: number): { ok: false; error: string; status: number } => ({
    ok: false,
    status,
    error:
      'The menu builder server answered something that was not understood (status ' +
      String(status) +
      ').',
  })
  const said = (answer: Raw): string =>
    typeof answer.body.error === 'string'
      ? answer.body.error
      : 'The menu builder server answered with status ' + String(answer.status) + '.'

  async function raw(
    path: string,
    method: string,
    headers: Record<string, string>,
    body?: unknown,
  ): Promise<Raw | null> {
    try {
      const response = await options.fetchImpl(base + path, {
        method,
        headers: body === undefined ? headers : { ...headers, 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      })
      let json: unknown = null
      try {
        json = await response.json()
      } catch {
        json = null
      }
      return { status: response.status, body: isRecord(json) ? json : {} }
    } catch {
      return null
    }
  }

  async function ensureToken(): Promise<Outcome<string>> {
    if (token !== null) return { ok: true, value: token }
    const answer = await raw('/__builder/token', 'GET', {})
    if (answer === null) return unreachable()
    if (answer.status !== 200 || typeof answer.body.token !== 'string') {
      return answer.status === 200
        ? notUnderstood(answer.status)
        : { ok: false, status: answer.status, error: said(answer) }
    }
    token = answer.body.token
    return { ok: true, value: token }
  }

  // A request with the token. A token that the server does not know (it was started again) is asked for once more, and the request is sent once more.
  async function authed(
    path: string,
    method: string,
    body?: unknown,
  ): Promise<Outcome<Record<string, unknown>>> {
    for (let attempt = 0; attempt < 2; attempt++) {
      const got = await ensureToken()
      if (!got.ok) return got
      const answer = await raw(path, method, { Authorization: 'Bearer ' + got.value }, body)
      if (answer === null) return unreachable()
      if (answer.status === 401 && attempt === 0) {
        token = null
        continue
      }
      if (answer.status >= 200 && answer.status < 300 && answer.body.ok === true)
        return { ok: true, value: answer.body }
      return { ok: false, status: answer.status, error: said(answer) }
    }
    return { ok: false, status: 401, error: 'The menu builder server did not take its own token.' }
  }

  async function state(): Promise<Outcome<ProjectState>> {
    const got = await authed('/__builder/state', 'GET')
    if (!got.ok) return got
    const body = got.value
    if (typeof body.branch !== 'string' || !Array.isArray(body.dirty)) return notUnderstood(200)
    return {
      ok: true,
      value: {
        branch: body.branch,
        dirty: strings(body.dirty),
        moreDirty: typeof body.moreDirty === 'number' ? body.moreDirty : 0,
        busy: body.busy === true,
      },
    }
  }

  async function apply(body: ApplyBody): Promise<Outcome<ApplyStarted>> {
    const got = await authed('/__builder/apply-plan', 'POST', body)
    if (!got.ok) return got
    const { jobId, fileName, dryRun } = got.value
    if (typeof jobId !== 'string' || typeof fileName !== 'string') return notUnderstood(202)
    return { ok: true, value: { jobId, fileName, dryRun: dryRun === true } }
  }

  async function job(id: string): Promise<Outcome<JobView>> {
    const got = await authed('/__builder/job/' + encodeURIComponent(id), 'GET')
    if (!got.ok) return got
    const view = toJobView(got.value.job)
    return view === null ? notUnderstood(200) : { ok: true, value: view }
  }

  // Sends the plan and looks at the job until it is over. A job that failed is an answer like any other (its lines say why): only a call that did not work is an error.
  async function run(
    body: ApplyBody,
    onUpdate?: (job: JobView) => void,
  ): Promise<Outcome<JobView>> {
    const started = await apply(body)
    if (!started.ok) return started
    for (let poll = 0; poll < maxPolls; poll++) {
      const looked = await job(started.value.jobId)
      if (!looked.ok) return looked
      onUpdate?.(looked.value)
      if (looked.value.status !== 'running') return looked
      await sleep(intervalMs)
    }
    return {
      ok: false,
      status: null,
      error:
        'The plan is still running after ' +
        String(maxPolls) +
        ' looks. Look at the runner in the terminal of npm run builder.',
    }
  }

  return { state, apply, job, run }
}
