/// <reference types="node" />
import { execFileSync, spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { Buffer } from 'node:buffer'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { request } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { clearTimeout, setTimeout } from 'node:timers'
import { pathToFileURL } from 'node:url'
import { buildPlan } from '../../src/devtools/menuBuilder/emitPlan'
import {
  aprLoadingExample,
  aprLoadingTwo,
  aprState,
} from '../../src/devtools/menuBuilder/menuBuilder.fixtures'
import type { BuilderState } from '../../src/devtools/menuBuilder/model'

// The server of the menu builder page (tools/menu-builder/server.mjs) is started for real, on a free port, over a project of its own: a folder in the temporary
// folder of the computer, with a git repository and a runner that only writes down how it was called. Then it is called over HTTP, as the page will call it.
// It is never pointed at this project, so no test here can write a file or make a commit in it.

jest.setTimeout(60000)

const ORIGIN = 'http://localhost:8081'
const START_WAIT_MS = 20000
const FAKE_RUNNER = [
  "import { appendFileSync, existsSync, readFileSync } from 'node:fs'",
  "import { setTimeout } from 'node:timers'",
  'const args = process.argv.slice(2)',
  "appendFileSync('runner-calls.log', args.join(' ') + '\\n')",
  "const mode = existsSync('fake-runner-mode.txt') ? readFileSync('fake-runner-mode.txt', 'utf8').trim() : 'ok'",
  "const dry = args.includes('--dry-run')",
  "console.log('fake runner ' + (dry ? '(dry run)' : '(real)'))",
  "console.log('\\u001b[32mplan: ' + args.find((arg) => !arg.startsWith('--')) + '\\u001b[0m')",
  "if (mode === 'hang') await new Promise((done) => setTimeout(done, 30000))",
  "if (mode === 'slow') await new Promise((done) => setTimeout(done, 700))",
  "if (mode === 'fail' || (mode === 'fail-real' && !dry)) {",
  "  console.log('the fake step failed')",
  '  process.exit(1)',
  '}',
  "console.log('Plan complete')",
].join('\n')

type Step = Record<string, unknown>
type Body = { fileName: unknown; name?: unknown; steps: unknown; dryRun?: unknown }
type JobView = {
  id: string
  status: string
  phase: string
  dryRun: boolean
  fileName: string
  exitCode: number | null
  error: string | null
  files: string[]
  commits: string[]
  lines: string[]
}
type Reply = {
  ok?: boolean
  error?: string
  token?: string
  jobId?: string
  fileName?: string
  dryRun?: boolean
  branch?: string
  dirty?: string[]
  busy?: boolean
  job?: JobView
}
type Answer = {
  status: number
  headers: Record<string, string | string[] | undefined>
  body: Reply
}
type Running = { child: ChildProcess; port: number }
type CallOptions = {
  origin?: string | null
  token?: string
  host?: string
  body?: unknown
  contentType?: string
}

let root = ''
let server: Running
let token = ''
let unitCounter = 0
const nextUnit = (): string => '90.' + String(++unitCounter)

function startServer(extra: string[] = []): Promise<Running> {
  return new Promise((done, fail) => {
    const script = resolve(process.cwd(), 'tools/menu-builder/server.mjs')
    const args = [script, '--port', '0', '--root', root, '--runner', 'fake-runner.mjs', ...extra]
    const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let out = ''
    // The wait is stopped as soon as the server has answered, so that no timer is left to keep the tests from ending.
    const timer = setTimeout(
      () => fail(new Error('The menu builder server did not start: ' + out)),
      START_WAIT_MS,
    )
    child.stdout?.setEncoding('utf8')
    child.stdout?.on('data', (chunk: string) => {
      out += chunk
      const found = /listening on http:\/\/127\.0\.0\.1:(\d+)/.exec(out)
      if (found) {
        clearTimeout(timer)
        done({ child, port: Number(found[1]) })
      }
    })
    child.on('error', (error) => {
      clearTimeout(timer)
      fail(error)
    })
    child.on('exit', (code) => {
      clearTimeout(timer)
      fail(new Error('The menu builder server stopped with code ' + code + ': ' + out))
    })
  })
}

function stopServer(running: Running | undefined): Promise<void> {
  return new Promise((done) => {
    if (running === undefined || running.child.exitCode !== null) return done()
    running.child.once('exit', () => done())
    running.child.kill()
  })
}

function call(
  running: Running,
  method: string,
  path: string,
  options: CallOptions = {},
): Promise<Answer> {
  return new Promise((done, fail) => {
    const headers: Record<string, string> = {}
    if (options.origin !== null) headers.Origin = options.origin ?? ORIGIN
    if (options.token !== undefined) headers.Authorization = 'Bearer ' + options.token
    if (options.host !== undefined) headers.Host = options.host
    const payload =
      options.body === undefined
        ? undefined
        : typeof options.body === 'string'
          ? options.body
          : JSON.stringify(options.body)
    if (payload !== undefined) {
      headers['Content-Type'] = options.contentType ?? 'application/json'
      headers['Content-Length'] = String(Buffer.byteLength(payload))
    }
    const req = request({ host: '127.0.0.1', port: running.port, path, method, headers }, (res) => {
      let text = ''
      res.setEncoding('utf8')
      res.on('data', (chunk: string) => {
        text += chunk
      })
      res.on('end', () => {
        let body: Reply = { error: text }
        try {
          body = JSON.parse(text) as Reply
        } catch {
          // the answer is not JSON (an answer with no body): it stays as the text
        }
        done({ status: res.statusCode ?? 0, headers: res.headers, body })
      })
    })
    req.on('error', fail)
    if (payload !== undefined) req.write(payload)
    req.end()
  })
}

const authed = (path: string, method = 'GET', body?: unknown): Promise<Answer> =>
  call(server, method, path, { token, body })
const apply = (body: unknown): Promise<Answer> => authed('/__builder/apply-plan', 'POST', body)

async function waitForJob(
  id: string,
  running: Running = server,
  key: string = token,
): Promise<JobView> {
  for (let at = 0; at < 300; at++) {
    const answer = await call(running, 'GET', '/__builder/job/' + id, { token: key })
    const job = answer.body.job
    if (job !== undefined && job.status !== 'running') return job
    await new Promise((done) => setTimeout(done, 50))
  }
  throw new Error('The job did not finish in 15 seconds.')
}

const setMode = (mode: string): void => writeFileSync(join(root, 'fake-runner-mode.txt'), mode)
const clearCalls = (): void => writeFileSync(join(root, 'runner-calls.log'), '')
const calls = (): string[] =>
  readFileSync(join(root, 'runner-calls.log'), 'utf8')
    .split('\n')
    .filter((line) => line !== '')
const git = (...args: string[]): string =>
  execFileSync('git', args, { cwd: root, encoding: 'utf8' })

// What the page sends: the steps of a plan that the menu builder made, as JSON (a regular expression becomes {}, as it does in the page).
function bodyOf(
  unit: string,
  before: BuilderState,
  after: BuilderState,
  title = 'APR screens',
  extra: Partial<Body> = {},
): Body {
  const built = buildPlan({ unit, title, before, after })
  return {
    fileName: built.fileName,
    name: 'Phase ' + unit + ': ' + title,
    steps: JSON.parse(JSON.stringify(built.steps)) as Step[],
    ...extra,
  }
}
const goodBody = (extra: Partial<Body> = {}): Body =>
  bodyOf(nextUnit(), [], aprState, 'APR screens', extra)
const stepsOf = (body: Body): Step[] => body.steps as Step[]
function stepWhere(body: Body, test: (step: Step) => boolean): Step {
  const found = stepsOf(body).find(test)
  if (found === undefined) throw new Error('The plan has no such step.')
  return found
}
const OPENING = '{' + '{'

beforeAll(async () => {
  root = mkdtempSync(join(tmpdir(), 'menu-builder-test-'))
  execFileSync('git', ['init', '-q'], { cwd: root })
  execFileSync('git', ['symbolic-ref', 'HEAD', 'refs/heads/feature'], { cwd: root })
  execFileSync(
    'git',
    [
      '-c',
      'user.name=test',
      '-c',
      'user.email=test@example.com',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '-q',
      '--allow-empty',
      '-m',
      'first commit',
    ],
    { cwd: root },
  )
  writeFileSync(join(root, 'fake-runner.mjs'), FAKE_RUNNER)
  setMode('ok')
  clearCalls()
  server = await startServer()
  token = (await call(server, 'GET', '/__builder/token')).body.token ?? ''
})

afterAll(async () => {
  await stopServer(server)
  rmSync(root, { recursive: true, force: true, maxRetries: 5 })
})

describe('the menu builder server: who may use it', () => {
  it('gives its token to a page that it was told about, and says to that page that it may read the answer', async () => {
    const answer = await call(server, 'GET', '/__builder/token')
    expect(answer.status).toBe(200)
    expect(answer.body.token).toMatch(/^[0-9a-f]{64}$/)
    expect(answer.headers['access-control-allow-origin']).toBe(ORIGIN)
    expect(answer.headers.vary).toBe('Origin')
  })

  it('gives the same token for as long as it runs', async () => {
    expect((await call(server, 'GET', '/__builder/token')).body.token).toBe(token)
  })

  it('refuses a request with no Origin, and one from a page that it was not told about', async () => {
    const none = await call(server, 'GET', '/__builder/token', { origin: null })
    expect(none.status).toBe(403)
    expect(none.headers['access-control-allow-origin']).toBeUndefined()
    const other = await call(server, 'GET', '/__builder/token', { origin: 'http://localhost:9999' })
    expect(other.status).toBe(403)
    expect(other.headers['access-control-allow-origin']).toBeUndefined()
    expect(other.body.error).toContain('http://localhost:8081')
  })

  it('refuses a request for another address (a page that was tricked into asking by another name)', async () => {
    const answer = await call(server, 'GET', '/__builder/token', { host: 'builder.example.com' })
    expect(answer.status).toBe(403)
    expect(answer.body.error).toContain('Host')
  })

  it('takes localhost as well as 127.0.0.1 for the address', async () => {
    const answer = await call(server, 'GET', '/__builder/token', {
      host: 'localhost:' + server.port,
    })
    expect(answer.status).toBe(200)
  })

  it('answers the preflight of an allowed page, and refuses the one of another page', async () => {
    const allowed = await call(server, 'OPTIONS', '/__builder/apply-plan')
    expect(allowed.status).toBe(204)
    expect(allowed.headers['access-control-allow-headers']).toBe('Content-Type, Authorization')
    expect(allowed.headers['access-control-allow-methods']).toBe('GET, POST, OPTIONS')
    const other = await call(server, 'OPTIONS', '/__builder/apply-plan', {
      origin: 'http://evil.example',
    })
    expect(other.status).toBe(403)
  })

  const NEEDS_TOKEN: [string, string, string][] = [
    ['the state', 'GET', '/__builder/state'],
    ['a job', 'GET', '/__builder/job/0123456789abcdef'],
    ['a plan', 'POST', '/__builder/apply-plan'],
  ]
  for (const [name, method, path] of NEEDS_TOKEN) {
    it('needs the token for ' + name, async () => {
      const body = method === 'POST' ? {} : undefined
      expect((await call(server, method, path, { body })).status).toBe(401)
      expect((await call(server, method, path, { token: 'x'.repeat(64), body })).status).toBe(401)
    })
  }

  it('knows only its own endpoints, and only the methods that they take', async () => {
    expect((await call(server, 'GET', '/other', { origin: null })).status).toBe(404)
    expect((await authed('/__builder/nothing')).status).toBe(404)
    expect((await authed('/__builder/job/0123456789abcdef')).status).toBe(404)
    expect((await call(server, 'POST', '/__builder/token', { body: {} })).status).toBe(405)
    expect((await authed('/__builder/state', 'POST', {})).status).toBe(405)
    expect((await authed('/__builder/apply-plan')).status).toBe(405)
    expect((await authed('/__builder/job/0123456789abcdef', 'POST', {})).status).toBe(405)
  })

  it('does not take a body that is not JSON, one that says it is something else, or one that is too large', async () => {
    const text = await call(server, 'POST', '/__builder/apply-plan', { token, body: 'not json' })
    expect(text.status).toBe(400)
    const type = await call(server, 'POST', '/__builder/apply-plan', {
      token,
      body: '{}',
      contentType: 'text/plain',
    })
    expect(type.status).toBe(415)
    const large = await call(server, 'POST', '/__builder/apply-plan', {
      token,
      body: JSON.stringify({ text: 'x'.repeat(3 * 1024 * 1024) }),
    })
    expect(large.status).toBe(413)
  })
})

describe('the menu builder server: what it takes as a plan', () => {
  const SHAPES: [string, () => Body][] = [
    ['a category that is new', () => bodyOf(nextUnit(), [], aprState)],
    ['a screen whose title is changed', () => bodyOf(nextUnit(), aprState, titleChanged())],
    ['a screen that is deleted', () => bodyOf(nextUnit(), aprState, withoutTwo())],
    ['a category that is deleted', () => bodyOf(nextUnit(), withoutTwo(), [])],
    ['a group that is renamed (the menu only)', () => bodyOf(nextUnit(), aprState, groupRenamed())],
  ]
  for (const [name, make] of SHAPES) {
    it('takes the plan of the menu builder for ' + name + ', as the page sends it', async () => {
      const answer = await apply({ ...make(), dryRun: true })
      expect(answer.status).toBe(202)
      const job = await waitForJob(answer.body.jobId ?? '')
      expect(job.status).toBe('done')
      expect(job.error).toBeNull()
    })
  }
})

function titleChanged(): BuilderState {
  const first = aprState[0]
  const second = first?.children[1]
  if (first === undefined || second === undefined)
    throw new Error('the fixture has a category with two items')
  return [
    {
      ...first,
      children: [
        {
          kind: 'screen',
          spec: { ...aprLoadingExample, title: { en: 'Loading Example 2', id: 'Muat Contoh 2' } },
        },
        second,
      ],
    },
  ]
}
function withoutTwo(): BuilderState {
  const first = aprState[0]
  if (first === undefined) throw new Error('the fixture has a category')
  return [{ ...first, children: [{ kind: 'screen', spec: aprLoadingExample }] }]
}
function groupRenamed(): BuilderState {
  const first = aprState[0]
  if (first === undefined) throw new Error('the fixture has a category')
  return [
    {
      ...first,
      children: [
        { kind: 'screen', spec: aprLoadingExample },
        {
          kind: 'group',
          id: 'more',
          title: { en: 'Other', id: 'Lain' },
          children: [{ kind: 'screen', spec: aprLoadingTwo }],
        },
      ],
    },
  ]
}

describe('the menu builder server: what it refuses as a plan', () => {
  const GREEN = (step: Step): boolean => String(step.title).startsWith('GREEN')
  const BRANCH = (step: Step): boolean => step.cmd === 'git branch --show-current'
  const GENERATED = 'src/modules/generated/generatedMenus.ts'
  const refusals: [string, (body: Body) => void, string][] = [
    [
      'a command that is joined to another',
      (b) => (stepWhere(b, GREEN).cmd = 'npx jest src/modules --runInBand && echo x'),
      'the command is not on the list',
    ],
    [
      'a test run on a folder that is not on the list',
      (b) => (stepWhere(b, GREEN).cmd = 'npx jest src/auth --runInBand'),
      'the command is not on the list',
    ],
    [
      'a test run on a path with ..',
      (b) => (stepWhere(b, GREEN).cmd = 'npx jest src/modules/../auth --runInBand'),
      'the command is not on the list',
    ],
    [
      'a test run on a test of Pulp',
      (b) =>
        (stepWhere(b, GREEN).cmd = 'npx jest src/modules/pulp/pulpScreens.test.ts --runInBand'),
      'the command is not on the list',
    ],
    [
      'a command that starts a program',
      (b) => (stepWhere(b, GREEN).cmd = 'node evil.mjs'),
      'the command is not on the list',
    ],
    [
      'failOn on a test run',
      (b) => (stepWhere(b, GREEN).failOn = {}),
      'failOn is for the branch check only',
    ],
    [
      'expectFail on the check of the progress file',
      (b) =>
        Object.assign(
          stepWhere(b, (s) => String(s.cmd).startsWith('npx prettier')),
          { expectFail: true },
        ),
      'expectFail is for the tests only',
    ],
    [
      'a tail of 51 lines',
      (b) => (stepWhere(b, GREEN).tail = 51),
      'tail must be a whole number from 1 to 50',
    ],
    [
      'a file of Pulp to write',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).file =
          'src/modules/pulp/loadingIwi.screen.ts'),
      'not one that the builder may write',
    ],
    [
      'a file of the generated folder that is not the menu',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).file =
          'src/modules/generated/other.screen.ts'),
      'not one that the builder may write',
    ],
    [
      'package.json to write',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).file = 'package.json'),
      'not one that the builder may write',
    ],
    [
      'a path that leaves the project',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).file = '../outside.ts'),
      'not one that the builder may write',
    ],
    [
      'a file of the runner to write',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).file =
          '.phase-runner/run.mjs'),
      'not one that the builder may write',
    ],
    [
      'a text of a file with a mark that the runner fills in',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).content =
          'a ' + OPENING + 'today}} b'),
      'would fill in',
    ],
    [
      'two opening braces in a text of a file',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).content =
          'a ' + OPENING + ' b'),
      'two opening braces',
    ],
    [
      'a text of a file that is too long',
      (b) =>
        (stepWhere(b, (s) => s.type === 'create' && s.file === GENERATED).content = 'x'.repeat(
          200001,
        )),
      'is longer than 200000',
    ],
    [
      'a mark of a hash that does not exist in the progress entry',
      (b) => (stepWhere(b, (s) => s.type === 'progress').entry = 'x ' + OPENING + 'hash.evil}}'),
      'would fill in',
    ],
    [
      'a progress step for another file',
      (b) => (stepWhere(b, (s) => s.type === 'progress').file = 'package.json'),
      'docs/PROGRESS.md only',
    ],
    [
      "a look at a file that is not the builder's",
      (b) =>
        (stepWhere(b, (s) => s.type === 'expect' && s.file === 'docs/PROGRESS.md').file =
          'src/auth/authController.ts'),
      'may look at',
    ],
    [
      'a commit message that does not start with feat, fix, refactor or test',
      (b) => (stepWhere(b, (s) => s.id === 'feat').message = 'docs(1): something'),
      'must start with feat',
    ],
    [
      'a commit of package.json',
      (b) => (stepWhere(b, (s) => s.id === 'feat').files = ['package.json']),
      'not one that the builder may write',
    ],
    [
      'a commit with no file',
      (b) => (stepWhere(b, (s) => s.id === 'feat').files = []),
      'files is empty',
    ],
    [
      'a commit before the checks',
      (b) => {
        const steps = stepsOf(b)
        const at = steps.findIndex((s) => s.type === 'verify')
        const [verify] = steps.splice(at, 1)
        steps.push(verify as Step)
      },
      'a commit comes before the checks',
    ],
    [
      'checks that are not the four of the project',
      (b) => (stepWhere(b, (s) => s.type === 'verify').commands = ['npm run typecheck']),
      'the checks must be exactly',
    ],
    [
      'a step that edits a file',
      (b) => stepsOf(b).push({ type: 'replace', file: 'x', find: 'a', with: 'b' }),
      'is not one that the builder uses',
    ],
    [
      'a step with a key that it does not take',
      (b) => (stepWhere(b, (s) => s.type === 'note').cwd = '/'),
      'does not take',
    ],
    [
      'a title with a line break',
      (b) => (stepWhere(b, (s) => s.type === 'note').title = 'a\nb'),
      'line break',
    ],
    [
      'a plan with no check against main',
      (b) => (b.steps = stepsOf(b).filter((s) => !BRANCH(s))),
      'no check that stops it on main',
    ],
    ['a plan with no step', (b) => (b.steps = []), 'at least one step'],
    ['steps that are not a list', (b) => (b.steps = 'x'), 'at least one step'],
    [
      'more than 300 steps',
      (b) => (b.steps = Array.from({ length: 301 }, () => ({ type: 'format' }))),
      'at most 300',
    ],
    [
      'a file name that is not a plan of the builder',
      (b) => (b.fileName = 'phase1.plan.mjs'),
      'fileName must look like',
    ],
    [
      'a file name that leaves the folder',
      (b) => (b.fileName = '../phase1-menu-x.plan.mjs'),
      'fileName must look like',
    ],
    ['a file name that is not text', (b) => (b.fileName = 42), 'fileName must look like'],
    [
      'a dry run that is not true or false',
      (b) => (b.dryRun = 'yes'),
      'dryRun must be true or false',
    ],
  ]
  for (const [name, change, says] of refusals) {
    it('refuses ' + name + ', and writes nothing', async () => {
      const body = goodBody()
      change(body)
      clearCalls()
      const answer = await apply(body)
      expect(answer.status).toBe(400)
      expect(answer.body.ok).toBe(false)
      expect(answer.body.error).toContain(says)
      expect(calls()).toEqual([])
    })
  }

  it('says which step is wrong', async () => {
    const body = goodBody()
    stepWhere(body, GREEN).cmd = 'node evil.mjs'
    const at = stepsOf(body).findIndex(GREEN)
    expect((await apply(body)).body.error).toContain('steps[' + at + '] (run)')
  })

  it('refuses a body that is not an object', async () => {
    expect((await apply([])).status).toBe(400)
    expect((await apply('x')).status).toBe(400)
  })
})

