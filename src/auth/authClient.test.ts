/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { makeDeps, problemCases, problemOf, type ContractExample } from '../api/testSupport'
import { SIGN_IN_PATH, SIGN_OUT_PATH, signIn, signOut } from './authClient'

const examples: Record<string, ContractExample> = signInExamples
const PASSWORD = 'S3cret-pass-for-tests'
const credentials = { userName: 'operator', password: PASSWORD }
const WAITS = [500, 1000]

function successBody(): unknown {
  const found = examples.success
  if (!found) throw new Error('The contract has no sign-in success example')
  return found.value
}

describe('authClient: the paths', () => {
  it('are the paths of the contract', () => {
    const contract = readFileSync(resolve(process.cwd(), 'api/openapi.yaml'), 'utf8')
    expect(contract).toContain(SIGN_IN_PATH + ':')
    expect(contract).toContain(SIGN_OUT_PATH + ':')
  })
})

describe('authClient: signIn', () => {
  it('turns the contract success example into a session, in one call', async () => {
    const { deps, calls, sleeps } = makeDeps([{ status: 200, body: successBody() }])
    const result = await signIn(deps, credentials)
    expect(result.ok).toBe(true)
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.userName).toBe('operator')
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('posts the credentials as the contract says, and sends no token', async () => {
    const { deps, calls } = makeDeps([{ status: 200, body: successBody() }])
    await signIn(deps, credentials)
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url.endsWith(SIGN_IN_PATH)).toBe(true)
    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual({ userName: 'operator', password: PASSWORD })
    expect(calls[0]?.headers.Authorization).toBeUndefined()
  })

  it('calls a wrong password once, so that it counts once towards a lockout', async () => {
    const problem = problemOf(examples, 'invalidCredentials')
    const { deps, calls, sleeps } = makeDeps([{ status: 401, body: problem }])
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'INVALID_CREDENTIALS', status: 401 } })
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('has error examples to run against', () => {
    expect(problemCases(examples).length).toBeGreaterThan(0)
  })

  it('answers every error example of the contract with its code and status', async () => {
    for (const [name, problem] of problemCases(examples)) {
      const { deps, calls } = makeDeps([{ status: problem.status, body: problem }])
      const result = await signIn(deps, credentials)
      expect({ name, result }).toEqual({
        name,
        result: { ok: false, error: { code: problem.code, status: problem.status } },
      })
      // A server error is retried two more times; every other error answer is called once.
      expect({ name, calls: calls.length }).toEqual({ name, calls: problem.status >= 500 ? 3 : 1 })
    }
  })

  it.each([401, 403])('never retries a %i', async (status) => {
    const { deps, calls, sleeps } = makeDeps([{ status, raw: '' }])
    await signIn(deps, credentials)
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('retries a directory that did not answer, two more times', async () => {
    const problem = problemOf(examples, 'authProviderUnavailable')
    const { deps, calls, sleeps } = makeDeps([{ status: 503, body: problem }])
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'AUTH_PROVIDER_UNAVAILABLE', status: 503 } })
    expect(calls).toHaveLength(3)
    expect(sleeps).toEqual(WAITS)
  })

  it('signs in after a failed connection', async () => {
    const { deps, calls } = makeDeps(['network', { status: 200, body: successBody() }])
    const result = await signIn(deps, credentials)
    expect(result.ok).toBe(true)
    expect(calls).toHaveLength(2)
  })

  it('reports no connection after three attempts', async () => {
    const { deps, calls } = makeDeps(['network'])
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK_ERROR', status: null } })
    expect(calls).toHaveLength(3)
  })

  it('reports a timeout after three attempts', async () => {
    const { deps, calls } = makeDeps(['hang'], { timeoutMs: 20 })
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'TIMEOUT', status: null } })
    expect(calls).toHaveLength(3)
  })

  it('reports a missing API address without a call', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }], {
      readBaseUrl: () => ({ ok: false, problem: 'MISSING' }),
    })
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'API_NOT_CONFIGURED', status: null } })
    expect(calls).toHaveLength(0)
  })

  it('refuses the legacy sign-in answer, in one call', async () => {
    const legacy = {
      status: true,
      message: 'Login Success',
      token: 'Bearer legacy-token',
      user: { EmployeeID: 'EMP_1', UserName: 'operator', EmployeeName: 'Operator' },
      role: 'Operator',
    }
    const { deps, calls } = makeDeps([{ status: 201, body: legacy }])
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'UNEXPECTED_RESPONSE', status: 201 } })
    expect(calls).toHaveLength(1)
  })

  it('refuses a success that breaks the contract, in one call', async () => {
    const { deps, calls } = makeDeps([{ status: 200, body: { accessToken: 'only-this' } }])
    const result = await signIn(deps, credentials)
    expect(result).toEqual({ ok: false, error: { code: 'UNEXPECTED_RESPONSE', status: 200 } })
    expect(calls).toHaveLength(1)
  })

  it('tells onRetry about each retry', async () => {
    const { deps } = makeDeps(['network', { status: 200, body: successBody() }])
    const onRetry = jest.fn()
    await signIn(deps, credentials, { onRetry })
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(onRetry).toHaveBeenCalledWith({ attempt: 2, maxAttempts: 3 })
  })

  it('never repeats the password in a failure', async () => {
    for (const steps of [['network'], [{ status: 401, raw: '' }], [{ status: 503, raw: '' }]]) {
      const { deps } = makeDeps(steps as Parameters<typeof makeDeps>[0])
      const result = await signIn(deps, credentials)
      expect(JSON.stringify(result)).not.toContain(PASSWORD)
    }
  })
})

describe('authClient: signOut', () => {
  it('answers a 204 as signed out, in one call, sending the token', async () => {
    const { deps, calls } = makeDeps([{ status: 204 }])
    const result = await signOut(deps, 'token-123')
    expect(result).toEqual({ ok: true })
    expect(calls).toHaveLength(1)
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url.endsWith(SIGN_OUT_PATH)).toBe(true)
    expect(calls[0]?.headers.Authorization).toBe('Bearer token-123')
  })

  it('works without a token', async () => {
    const { deps, calls } = makeDeps([{ status: 204 }])
    const result = await signOut(deps)
    expect(result).toEqual({ ok: true })
    expect(calls[0]?.headers.Authorization).toBeUndefined()
  })

  it('retries a server error two more times and then reports it', async () => {
    const problem = problemOf(examples, 'authProviderUnavailable')
    const { deps, calls } = makeDeps([
      { status: 500, body: { ...problem, status: 500, code: 'INTERNAL_ERROR' } },
    ])
    const result = await signOut(deps, 'token-123')
    expect(result).toEqual({ ok: false, error: { code: 'INTERNAL_ERROR', status: 500 } })
    expect(calls).toHaveLength(3)
  })

  it('reports no connection without throwing', async () => {
    const { deps } = makeDeps(['network'])
    const result = await signOut(deps, 'token-123')
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK_ERROR', status: null } })
  })

  it('calls a 401 once', async () => {
    const { deps, calls } = makeDeps([{ status: 401, raw: '' }])
    const result = await signOut(deps, 'expired-token')
    expect(result.ok).toBe(false)
    expect(calls).toHaveLength(1)
  })
})
