/// <reference types="node" />
import { spawn, type ChildProcess } from 'node:child_process'
import { request } from 'node:http'
import { resolve } from 'node:path'

const FORGOT_PASSWORD_PATH = '/api/v1/auth/forgot-password'
const START_WAIT_MS = 20000

let server: ChildProcess | undefined
let port = 0

type Answer = { status: number; type: string | undefined; text: string }

// The real server, on a free port. It says which one on its first line.
function start(): Promise<void> {
  return new Promise((done, fail) => {
    const script = resolve(process.cwd(), 'tools/mock-api/server.mjs')
    const child = spawn(process.execPath, [script, '--port', '0'], {
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    server = child
    let out = ''
    child.stdout?.setEncoding('utf8')
    child.stdout?.on('data', (chunk: string) => {
      out += chunk
      const found = /listening on http:\/\/127\.0\.0\.1:(\d+)/.exec(out)
      if (found) {
        port = Number(found[1])
        done()
      }
    })
    child.on('error', fail)
    child.on('exit', (code) =>
      fail(new Error('The mock server stopped with code ' + code + ': ' + out)),
    )
  })
}

function call(method: string, path: string, body?: string): Promise<Answer> {
  return new Promise((done, fail) => {
    const headers = body === undefined ? {} : { 'Content-Type': 'application/json' }
    const req = request({ host: '127.0.0.1', port, path, method, headers }, (res) => {
      let text = ''
      res.setEncoding('utf8')
      res.on('data', (chunk: string) => {
        text += chunk
      })
      res.on('end', () =>
        done({ status: res.statusCode ?? 0, type: res.headers['content-type'], text }),
      )
    })
    req.on('error', fail)
    if (body !== undefined) req.write(body)
    req.end()
  })
}

beforeAll(start, START_WAIT_MS)

afterAll(
  () =>
    new Promise<void>((done) => {
      if (!server || server.exitCode !== null) return done()
      server.once('exit', () => done())
      server.kill()
    }),
)

describe('the mock server: forgot password', () => {
  it('answers 202, with no body and no content type, for a user name that is well formed, and asks for no password', async () => {
    const answer = await call(
      'POST',
      FORGOT_PASSWORD_PATH,
      JSON.stringify({ userName: 'operator' }),
    )
    expect(answer).toEqual({ status: 202, type: undefined, text: '' })
  })

  it('answers every scenario user name, and one that is unknown, in the same way, so that it never tells which accounts exist', async () => {
    const listed = await call('GET', '/__mock/scenarios')
    const names: string[] = JSON.parse(listed.text).scenarios.map(
      (scenario: { userName: string }) => scenario.userName,
    )
    expect(names).toContain('locked')
    expect(names).toContain('directory')
    for (const userName of [...names, 'nobody', 'OPERATOR']) {
      const answer = await call('POST', FORGOT_PASSWORD_PATH, JSON.stringify({ userName }))
      expect({ userName, status: answer.status, text: answer.text }).toEqual({
        userName,
        status: 202,
        text: '',
      })
    }
  })

  it('takes a user name of 100 characters and refuses one of 101, as the contract says', async () => {
    const long = await call(
      'POST',
      FORGOT_PASSWORD_PATH,
      JSON.stringify({ userName: 'a'.repeat(100) }),
    )
    expect(long.status).toBe(202)
    const tooLong = await call(
      'POST',
      FORGOT_PASSWORD_PATH,
      JSON.stringify({ userName: 'a'.repeat(101) }),
    )
    expect(tooLong.status).toBe(400)
  })

  it.each([
    ['no body', undefined],
    ['text that is not JSON', 'not json'],
    ['a list', '[]'],
    ['an object with no user name', '{}'],
    ['an empty user name', '{"userName":""}'],
    ['a user name that is not text', '{"userName":5}'],
  ])('refuses %s as the validation error of the contract', async (_label, body) => {
    const answer = await call('POST', FORGOT_PASSWORD_PATH, body)
    expect(answer.status).toBe(400)
    expect(answer.type).toContain('application/problem+json')
    expect(JSON.parse(answer.text).code).toBe('VALIDATION_ERROR')
  })

  it('answers a GET with 405, because the path takes only a POST', async () => {
    const answer = await call('GET', FORGOT_PASSWORD_PATH)
    expect(answer.status).toBe(405)
  })
})
