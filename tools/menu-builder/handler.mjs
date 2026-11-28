import { execFile, spawn } from 'node:child_process'
import { Buffer } from 'node:buffer'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { clearTimeout, setTimeout } from 'node:timers'
import { URL } from 'node:url'
import { promisify } from 'node:util'
import { checkApplyBody, planSource } from './validatePlan.mjs'

// The endpoints of the menu builder page (/__builder/...), in the same shape as the page builder of the table project: the page asks for a token, and every other
// request carries it. The server answers only the pages that it was told about (Origin) and only under its own address (Host), so another page, or another
// program that is on the same computer, cannot use it. Then the page sends a plan, the server checks it (validatePlan.mjs), writes it in .phase-runner/plans, and runs
// the phase-runner on it: first as a dry run, which writes nothing, and then for real. A run can take minutes, so the answer is a job that the page asks about.

const PREFIX = '/__builder/'
const MAX_BODY_BYTES = 2 * 1024 * 1024
const KEEP_LINES = 300
const SHOW_LINES = 200
const KEEP_JOBS = 20
const MAX_DIRTY = 30
const ANSI = new RegExp(String.fromCharCode(27) + '\\[[0-9;]*[A-Za-z]', 'g')
const execFileAsync = promisify(execFile)

const clean = (line) => line.replace(ANSI, '').replace(/\r/g, '')

