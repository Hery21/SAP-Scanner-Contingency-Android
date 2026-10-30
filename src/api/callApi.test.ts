import errorExamples from '../../api/components/examples/errors.json'
import { ERROR_CODES } from '../auth/errorCodes'
import { CLIENT_ERROR_CODES, isForbidden, isSignInRequired } from './apiErrors'
import { callApi } from './callApi'
import { BASE_URL, makeDeps, problemOf, type ContractExample, type Step } from './testSupport'

const errors: Record<string, ContractExample> = errorExamples
const PATH = '/api/v1/example'
const WAITS = [500, 1000, 2000]

function problemStep(status: number, code: string): Step {
  return { status, body: { title: 'x', status, code } }
}

describe('callApi: what is sent', () => {
  it('joins the base URL and the path', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }], {
      readBaseUrl: () => ({ ok: true, baseUrl: 'https://example.com/hana' }),
    })
    await callApi(deps, { method: 'GET', path: PATH })
    expect(calls[0]?.url).toBe('https://example.com/hana' + PATH)
  })

  it('adds the slash that a path forgot', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, { method: 'GET', path: 'api/v1/example' })
    expect(calls[0]?.url).toBe(BASE_URL + '/api/v1/example')
  })

  it('sends a JSON body with its content type', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, { method: 'POST', path: PATH, body: { a: 1 } })
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.body).toBe('{"a":1}')
    expect(calls[0]?.headers['Content-Type']).toBe('application/json')
  })

  it('sends only an Accept header, and no body, for a GET', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, { method: 'GET', path: PATH })
    expect(Object.keys(calls[0]?.headers ?? {})).toEqual(['Accept'])
    expect(calls[0]?.body).toBeUndefined()
  })

  it('sends the access token as a bearer token', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, { method: 'POST', path: PATH, body: {}, accessToken: 'token-123' })
    expect(calls[0]?.headers.Authorization).toBe('Bearer token-123')
  })

  it.each([undefined, ''])(
    'sends no Authorization header for the token %p',
    async (accessToken) => {
      const { deps, calls } = makeDeps([{ status: 200 }])
      await callApi(deps, { method: 'GET', path: PATH, accessToken })
      expect(calls[0]?.headers.Authorization).toBeUndefined()
    },
  )
})

describe('callApi: a call that works', () => {
  it('answers with the status and the body, in one call and with no wait', async () => {
    const { deps, calls, sleeps } = makeDeps([{ status: 200, body: { ok: true } }])
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result).toEqual({ ok: true, status: 200, body: { ok: true } })
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('answers an empty 204 as a success with no body', async () => {
    const { deps } = makeDeps([{ status: 204 }])
    const result = await callApi(deps, { method: 'POST', path: PATH })
    expect(result).toEqual({ ok: true, status: 204, body: undefined })
  })

  it('does not retry a success, whatever its body looks like', async () => {
    const { deps, calls } = makeDeps([{ status: 200, raw: '<html>odd</html>' }])
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result.ok).toBe(true)
    expect(calls).toHaveLength(1)
  })
})

describe('callApi: failures that are retried three times', () => {
  it('retries a network failure three times, with a growing wait', async () => {
    const { deps, calls, sleeps } = makeDeps(['network'])
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK_ERROR', status: null } })
    expect(calls).toHaveLength(4)
    expect(sleeps).toEqual(WAITS)
  })

  it('retries a timeout three times', async () => {
    const { deps, calls, sleeps } = makeDeps(['hang'], { timeoutMs: 20 })
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result).toEqual({ ok: false, error: { code: 'TIMEOUT', status: null } })
    expect(calls).toHaveLength(4)
    expect(sleeps).toEqual(WAITS)
  })

  const serverErrors: [number, Step, string][] = [
    [500, problemStep(500, 'INTERNAL_ERROR'), 'INTERNAL_ERROR'],
    [503, problemStep(503, 'AUTH_PROVIDER_UNAVAILABLE'), 'AUTH_PROVIDER_UNAVAILABLE'],
    [502, { status: 502, raw: '<html>Bad Gateway</html>' }, 'UNEXPECTED_RESPONSE'],
    [504, { status: 504, raw: '' }, 'UNEXPECTED_RESPONSE'],
  ]

  it.each(serverErrors)('retries the server error %i three times', async (status, step, code) => {
    const { deps, calls, sleeps } = makeDeps([step])
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result).toEqual({ ok: false, error: { code, status } })
    expect(calls).toHaveLength(4)
    expect(sleeps).toEqual(WAITS)
  })

  it('stops retrying as soon as a call works', async () => {
    const { deps, calls, sleeps } = makeDeps([
      'network',
      'network',
      { status: 200, body: { ok: true } },
    ])
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result.ok).toBe(true)
    expect(calls).toHaveLength(3)
    expect(sleeps).toEqual([500, 1000])
  })

  it('recovers from a server error', async () => {
    const { deps, calls, sleeps } = makeDeps([
      problemStep(503, 'AUTH_PROVIDER_UNAVAILABLE'),
      { status: 200 },
    ])
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result.ok).toBe(true)
    expect(calls).toHaveLength(2)
    expect(sleeps).toEqual([500])
  })

  it('sends the same request on every attempt', async () => {
    const { deps, calls } = makeDeps(['network', 'network', { status: 200 }])
    await callApi(deps, { method: 'POST', path: PATH, body: { a: 1 }, accessToken: 'token-123' })
    expect(calls).toHaveLength(3)
    for (const call of calls) expect(call).toEqual(calls[0])
  })

  it('tells onRetry which attempt starts next', async () => {
    const { deps } = makeDeps(['network'])
    const seen: { attempt: number; maxAttempts: number }[] = []
    await callApi(deps, { method: 'GET', path: PATH, onRetry: (info) => seen.push(info) })
    expect(seen).toEqual([
      { attempt: 2, maxAttempts: 4 },
      { attempt: 3, maxAttempts: 4 },
      { attempt: 4, maxAttempts: 4 },
    ])
  })

  it('does not call onRetry when the first call works', async () => {
    const { deps } = makeDeps([{ status: 200 }])
    const onRetry = jest.fn()
    await callApi(deps, { method: 'GET', path: PATH, onRetry })
    expect(onRetry).not.toHaveBeenCalled()
  })

  it('keeps retrying when onRetry throws', async () => {
    const { deps, calls } = makeDeps(['network'])
    const onRetry = () => {
      throw new Error('the screen is gone')
    }
    const result = await callApi(deps, { method: 'GET', path: PATH, onRetry })
    expect(result.ok).toBe(false)
    expect(calls).toHaveLength(4)
  })
})