describe('the menu builder server: running a plan', () => {
  it('writes the plan file as a plan that the runner can import, with the regular expression of the branch check', async () => {
    setMode('ok')
    clearCalls()
    const body = goodBody({ dryRun: true })
    const answer = await apply(body)
    expect(answer.status).toBe(202)
    expect(answer.body.fileName).toBe(body.fileName)
    await waitForJob(answer.body.jobId ?? '')
    const file = join(root, '.phase-runner', 'plans', String(body.fileName))
    expect(existsSync(file)).toBe(true)
    const text = readFileSync(file, 'utf8')
    expect(text).toContain('export default')
    expect(text).toContain('/^main\\s*$/m')
    expect(text).not.toContain('__MAIN_BRANCH_REGEX__')
    const imported = execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        "const m = await import(process.argv[1]); const s = m.default.steps; console.log(JSON.stringify({ count: s.length, name: m.default.name, regex: s[1].failOn instanceof RegExp, hit: s[1].failOn.test('main'), miss: s[1].failOn.test('feature') }))",
        pathToFileURL(file).href,
      ],
      { encoding: 'utf8' },
    )
    expect(JSON.parse(imported)).toEqual({
      count: stepsOf(body).length,
      name: body.name,
      regex: true,
      hit: true,
      miss: false,
    })
  })

  it('runs a dry run only, when that is asked', async () => {
    setMode('ok')
    clearCalls()
    const body = goodBody({ dryRun: true })
    const answer = await apply(body)
    const job = await waitForJob(answer.body.jobId ?? '')
    expect(job.status).toBe('done')
    expect(job.dryRun).toBe(true)
    expect(calls()).toEqual([join('.phase-runner', 'plans', String(body.fileName)) + ' --dry-run'])
  })

  it('runs the dry run first and then the plan for real, and says the commits and the files', async () => {
    setMode('ok')
    clearCalls()
    const body = goodBody()
    const answer = await apply(body)
    expect(answer.status).toBe(202)
    const job = await waitForJob(answer.body.jobId ?? '')
    const plan = join('.phase-runner', 'plans', String(body.fileName))
    expect(calls()).toEqual([plan + ' --dry-run', plan])
    expect(job.status).toBe('done')
    expect(job.phase).toBe('apply')
    expect(job.exitCode).toBe(0)
    expect(job.commits.join('\n')).toContain('first commit')
    expect(job.files).toContain('src/modules/apr/loadingExample.screen.ts')
    expect(job.files).toContain('src/modules/generated/generatedMenus.ts')
    expect(job.files).toContain('docs/PROGRESS.md')
  })

  it('gives the lines of the runner, with the colours taken out', async () => {
    const answer = await apply(goodBody({ dryRun: true }))
    const job = await waitForJob(answer.body.jobId ?? '')
    const text = job.lines.join('\n')
    expect(text).toContain('fake runner (dry run)')
    expect(text).toContain('plan: .phase-runner')
    expect(text).not.toContain(String.fromCharCode(27))
  })

  it('does not run the plan for real when the dry run stops, and says that nothing was written', async () => {
    setMode('fail')
    clearCalls()
    const body = goodBody()
    const job = await waitForJob((await apply(body)).body.jobId ?? '')
    expect(calls()).toHaveLength(1)
    expect(job.status).toBe('failed')
    expect(job.phase).toBe('check')
    expect(job.error).toContain('Nothing was written')
    expect(job.lines.join('\n')).toContain('the fake step failed')
  })

  it('says that the runner puts the files back, when the plan stops for real', async () => {
    setMode('fail-real')
    clearCalls()
    const body = goodBody()
    const job = await waitForJob((await apply(body)).body.jobId ?? '')
    expect(calls()).toHaveLength(2)
    expect(job.status).toBe('failed')
    expect(job.phase).toBe('apply')
    expect(job.error).toContain('puts back the files')
    expect(job.commits).toEqual([])
  })

  it('runs one plan at a time', async () => {
    setMode('slow')
    const first = await apply(goodBody())
    expect(first.status).toBe(202)
    const second = await apply(goodBody())
    expect(second.status).toBe(409)
    expect(second.body.error).toContain('still running')
    expect((await authed('/__builder/state')).body.busy).toBe(true)
    await waitForJob(first.body.jobId ?? '')
    expect((await authed('/__builder/state')).body.busy).toBe(false)
    setMode('ok')
    const third = await apply(goodBody({ dryRun: true }))
    expect(third.status).toBe(202)
    await waitForJob(third.body.jobId ?? '')
  })

  it('refuses a plan on main, and takes it again on another branch', async () => {
    setMode('ok')
    git('symbolic-ref', 'HEAD', 'refs/heads/main')
    try {
      const refused = await apply(goodBody())
      expect(refused.status).toBe(409)
      expect(refused.body.error).toContain('main')
    } finally {
      git('symbolic-ref', 'HEAD', 'refs/heads/feature')
    }
    const taken = await apply(goodBody({ dryRun: true }))
    expect(taken.status).toBe(202)
    await waitForJob(taken.body.jobId ?? '')
  })

  it('does not write over a plan file with the same name and other content, and takes the same plan again', async () => {
    setMode('ok')
    const body = goodBody({ dryRun: true })
    const dir = join(root, '.phase-runner', 'plans')
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, String(body.fileName)), 'old')
    const refused = await apply(body)
    expect(refused.status).toBe(409)
    expect(refused.body.error).toContain('already there')
    expect(readFileSync(join(dir, String(body.fileName)), 'utf8')).toBe('old')
    rmSync(join(dir, String(body.fileName)))
    const first = await apply(body)
    await waitForJob(first.body.jobId ?? '')
    const again = await apply(body)
    expect(again.status).toBe(202)
    await waitForJob(again.body.jobId ?? '')
  })

  it('does not know a job that was never made', async () => {
    expect((await authed('/__builder/job/ffffffffffffffff')).status).toBe(404)
  })
})

