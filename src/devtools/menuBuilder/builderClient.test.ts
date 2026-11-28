import { createBuilderClient, type FetchLike, type JobView } from './builderClient'
import type { ApplyBody } from './planFor'

type Call = { url: string; method: string; headers: Record<string, string>; body: unknown }
type Reply = { status: number; body: unknown }

const BASE = 'http://127.0.0.1:8004'
const BODY: ApplyBody = {
  fileName: 'phase11.5-menu-apr-screens.plan.mjs',
  name: 'Phase 11.5: APR screens',
  steps: [{ type: 'note', text: 'x' }],
}

// A fake of the server of unit 11.1: it answers as that server does (the token, then the answers with ok true or false), and notes every call.
// `handle` answers everything but the token, which is a new one each time it is asked for, unless the test says otherwise.
function fakeServer(
  handle: (call: Call, index: number) => Reply | 'down' | 'not-json',
  tokens: string[] = ['tok-1', 'tok-2', 'tok-3'],
) {
  const calls: Call[] = []
  let issued = 0
  const fetchImpl: FetchLike = (url, init) => {
    const call: Call = {
      url,
      method: init?.method ?? 'GET',
      headers: init?.headers ?? {},
      body: init?.body === undefined ? undefined : (JSON.parse(init.body) as unknown),
    }
    calls.push(call)
    const answer: Reply | 'down' | 'not-json' = call.url.endsWith('/__builder/token')
      ? { status: 200, body: { ok: true, token: tokens[issued++] ?? 'tok-last' } }
      : handle(call, calls.length)
    if (answer === 'down') return Promise.reject(new TypeError('Failed to fetch'))
    if (answer === 'not-json')
      return Promise.resolve({
        status: 200,
        json: () => Promise.reject(new SyntaxError('Unexpected token <')),
      })
    return Promise.resolve({ status: answer.status, json: () => Promise.resolve(answer.body) })
  }
  return { fetchImpl, calls }
}

const job = (patch: Partial<Record<string, unknown>> = {}): Record<string, unknown> => ({
  id: 'job1',
  status: 'running',
  phase: 'check',
  dryRun: false,
  fileName: BODY.fileName,
  exitCode: null,
  error: null,
  files: [],
  commits: [],
  lines: [],
  ...patch,
})
const tokenCalls = (calls: Call[]): number =>
  calls.filter((call) => call.url.endsWith('/__builder/token')).length
const instant = (): { sleep: (ms: number) => Promise<void>; waits: number[] } => {
  const waits: number[] = []
  return { waits, sleep: (ms) => Promise.resolve().then(() => void waits.push(ms)) }
}

