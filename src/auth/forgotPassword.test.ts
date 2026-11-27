/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import forgotExamples from '../../api/components/examples/auth.forgot-password.json'
import errorExamples from '../../api/components/examples/errors.json'
import { makeDeps, problemOf, type ContractExample } from '../api/testSupport'
import { FORGOT_PASSWORD_PATH, forgotPassword } from './authClient'

const errors: Record<string, ContractExample> = errorExamples
const WAITS = [500, 1000]
const requestBody = forgotExamples.request.value

describe('forgotPassword: the path', () => {
  it('is the path of the contract', () => {
    const contract = readFileSync(resolve(process.cwd(), 'api/openapi.yaml'), 'utf8')
    expect(contract).toContain(FORGOT_PASSWORD_PATH + ':')
  })
})

describe('forgotPassword', () => {
  it('posts the user name as the contract example says, sends no token, and takes a 202, in one call', async () => {
    const { deps, calls, sleeps } = makeDeps([{ status: 202 }])
    const result = await forgotPassword(deps, requestBody.userName)
    expect(result).toEqual({ ok: true })
    expect(calls).toHaveLength(1)
    expect(calls[0]?.method).toBe('POST')
    expect(calls[0]?.url.endsWith(FORGOT_PASSWORD_PATH)).toBe(true)
    expect(JSON.parse(calls[0]?.body ?? '{}')).toEqual(requestBody)
    expect(calls[0]?.headers.Authorization).toBeUndefined()
    expect(sleeps).toEqual([])
  })

  it.each([200, 204])(
    'does not take a %i for the answer of the contract, which is 202',
    async (status) => {
      const { deps, calls } = makeDeps([{ status }])
      const result = await forgotPassword(deps, requestBody.userName)
      expect(result).toEqual({ ok: false, error: { code: 'UNEXPECTED_RESPONSE', status } })
      expect(calls).toHaveLength(1)
    },
  )

  it('answers a missing user name with the validation error of the contract, in one call', async () => {
    const problem = problemOf(errors, 'validationError')
    const { deps, calls } = makeDeps([{ status: problem.status, body: problem }])
    const result = await forgotPassword(deps, '')
    expect(result).toEqual({ ok: false, error: { code: problem.code, status: problem.status } })
    expect(calls).toHaveLength(1)
  })

  it('retries a server error two more times and then reports it', async () => {
    const problem = problemOf(errors, 'internalError')
    const { deps, calls, sleeps } = makeDeps([{ status: problem.status, body: problem }])
    const result = await forgotPassword(deps, requestBody.userName)
    expect(result).toEqual({ ok: false, error: { code: problem.code, status: problem.status } })
    expect(calls).toHaveLength(3)
    expect(sleeps).toEqual(WAITS)
  })

  it('reports no connection after three attempts', async () => {
    const { deps, calls } = makeDeps(['network'])
    const result = await forgotPassword(deps, requestBody.userName)
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK_ERROR', status: null } })
    expect(calls).toHaveLength(3)
  })

  it('reports a missing API address without a call', async () => {
    const { deps, calls } = makeDeps([{ status: 202 }], {
      readBaseUrl: () => ({ ok: false, problem: 'MISSING' }),
    })
    const result = await forgotPassword(deps, requestBody.userName)
    expect(result).toEqual({ ok: false, error: { code: 'API_NOT_CONFIGURED', status: null } })
    expect(calls).toHaveLength(0)
  })

  it('tells onRetry about each retry', async () => {
    const { deps } = makeDeps(['network', { status: 202 }])
    const onRetry = jest.fn()
    const result = await forgotPassword(deps, requestBody.userName, { onRetry })
    expect(result).toEqual({ ok: true })
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(onRetry).toHaveBeenCalledWith({ attempt: 2, maxAttempts: 3 })
  })
})