describe('the menu builder server: the state of the project', () => {
  it('says the branch and the files that are changed, and leaves out the files of the phase-runner', async () => {
    writeFileSync(join(root, 'notes.txt'), 'a file that is not committed')
    try {
      const answer = await authed('/__builder/state')
      expect(answer.status).toBe(200)
      expect(answer.body.branch).toBe('feature')
      expect(answer.body.dirty).toEqual(
        ['fake-runner.mjs', 'fake-runner-mode.txt', 'notes.txt', 'runner-calls.log'].sort(),
      )
      expect(answer.body.busy).toBe(false)
    } finally {
      rmSync(join(root, 'notes.txt'))
    }
  })
})

describe('the menu builder server: when a plan takes too long', () => {
  it('stops the runner after the time that it was given, and says so', async () => {
    setMode('hang')
    const quick = await startServer(['--timeout-seconds', '1'])
    try {
      const key = (await call(quick, 'GET', '/__builder/token')).body.token ?? ''
      const answer = await call(quick, 'POST', '/__builder/apply-plan', {
        token: key,
        body: goodBody({ dryRun: true }),
      })
      expect(answer.status).toBe(202)
      const job = await waitForJob(answer.body.jobId ?? '', quick, key)
      expect(job.status).toBe('failed')
      expect(job.lines.join('\n')).toContain('took more than 1 seconds')
    } finally {
      setMode('ok')
      await stopServer(quick)
    }
  })

  it('takes a page that it is told about on the command line', async () => {
    const other = await startServer(['--origin', 'http://localhost:19006'])
    try {
      expect(
        (await call(other, 'GET', '/__builder/token', { origin: 'http://localhost:19006' })).status,
      ).toBe(200)
      expect((await call(other, 'GET', '/__builder/token', { origin: ORIGIN })).status).toBe(200)
      expect(
        (await call(other, 'GET', '/__builder/token', { origin: 'http://localhost:19007' })).status,
      ).toBe(403)
    } finally {
      await stopServer(other)
    }
  })
})

describe('the menu builder server: the command line', () => {
  const script = resolve(process.cwd(), 'tools/menu-builder/server.mjs')
  const BAD_ARGUMENTS: [string[], string][] = [
    [['--port', 'abc'], '--port must be'],
    [['--port', '70000'], '--port must be'],
    [['--timeout-seconds', '0'], '--timeout-seconds must be'],
  ]
  for (const [args, says] of BAD_ARGUMENTS) {
    it('stops with a message for ' + args.join(' '), () => {
      const run = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })
      expect(run.status).toBe(1)
      expect(run.stdout).toContain(says)
    })
  }

  it('says that it listens on 127.0.0.1 only, and where it writes', async () => {
    const lines = spawnSync(process.execPath, [script, '--port', 'abc'], {
      encoding: 'utf8',
    }).stdout
    expect(lines).not.toContain('0.0.0.0')
    const started = await startServer()
    try {
      expect(started.port).toBeGreaterThan(0)
    } finally {
      await stopServer(started)
    }
  })
})