describe('the client of the menu builder server: the token', () => {
  it('asks for the token first, sends it with the next request, and keeps it for the ones after', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 200,
      body: { ok: true, branch: 'feature', dirty: [], busy: false },
    }))
    const client = createBuilderClient({ baseUrl: BASE, fetchImpl })
    await client.state()
    await client.state()
    expect(calls.map((call) => call.url)).toEqual([
      BASE + '/__builder/token',
      BASE + '/__builder/state',
      BASE + '/__builder/state',
    ])
    expect(calls[0]?.headers.Authorization).toBeUndefined()
    expect(calls[1]?.headers.Authorization).toBe('Bearer tok-1')
    expect(calls[2]?.headers.Authorization).toBe('Bearer tok-1')
    expect(tokenCalls(calls)).toBe(1)
  })

  it('asks for a new token once when the server does not know the one that it has, and sends the request again', async () => {
    const { fetchImpl, calls } = fakeServer((call) =>
      call.headers.Authorization === 'Bearer tok-2'
        ? { status: 200, body: { ok: true, branch: 'feature', dirty: [], busy: false } }
        : {
            status: 401,
            body: { ok: false, error: 'The token is missing or is not the one of this server.' },
          },
    )
    const client = createBuilderClient({ baseUrl: BASE, fetchImpl })
    const answer = await client.state()
    expect(answer.ok).toBe(true)
    expect(tokenCalls(calls)).toBe(2)
    expect(calls.map((call) => call.headers.Authorization ?? '-')).toEqual([
      '-',
      'Bearer tok-1',
      '-',
      'Bearer tok-2',
    ])
  })

  it('gives the words of the server when the new token is refused too, and does not ask again', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 401,
      body: { ok: false, error: 'Nobody gets in.' },
    }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).state()
    expect(answer).toEqual({ ok: false, status: 401, error: 'Nobody gets in.' })
    expect(tokenCalls(calls)).toBe(2)
  })

  it('gives the words of the server when it will not give a token to this page', async () => {
    const calls: string[] = []
    const fetchImpl: FetchLike = (url) => {
      calls.push(url)
      return Promise.resolve({
        status: 403,
        json: () =>
          Promise.resolve({
            ok: false,
            error: 'This page is not allowed to use the menu builder server.',
          }),
      })
    }
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).state()
    expect(answer).toEqual({
      ok: false,
      status: 403,
      error: 'This page is not allowed to use the menu builder server.',
    })
    expect(calls).toEqual([BASE + '/__builder/token'])
  })

  it('takes an address with a slash at the end', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 200,
      body: { ok: true, branch: 'b', dirty: [], busy: false },
    }))
    await createBuilderClient({ baseUrl: BASE + '/', fetchImpl }).state()
    expect(calls[0]?.url).toBe(BASE + '/__builder/token')
  })
})

describe('the client of the menu builder server: when it cannot be reached or understood', () => {
  it('says how to start the server, and that the page is for the web build, when nothing answers', async () => {
    const client = createBuilderClient({
      baseUrl: BASE,
      fetchImpl: () => Promise.reject(new TypeError('Failed to fetch')),
    })
    const answer = await client.state()
    expect(answer.ok).toBe(false)
    expect(answer.ok ? '' : answer.error).toContain('npm run builder')
    expect(answer.ok ? '' : answer.error).toContain('web build')
    expect(answer.ok ? '' : answer.error).toContain(BASE)
    expect(answer.ok ? 0 : answer.status).toBeNull()
  })

  it('says the same when it stops answering after the token was given', async () => {
    const { fetchImpl } = fakeServer(() => 'down')
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).apply(BODY)
    expect(answer.ok ? '' : answer.error).toContain('npm run builder')
  })

  it('says that an answer that is not JSON was not understood', async () => {
    const { fetchImpl } = fakeServer(() => 'not-json')
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).state()
    expect(answer.ok).toBe(false)
    expect(answer.ok ? '' : answer.error).toContain('server answered with status 200')
  })

  it('says that an answer with the wrong shape was not understood', async () => {
    const wrongState = fakeServer(() => ({ status: 200, body: { ok: true, branch: 7 } }))
    expect(
      (await createBuilderClient({ baseUrl: BASE, fetchImpl: wrongState.fetchImpl }).state()).ok,
    ).toBe(false)
    const wrongApply = fakeServer(() => ({ status: 202, body: { ok: true } }))
    const applied = await createBuilderClient({
      baseUrl: BASE,
      fetchImpl: wrongApply.fetchImpl,
    }).apply(BODY)
    expect(applied.ok ? '' : applied.error).toContain('not understood')
    const wrongJob = fakeServer(() => ({
      status: 200,
      body: { ok: true, job: { id: 'x', status: 'weird' } },
    }))
    expect(
      (await createBuilderClient({ baseUrl: BASE, fetchImpl: wrongJob.fetchImpl }).job('x')).ok,
    ).toBe(false)
  })
})

