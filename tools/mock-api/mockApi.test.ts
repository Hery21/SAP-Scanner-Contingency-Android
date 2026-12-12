/// <reference types="node" />
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { request, type IncomingHttpHeaders } from 'node:http'
import { resolve } from 'node:path'
import logInExamples from '../../api/components/examples/auth.log-in.json'
import { parseLogInResponse } from '../../src/auth/parseLogInResponse'

type ContractExample = { summary: string; value: unknown }
type Reply = { status: number; headers: IncomingHttpHeaders; text: string }
type ScenarioView = {
  userName: string
  outcome: string
  source?: string
  example?: string
  status?: number
  code?: string
}

const SERVER = resolve(process.cwd(), 'tools/mock-api/server.mjs')
const MOCK_README = resolve(process.cwd(), 'tools/mock-api/README.md')
const OPENAPI = resolve(process.cwd(), 'api/openapi.yaml')
const LOG_IN = '/api/mobile/auth/login'
const LOG_OUT = '/api/mobile/auth/logout'
const SLOW_MS = 300
const HOUR_MS = 60 * 60 * 1000

const examples: Record<string, ContractExample> = logInExamples

let child: ChildProcess | undefined
let port = 0
let scenarios: ScenarioView[] = []

function startServer(): Promise<ChildProcess> {
  return new Promise((done, fail) => {
    const started = spawn(process.execPath, [SERVER, '--port', '0', '--slow-ms', String(SLOW_MS)], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let output = ''
    const timer = setTimeout(() => {
      started.kill()
      fail(new Error('The mock server did not start in time. Output: ' + output))
    }, 10000)
    started.stdout?.on('data', (chunk: Buffer) => {
      output += chunk.toString()
      const listening = /listening on http:\/\/[^:\s]+:(\d+)/.exec(output)
      if (listening) {
        clearTimeout(timer)
        port = Number(listening[1])
        done(started)
      }
    })
    started.stderr?.on('data', (chunk: Buffer) => {
      output += chunk.toString()
    })
    started.once('exit', (code) => {
      clearTimeout(timer)
      fail(new Error('The mock server exited with code ' + code + '. Output: ' + output))
    })
  })
}

function send(
  method: string,
  path: string,
  body?: string,
  headers: Record<string, string> = {},
): Promise<Reply> {
  return new Promise((done, fail) => {
    const call = request({ host: '127.0.0.1', port, method, path, headers }, (response) => {
      let received = ''
      response.setEncoding('utf8')
      response.on('data', (chunk: string) => {
        received += chunk
      })
      response.on('end', () => {
        done({ status: response.statusCode ?? 0, headers: response.headers, text: received })
      })
    })
    call.on('error', fail)
    call.end(body)
  })
}

function logIn(userName: string, password = 'a-password'): Promise<Reply> {
  return send('POST', LOG_IN, JSON.stringify({ userName, password }), {
    'Content-Type': 'application/json',
  })
}

// What the real client will do: use the JSON when there is JSON, and the raw text when there is not.
function bodyOf(reply: Reply): unknown {
  try {
    return JSON.parse(reply.text)
  } catch {
    return reply.text
  }
}

function parsed(reply: Reply) {
  return parseLogInResponse(reply.status, bodyOf(reply))
}

function headerText(reply: Reply, name: string): string {
  return String(reply.headers[name] ?? '')
}

function exampleCode(name: string): string {
  const value = examples[name]?.value as { code?: string } | undefined
  return value?.code ?? ''
}

function contractProblemExamples(): string[] {
  return Object.entries(examples)
    .filter(([, example]) => typeof (example.value as { code?: unknown }).code === 'string')
    .map(([name]) => name)
}

beforeAll(async () => {
  child = await startServer()
  const list = await send('GET', '/__mock/scenarios')
  scenarios = (JSON.parse(list.text) as { scenarios: ScenarioView[] }).scenarios
}, 20000)

afterAll(() => {
  child?.stdout?.destroy()
  child?.stderr?.destroy()
  child?.kill()
})

describe('mock API: the scenarios', () => {
  it('lists scenarios', () => {
    expect(scenarios.length).toBeGreaterThan(0)
  })

  it('has no duplicate user names', () => {
    const names = scenarios.map((scenario) => scenario.userName)
    expect(new Set(names).size).toBe(names.length)
  })

  it('reaches every error example of the log-in contract from some scenario', () => {
    const reached = scenarios
      .filter((scenario) => scenario.source === 'log-in')
      .map((scenario) => scenario.example)
    for (const name of contractProblemExamples()) {
      expect(reached).toContain(name)
    }
  })

  it('is described in the server README, one user name each', () => {
    const readme = readFileSync(MOCK_README, 'utf8')
    const tick = String.fromCharCode(96)
    for (const scenario of scenarios) {
      expect(readme).toContain(tick + scenario.userName + tick)
    }
  })

  it('serves the paths that the contract defines', () => {
    const contract = readFileSync(OPENAPI, 'utf8')
    expect(contract).toContain(LOG_IN + ':')
    expect(contract).toContain(LOG_OUT + ':')
  })
})

describe('mock API: log-in', () => {
  it('answers a logged-in operator as the contract says', async () => {
    const reply = await logIn('operator')
    expect(reply.status).toBe(200)
    expect(headerText(reply, 'content-type')).toContain('application/json')
    const result = parsed(reply)
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.userName).toBe('operator')
    expect(result.session.user.roles).toEqual(['Operator'])
  })

  it('expires the session in about 24 hours', async () => {
    const result = parsed(await logIn('operator'))
    if (!result.ok) throw new Error('expected a session')
    const left = Date.parse(result.session.expiresAt) - Date.now()
    expect(left).toBeGreaterThan(23 * HOUR_MS)
    expect(left).toBeLessThan(25 * HOUR_MS)
  })

  it('issues a new token on every log-in', async () => {
    const first = parsed(await logIn('operator'))
    const second = parsed(await logIn('operator'))
    if (!first.ok || !second.ok) throw new Error('expected two sessions')
    expect(first.session.accessToken).not.toBe(second.session.accessToken)
  })

  it('signs in a user with several roles', async () => {
    const result = parsed(await logIn('admin'))
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.roles.length).toBeGreaterThan(1)
  })

  it('signs in a user with no roles', async () => {
    const result = parsed(await logIn('noroles'))
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.roles).toEqual([])
  })

  it('does not care about the case of the user name', async () => {
    const result = parsed(await logIn('OPERATOR'))
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.userName).toBe('operator')
  })

  it('answers an unknown user like a wrong password', async () => {
    const reply = await logIn('nobody-by-this-name')
    expect(reply.status).toBe(401)
    expect(parsed(reply)).toEqual({
      ok: false,
      error: { code: exampleCode('invalidCredentials'), status: 401 },
    })
  })

  it('answers slowly for the slow scenario, with the configured delay', async () => {
    const started = Date.now()
    const reply = await logIn('slow')
    expect(Date.now() - started).toBeGreaterThanOrEqual(SLOW_MS - 50)
    expect(parsed(reply).ok).toBe(true)
  })

  it('answers a proxy page that is not JSON, which the parser reports as unexpected', async () => {
    const reply = await logIn('badgateway')
    expect(reply.status).toBe(502)
    expect(headerText(reply, 'content-type')).toContain('text/html')
    expect(parsed(reply)).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_RESPONSE', status: 502 },
    })
  })

  it('answers the legacy log-in shape, which the parser reports as unexpected', async () => {
    const reply = await logIn('legacy')
    expect(parsed(reply)).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_RESPONSE', status: reply.status },
    })
  })

  it('never sends a header that exposes the stack or the framework', async () => {
    const reply = await logIn('operator')
    expect(reply.headers['x-powered-by']).toBeUndefined()
  })
})