describe('callApi: 401 and 403 are called once', () => {
  const known: [string, number][] = [
    ['tokenInvalid', 401],
    ['tokenExpired', 401],
    ['forbidden', 403],
  ]

  it.each(known)(
    'answers the contract example %s with one call and no wait',
    async (name, status) => {
      const problem = problemOf(errors, name)
      const { deps, calls, sleeps } = makeDeps([{ status, body: problem }])
      const result = await callApi(deps, {
        method: 'POST',
        path: PATH,
        body: {},
        accessToken: 'token-123',
      })
      expect(result).toEqual({ ok: false, error: { code: problem.code, status } })
      expect(calls).toHaveLength(1)
      expect(sleeps).toEqual([])
    },
  )

  it.each([401, 403])(
    'reports a %i without a known code as unexpected, still in one call',
    async (status) => {
      const { deps, calls } = makeDeps([{ status, raw: '<html>Denied</html>' }])
      const result = await callApi(deps, { method: 'POST', path: PATH, body: {} })
      expect(result).toEqual({ ok: false, error: { code: 'UNEXPECTED_RESPONSE', status } })
      expect(calls).toHaveLength(1)
    },
  )

  it.each([400, 404, 409, 422, 429])('calls once for the client error %i', async (status) => {
    const { deps, calls, sleeps } = makeDeps([{ status, raw: '' }])
    const result = await callApi(deps, { method: 'POST', path: PATH, body: {} })
    expect(result.ok).toBe(false)
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('tells a 401 from a 403', () => {
    expect(isSignInRequired({ code: 'TOKEN_EXPIRED', status: 401 })).toBe(true)
    expect(isSignInRequired({ code: 'FORBIDDEN', status: 403 })).toBe(false)
    expect(isSignInRequired({ code: 'NETWORK_ERROR', status: null })).toBe(false)
    expect(isForbidden({ code: 'FORBIDDEN', status: 403 })).toBe(true)
    expect(isForbidden({ code: 'TOKEN_EXPIRED', status: 401 })).toBe(false)
  })
})

describe('callApi: the base URL', () => {
  it('makes no call when the base URL is rejected', async () => {
    const { deps, calls, sleeps } = makeDeps([{ status: 200 }], {
      readBaseUrl: () => ({ ok: false, problem: 'MISSING' }),
    })
    const result = await callApi(deps, { method: 'GET', path: PATH })
    expect(result).toEqual({ ok: false, error: { code: 'API_NOT_CONFIGURED', status: null } })
    expect(calls).toHaveLength(0)
    expect(sleeps).toEqual([])
  })

  it('reads the base URL again for every call', async () => {
    let base = 'http://localhost:8003'
    const { deps, calls } = makeDeps([{ status: 200 }], {
      readBaseUrl: () => ({ ok: true, baseUrl: base }),
    })
    await callApi(deps, { method: 'GET', path: PATH })
    base = 'http://localhost:9000'
    await callApi(deps, { method: 'GET', path: PATH })
    expect(calls.map((call) => call.url)).toEqual([
      'http://localhost:8003' + PATH,
      'http://localhost:9000' + PATH,
    ])
  })
})

describe('callApi: what a result carries', () => {
  it('never carries text from the server', async () => {
    const body = { title: 'Secret title', detail: 'Secret detail', status: 403, code: 'FORBIDDEN' }
    const { deps } = makeDeps([{ status: 403, body }])
    const result = await callApi(deps, { method: 'POST', path: PATH, body: {} })
    expect(JSON.stringify(result)).not.toContain('Secret')
  })

  it('never uses a client error code that the server could also send', () => {
    for (const code of CLIENT_ERROR_CODES) {
      expect((ERROR_CODES as readonly string[]).includes(code)).toBe(false)
    }
  })
})