describe('the client of the menu builder server: the state of the project', () => {
  it('gives the branch, the files that are changed, how many more there are, and whether a plan runs', async () => {
    const { fetchImpl } = fakeServer(() => ({
      status: 200,
      body: {
        ok: true,
        branch: 'trial/material-3-design',
        dirty: ['a.ts', 'b.ts', 5],
        moreDirty: 12,
        busy: true,
      },
    }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).state()
    expect(answer).toEqual({
      ok: true,
      value: {
        branch: 'trial/material-3-design',
        dirty: ['a.ts', 'b.ts'],
        moreDirty: 12,
        busy: true,
      },
    })
  })

  it('has no more files and no plan running when the server does not say so', async () => {
    const { fetchImpl } = fakeServer(() => ({
      status: 200,
      body: { ok: true, branch: 'b', dirty: [] },
    }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).state()
    expect(answer).toEqual({
      ok: true,
      value: { branch: 'b', dirty: [], moreDirty: 0, busy: false },
    })
  })
})

describe('the client of the menu builder server: sending a plan', () => {
  it('posts the plan as JSON with the token, and gives the job to look at', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 202,
      body: { ok: true, jobId: 'job1', fileName: BODY.fileName, dryRun: true },
    }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).apply({
      ...BODY,
      dryRun: true,
    })
    expect(answer).toEqual({
      ok: true,
      value: { jobId: 'job1', fileName: BODY.fileName, dryRun: true },
    })
    const post = calls[1]
    expect(post?.method).toBe('POST')
    expect(post?.url).toBe(BASE + '/__builder/apply-plan')
    expect(post?.headers['Content-Type']).toBe('application/json')
    expect(post?.headers.Authorization).toBe('Bearer tok-1')
    expect(post?.body).toEqual({ ...BODY, dryRun: true })
  })

  it('gives the words of the server when it refuses the plan', async () => {
    const { fetchImpl } = fakeServer(() => ({
      status: 409,
      body: {
        ok: false,
        error: 'The project is on main. Switch to the branch that you work on first.',
      },
    }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).apply(BODY)
    expect(answer).toEqual({
      ok: false,
      status: 409,
      error: 'The project is on main. Switch to the branch that you work on first.',
    })
  })

  it('says the status when the server refuses with no words', async () => {
    const { fetchImpl } = fakeServer(() => ({ status: 500, body: 'oops' }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).apply(BODY)
    expect(answer).toEqual({
      ok: false,
      status: 500,
      error: 'The menu builder server answered with status 500.',
    })
  })

  it('does not send a plan twice by itself: a refused plan is sent once', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 400,
      body: { ok: false, error: 'bad' },
    }))
    await createBuilderClient({ baseUrl: BASE, fetchImpl }).apply(BODY)
    expect(calls.filter((call) => call.url.endsWith('/apply-plan'))).toHaveLength(1)
  })
})

describe('the client of the menu builder server: a job', () => {
  it('reads a job, with the lines of the runner, the files and the commits', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 200,
      body: {
        ok: true,
        job: job({
          status: 'done',
          phase: 'apply',
          exitCode: 0,
          files: ['a.ts'],
          commits: ['abc feat'],
          lines: ['one', 'two'],
        }),
      },
    }))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl }).job('job/1 ?')
    expect(answer).toEqual({
      ok: true,
      value: {
        id: 'job1',
        status: 'done',
        phase: 'apply',
        dryRun: false,
        fileName: BODY.fileName,
        exitCode: 0,
        error: null,
        files: ['a.ts'],
        commits: ['abc feat'],
        lines: ['one', 'two'],
      },
    })
    expect(calls[1]?.url).toBe(BASE + '/__builder/job/job%2F1%20%3F')
  })

  it('says that there is no such job', async () => {
    const { fetchImpl } = fakeServer(() => ({
      status: 404,
      body: { ok: false, error: 'There is no such job.' },
    }))
    expect(await createBuilderClient({ baseUrl: BASE, fetchImpl }).job('x')).toEqual({
      ok: false,
      status: 404,
      error: 'There is no such job.',
    })
  })
})