describe('mock API: every error scenario, through the parser', () => {
  it('has error scenarios to run against', () => {
    expect(scenarios.filter((scenario) => scenario.outcome === 'problem').length).toBeGreaterThan(0)
  })

  it('answers each one with its example status, media type and code', async () => {
    for (const scenario of scenarios.filter((item) => item.outcome === 'problem')) {
      const reply = await logIn(scenario.userName)
      expect(reply.status).toBe(scenario.status)
      expect(headerText(reply, 'content-type')).toContain('application/problem+json')
      expect(parsed(reply)).toEqual({
        ok: false,
        error: { code: scenario.code, status: scenario.status },
      })
    }
  })
})

describe('mock API: requests that break the contract', () => {
  const json = { 'Content-Type': 'application/json' }

  it.each([
    ['a body that is not JSON', 'not json'],
    ['a JSON array', '[]'],
    ['no user name', JSON.stringify({ password: 'a-password' })],
    ['no password', JSON.stringify({ userName: 'operator' })],
    ['an empty user name', JSON.stringify({ userName: '', password: 'a-password' })],
    ['a user name that is not a string', JSON.stringify({ userName: 7, password: 'a-password' })],
    [
      'a user name over 100 characters',
      JSON.stringify({ userName: 'a'.repeat(101), password: 'x' }),
    ],
  ])('answers 400 for %s', async (_what, body) => {
    const reply = await send('POST', LOG_IN, body, json)
    expect(reply.status).toBe(400)
    expect(parsed(reply)).toEqual({
      ok: false,
      error: { code: exampleCode('validationError') || 'VALIDATION_ERROR', status: 400 },
    })
  })

  it('answers 405 with an Allow header for a method the path does not have', async () => {
    const reply = await send('GET', LOG_IN)
    expect(reply.status).toBe(405)
    expect(headerText(reply, 'allow')).toContain('POST')
  })

  it('answers 404 for a path that is not in the contract', async () => {
    const reply = await send('POST', '/api/mobile/nothing-here', '{}', json)
    expect(reply.status).toBe(404)
  })
})