// options: { root, runner, origins, port (a function), timeoutMs }. The token is made here and is new each time the server starts.
export function createBuilderHandler(options) {
  const token = randomBytes(32).toString('hex')
  const jobs = new Map()

  const hostAllowed = (host) => {
    if (typeof host !== 'string') return false
    const port = options.port()
    return host.toLowerCase() === '127.0.0.1:' + port || host.toLowerCase() === 'localhost:' + port
  }

  function send(res, status, body, extra = {}) {
    const text = JSON.stringify(body)
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(text),
      'Cache-Control': 'no-store',
      ...extra,
    })
    res.end(text)
  }
  const refuse = (res, status, error, extra) => send(res, status, { ok: false, error }, extra)

  function readJson(req) {
    return new Promise((resolve) => {
      const type = String(req.headers['content-type'] ?? '')
      if (!type.toLowerCase().startsWith('application/json')) {
        resolve({ status: 415, error: 'The body must be application/json.' })
        req.resume()
        return
      }
      const chunks = []
      let size = 0
      let over = false
      req.on('data', (chunk) => {
        if (over) return
        size += chunk.length
        if (size > MAX_BODY_BYTES) {
          over = true
          resolve({ status: 413, error: 'The body is larger than ' + MAX_BODY_BYTES + ' bytes.' })
          return
        }
        chunks.push(chunk)
      })
      req.on('end', () => {
        if (over) return
        try {
          resolve({ value: JSON.parse(Buffer.concat(chunks).toString('utf8')) })
        } catch {
          resolve({ status: 400, error: 'The body is not valid JSON.' })
        }
      })
      req.on('error', () => {
        if (!over) resolve({ status: 400, error: 'The body could not be read.' })
      })
    })
  }

  const tokenOk = (header) => {
    if (typeof header !== 'string' || !header.startsWith('Bearer ')) return false
    const given = Buffer.from(header.slice(7))
    const want = Buffer.from(token)
    return given.length === want.length && timingSafeEqual(given, want)
  }

  async function git(args) {
    const { stdout } = await execFileAsync('git', args, {
      cwd: options.root,
      maxBuffer: 4 * 1024 * 1024,
    })
    return stdout
  }

  // The branch, and the files that are changed and not committed. The files of .phase-runner (the plans, the logs, the reports) are left out.
  async function gitState() {
    const branch = (await git(['branch', '--show-current'])).trim()
    const status = await git(['status', '--porcelain', '--untracked-files=all'])
    const dirty = status
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => line.slice(3).trim())
      .filter((file) => !file.startsWith('.phase-runner/') && !file.startsWith('".phase-runner/'))
    return {
      branch,
      dirty: dirty.slice(0, MAX_DIRTY),
      moreDirty: Math.max(0, dirty.length - MAX_DIRTY),
    }
  }

  const busy = () => [...jobs.values()].some((job) => job.status === 'running')

  function runProcess(args, onLine) {
    return new Promise((resolve, reject) => {
      const child = spawn(process.execPath, args, {
        cwd: options.root,
        env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' },
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      const rest = { out: '', err: '' }
      const feed = (key) => (chunk) => {
        rest[key] += chunk.toString('utf8')
        const parts = rest[key].split('\n')
        rest[key] = parts.pop() ?? ''
        for (const part of parts) onLine(clean(part))
      }
      child.stdout.on('data', feed('out'))
      child.stderr.on('data', feed('err'))
      const timer = setTimeout(() => {
        onLine(
          'The runner took more than ' +
            Math.round(options.timeoutMs / 1000) +
            ' seconds and was stopped.',
        )
        child.kill()
      }, options.timeoutMs)
      child.on('error', (error) => {
        clearTimeout(timer)
        reject(error)
      })
      child.on('close', (code) => {
        clearTimeout(timer)
        for (const key of ['out', 'err']) if (rest[key] !== '') onLine(clean(rest[key]))
        resolve(code ?? 1)
      })
    })
  }

  function finish(job, status, exitCode, error) {
    job.status = status
    job.exitCode = exitCode
    job.error = error ?? null
    job.finishedAt = Date.now()
  }

  async function execute(job, planFile) {
    const add = (line) => {
      job.lines.push(line)
      if (job.lines.length > KEEP_LINES) job.lines.splice(0, job.lines.length - KEEP_LINES)
    }
    try {
      job.phase = 'check'
      add('--- check: the plan runs as a dry run, which writes nothing ---')
      const checked = await runProcess([options.runner, planFile, '--dry-run'], add)
      if (checked !== 0) {
        finish(job, 'failed', checked, 'The check (a dry run) stopped. Nothing was written.')
        return
      }
      if (job.dryRun) {
        finish(job, 'done', checked)
        return
      }
      job.phase = 'apply'
      add('--- apply: the plan runs for real ---')
      const applied = await runProcess([options.runner, planFile], add)
      if (applied !== 0) {
        finish(
          job,
          'failed',
          applied,
          'The plan stopped. The runner puts back the files that it changed. Commits that it made before it stopped are kept.',
        )
        return
      }
      job.commits = (await git(['log', '--oneline', '-4']))
        .split('\n')
        .filter((line) => line.trim() !== '')
      finish(job, 'done', applied)
    } catch (error) {
      finish(job, 'failed', null, error instanceof Error ? error.message : String(error))
    }
  }

  const viewOf = (job) => ({
    id: job.id,
    status: job.status,
    phase: job.phase,
    dryRun: job.dryRun,
    fileName: job.fileName,
    exitCode: job.exitCode,
    error: job.error,
    files: job.files,
    commits: job.commits,
    lines: job.lines.slice(-SHOW_LINES),
  })

  async function applyPlan(req, res, cors) {
    const body = await readJson(req)
    if (body.error !== undefined) return refuse(res, body.status, body.error, cors)
    const checked = checkApplyBody(body.value)
    if (!checked.ok) return refuse(res, 400, checked.error, cors)
    const plan = checked.plan
    if (busy()) return refuse(res, 409, 'Another plan is still running.', cors)

    let state
    try {
      state = await gitState()
    } catch (error) {
      return refuse(
        res,
        500,
        'git did not answer: ' + (error instanceof Error ? error.message : String(error)),
        cors,
      )
    }
    if (state.branch === 'main')
      return refuse(
        res,
        409,
        'The project is on main. Switch to the branch that you work on first.',
        cors,
      )

    const source = planSource(plan.name, plan.steps)
    const dir = path.join(options.root, '.phase-runner', 'plans')
    const file = path.join(dir, plan.fileName)
    if (existsSync(file) && readFileSync(file, 'utf8') !== source) {
      return refuse(
        res,
        409,
        'The plan file ' +
          plan.fileName +
          ' is already there with other content. Use another unit number.',
        cors,
      )
    }
    if (busy()) return refuse(res, 409, 'Another plan is still running.', cors)
    mkdirSync(dir, { recursive: true })
    writeFileSync(file, source)

    const job = {
      id: randomBytes(8).toString('hex'),
      status: 'running',
      phase: 'check',
      dryRun: plan.dryRun,
      fileName: plan.fileName,
      exitCode: null,
      error: null,
      files: plan.files,
      commits: [],
      lines: [],
      startedAt: Date.now(),
      finishedAt: null,
    }
    jobs.set(job.id, job)
    for (const id of [...jobs.keys()].slice(0, Math.max(0, jobs.size - KEEP_JOBS))) jobs.delete(id)
    void execute(job, path.join('.phase-runner', 'plans', plan.fileName))
    return send(
      res,
      202,
      { ok: true, jobId: job.id, fileName: plan.fileName, dryRun: plan.dryRun },
      cors,
    )
  }

  async function route(req, res, url, cors) {
    const name = url.pathname.slice(PREFIX.length)
    if (name === 'token') {
      if (req.method !== 'GET') return refuse(res, 405, 'Use GET.', cors)
      return send(res, 200, { ok: true, token }, cors)
    }
    if (!tokenOk(req.headers.authorization))
      return refuse(
        res,
        401,
        'The token is missing or is not the one of this server. Ask for a new one.',
        cors,
      )
    if (name === 'state') {
      if (req.method !== 'GET') return refuse(res, 405, 'Use GET.', cors)
      try {
        return send(res, 200, { ok: true, ...(await gitState()), busy: busy() }, cors)
      } catch (error) {
        return refuse(
          res,
          500,
          'git did not answer: ' + (error instanceof Error ? error.message : String(error)),
          cors,
        )
      }
    }
    if (name === 'apply-plan') {
      if (req.method !== 'POST') return refuse(res, 405, 'Use POST.', cors)
      return applyPlan(req, res, cors)
    }
    if (name.startsWith('job/')) {
      if (req.method !== 'GET') return refuse(res, 405, 'Use GET.', cors)
      const job = jobs.get(name.slice(4))
      return job === undefined
        ? refuse(res, 404, 'There is no such job.', cors)
        : send(res, 200, { ok: true, job: viewOf(job) }, cors)
    }
    return refuse(res, 404, 'There is no such endpoint.', cors)
  }

  return function handle(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    if (!url.pathname.startsWith(PREFIX)) return refuse(res, 404, 'There is no such endpoint.')
    if (!hostAllowed(req.headers.host))
      return refuse(res, 403, 'The Host header is not the address of this server.')
    const origin = req.headers.origin
    if (typeof origin !== 'string' || !options.origins.includes(origin)) {
      return refuse(
        res,
        403,
        'This page is not allowed to use the menu builder server. Allowed: ' +
          options.origins.join(', ') +
          '.',
      )
    }
    const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        ...cors,
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Max-Age': '600',
      })
      res.end()
      return
    }
    route(req, res, url, cors).catch((error) => {
      refuse(res, 500, error instanceof Error ? error.message : String(error), cors)
    })
  }
}