describe('the client of the menu builder server: running a plan to its end', () => {
  const started = {
    status: 202,
    body: { ok: true, jobId: 'job1', fileName: BODY.fileName, dryRun: false },
  }
  const looked = (...jobs: Record<string, unknown>[]) => {
    let at = 0
    return (call: Call): Reply =>
      call.url.endsWith('/apply-plan')
        ? started
        : { status: 200, body: { ok: true, job: jobs[Math.min(at++, jobs.length - 1)] } }
  }

  it('sends the plan, looks at the job until it is over, and gives each look to the page', async () => {
    const { fetchImpl, calls } = fakeServer(
      looked(
        job({ lines: ['a'] }),
        job({ phase: 'apply', lines: ['a', 'b'] }),
        job({
          status: 'done',
          phase: 'apply',
          exitCode: 0,
          lines: ['a', 'b', 'c'],
          commits: ['x feat'],
        }),
      ),
    )
    const { sleep, waits } = instant()
    const seen: JobView[] = []
    const answer = await createBuilderClient({
      baseUrl: BASE,
      fetchImpl,
      sleep,
      intervalMs: 50,
    }).run(BODY, (view) => seen.push(view))
    expect(answer.ok && answer.value.status).toBe('done')
    expect(seen.map((view) => view.lines.length)).toEqual([1, 2, 3])
    expect(seen.map((view) => view.phase)).toEqual(['check', 'apply', 'apply'])
    expect(waits).toEqual([50, 50])
    expect(calls.filter((call) => call.url.endsWith('/apply-plan'))).toHaveLength(1)
  })

  it('gives a job that failed as an answer, with its lines, because the lines say why', async () => {
    const { fetchImpl } = fakeServer(
      looked(
        job({
          status: 'failed',
          exitCode: 1,
          error: 'The check (a dry run) stopped. Nothing was written.',
          lines: ['STOP: x'],
        }),
      ),
    )
    const answer = await createBuilderClient({
      baseUrl: BASE,
      fetchImpl,
      sleep: instant().sleep,
    }).run(BODY)
    expect(answer.ok).toBe(true)
    expect(answer.ok ? answer.value.status : '').toBe('failed')
    expect(answer.ok ? answer.value.error : '').toContain('Nothing was written')
    expect(answer.ok ? answer.value.lines : []).toEqual(['STOP: x'])
  })

  it('does not look at any job when the server refuses the plan', async () => {
    const { fetchImpl, calls } = fakeServer(() => ({
      status: 409,
      body: { ok: false, error: 'Another plan is still running.' },
    }))
    const answer = await createBuilderClient({
      baseUrl: BASE,
      fetchImpl,
      sleep: instant().sleep,
    }).run(BODY)
    expect(answer).toEqual({ ok: false, status: 409, error: 'Another plan is still running.' })
    expect(calls.some((call) => call.url.includes('/job/'))).toBe(false)
  })

  it('stops with the words of the server when a look at the job does not work', async () => {
    const { fetchImpl } = fakeServer((call) =>
      call.url.endsWith('/apply-plan')
        ? started
        : { status: 404, body: { ok: false, error: 'There is no such job.' } },
    )
    const answer = await createBuilderClient({
      baseUrl: BASE,
      fetchImpl,
      sleep: instant().sleep,
    }).run(BODY)
    expect(answer).toEqual({ ok: false, status: 404, error: 'There is no such job.' })
  })

  it('gives up after the looks that it was told to make, and says where to look', async () => {
    const { fetchImpl, calls } = fakeServer(looked(job()))
    const { sleep, waits } = instant()
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl, sleep, maxPolls: 3 }).run(
      BODY,
    )
    expect(answer.ok).toBe(false)
    expect(answer.ok ? '' : answer.error).toContain('still running after 3 looks')
    expect(answer.ok ? '' : answer.error).toContain('npm run builder')
    expect(calls.filter((call) => call.url.includes('/job/'))).toHaveLength(3)
    expect(waits).toHaveLength(3)
  })

  it('waits with the timer of the page when it is not given a function for the looks', async () => {
    const { fetchImpl } = fakeServer(looked(job(), job({ status: 'done', exitCode: 0 })))
    const answer = await createBuilderClient({ baseUrl: BASE, fetchImpl, intervalMs: 1 }).run(BODY)
    expect(answer.ok && answer.value.status).toBe('done')
  })
})