describe('mock API: log-out', () => {
  it('answers 204 with no body, with a token', async () => {
    const reply = await send('POST', LOG_OUT, undefined, { Authorization: 'Bearer anything' })
    expect(reply.status).toBe(204)
    expect(reply.text).toBe('')
  })

  it('answers 204 without a token as well', async () => {
    const reply = await send('POST', LOG_OUT)
    expect(reply.status).toBe(204)
  })

  it('answers 405 for a GET', async () => {
    const reply = await send('GET', LOG_OUT)
    expect(reply.status).toBe(405)
  })
})

describe('mock API: cross-origin calls from the web development origin', () => {
  it('answers the preflight for log-in', async () => {
    const reply = await send('OPTIONS', LOG_IN, undefined, {
      Origin: 'http://localhost:8081',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,authorization',
    })
    expect(reply.status).toBe(204)
    expect(headerText(reply, 'access-control-allow-origin')).toBe('*')
    expect(headerText(reply, 'access-control-allow-methods')).toContain('POST')
    const allowed = headerText(reply, 'access-control-allow-headers').toLowerCase()
    expect(allowed).toContain('content-type')
    expect(allowed).toContain('authorization')
  })

  it('allows the origin on the real answers too', async () => {
    const reply = await send(
      'POST',
      LOG_IN,
      JSON.stringify({ userName: 'operator', password: 'x' }),
      {
        'Content-Type': 'application/json',
        Origin: 'http://localhost:8081',
      },
    )
    expect(headerText(reply, 'access-control-allow-origin')).toBe('*')
  })
})

describe('mock API: the profile of the user', () => {
  it('gives the operator warehouse A01, location L01 and the right to load', async () => {
    const result = parsed(await logIn('operator'))
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user).toMatchObject({ whCode: 'A01', whLoc: 'L01', loading: true })
  })
  it('gives otherwh another warehouse, and noloading no right to load', async () => {
    const other = parsed(await logIn('otherwh'))
    const plain = parsed(await logIn('noloading'))
    if (!other.ok || !plain.ok) throw new Error('expected two sessions')
    expect(other.session.user).toMatchObject({ whCode: 'B02', whLoc: 'L09', loading: true })
    expect(plain.session.user).toMatchObject({ whCode: 'A01', whLoc: 'L01', loading: false })
  })
  it('gives every user that signs in a profile, because the parser refuses an answer without one', async () => {
    const names = scenarios
      .filter((scenario) => scenario.outcome === 'success')
      .map((scenario) => scenario.userName)
    expect(names.length).toBeGreaterThanOrEqual(6)
    for (const name of names) {
      const result = parsed(await logIn(name))
      expect({ name, ok: result.ok }).toEqual({ name, ok: true })
    }
  })
  it('sends the loading flag as true or false, never as the X of MasterUser', async () => {
    const reply = await logIn('operator')
    const user = (JSON.parse(reply.text) as { user: { loading: unknown } }).user
    expect(user.loading).toBe(true)
  })
})
