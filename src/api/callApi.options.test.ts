import { MAX_ATTEMPTS } from './retryPolicy'
import { attemptsFor, callApi } from './callApi'
import type { FetchLike, FetchResponse } from './sendOnce'
import { BASE_URL, makeDeps } from './testSupport'

const PATH = '/api/mobile/example'

// A fetch that answers after a while, and gives up when the client aborts the attempt, as a real fetch does.
function answerAfter(ms: number, answer: () => Promise<FetchResponse>): FetchLike {
  return (_url, init) =>
    new Promise<FetchResponse>((resolve, reject) => {
      const timer = setTimeout(() => resolve(answer()), ms)
      init.signal.addEventListener('abort', () => {
        clearTimeout(timer)
        reject(new Error('aborted'))
      })
    })
}

describe('callApi: extra headers', () => {
  it('sends the extra headers that it is given', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, {
      method: 'POST',
      path: PATH,
      body: {},
      headers: { 'Idempotency-Key': 'k-1' },
    })
    expect(calls[0]?.headers['Idempotency-Key']).toBe('k-1')
  })
  it('keeps the standard headers next to them', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, {
      method: 'POST',
      path: PATH,
      body: { a: 1 },
      accessToken: 'token-123',
      headers: { 'Idempotency-Key': 'k-1' },
    })
    const headers = calls[0]?.headers ?? {}
    expect(headers.Accept).toBe('application/json, application/problem+json')
    expect(headers['Content-Type']).toBe('application/json')
    expect(headers.Authorization).toBe('Bearer token-123')
    expect(headers['Idempotency-Key']).toBe('k-1')
  })
  it('does not let an extra header replace the token, the Accept header or the content type', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, {
      method: 'POST',
      path: PATH,
      body: {},
      accessToken: 'good',
      headers: { Authorization: 'Bearer evil', Accept: 'text/plain', 'Content-Type': 'text/plain' },
    })
    const headers = calls[0]?.headers ?? {}
    expect(headers.Authorization).toBe('Bearer good')
    expect(headers.Accept).toBe('application/json, application/problem+json')
    expect(headers['Content-Type']).toBe('application/json')
  })
  it('sends the same extra headers on every attempt', async () => {
    const { deps, calls } = makeDeps(['network'])
    await callApi(deps, {
      method: 'POST',
      path: PATH,
      body: {},
      headers: { 'Idempotency-Key': 'k-1' },
    })
    expect(calls).toHaveLength(3)
    for (const call of calls) expect(call.headers['Idempotency-Key']).toBe('k-1')
  })
  it('sends only an Accept header for a call that has none, as before', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, { method: 'GET', path: PATH })
    expect(Object.keys(calls[0]?.headers ?? {})).toEqual(['Accept'])
  })
  it('does not change the headers object that it was given', async () => {
    const { deps } = makeDeps([{ status: 200 }])
    const headers = { 'Idempotency-Key': 'k-1' }
    await callApi(deps, { method: 'POST', path: PATH, body: {}, accessToken: 't', headers })
    expect(headers).toEqual({ 'Idempotency-Key': 'k-1' })
  })
})

describe('callApi: the number of attempts of one call', () => {
  it.each([
    [undefined, MAX_ATTEMPTS],
    [1, 1],
    [2, 2],
    [MAX_ATTEMPTS, MAX_ATTEMPTS],
    [MAX_ATTEMPTS + 7, MAX_ATTEMPTS],
    [0, 1],
    [-5, 1],
    [1.9, 1],
    [Number.NaN, MAX_ATTEMPTS],
    [Number.POSITIVE_INFINITY, MAX_ATTEMPTS],
  ])('is %p asked for and %p made', (asked, made) => {
    expect(attemptsFor({ maxAttempts: asked })).toBe(made)
  })
  it('makes one attempt, and waits for nothing, when it is asked for one: a failed connection is reported at once', async () => {
    const { deps, calls, sleeps } = makeDeps(['network'])
    const result = await callApi(deps, { method: 'POST', path: PATH, body: {}, maxAttempts: 1 })
    expect(result).toEqual({ ok: false, error: { code: 'NETWORK_ERROR', status: null } })
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })
  it('makes one attempt for a server error when it is asked for one', async () => {
    const { deps, calls } = makeDeps([{ status: 500, raw: '' }])
    await callApi(deps, { method: 'POST', path: PATH, body: {}, maxAttempts: 1 })
    expect(calls).toHaveLength(1)
  })
  it('makes two attempts when it is asked for two, with one wait', async () => {
    const { deps, calls, sleeps } = makeDeps(['network'])
    await callApi(deps, { method: 'POST', path: PATH, body: {}, maxAttempts: 2 })
    expect(calls).toHaveLength(2)
    expect(sleeps).toEqual([500])
  })
  it('never makes more attempts than the retry policy allows', async () => {
    const { deps, calls } = makeDeps(['network'])
    await callApi(deps, { method: 'POST', path: PATH, body: {}, maxAttempts: 50 })
    expect(calls).toHaveLength(MAX_ATTEMPTS)
  })
  it('makes the attempts of the retry policy when it is not told', async () => {
    const { deps, calls } = makeDeps(['network'])
    await callApi(deps, { method: 'GET', path: PATH })
    expect(calls).toHaveLength(MAX_ATTEMPTS)
  })
  it('tells onRetry the number of attempts that it will make, and not the most that the policy allows', async () => {
    const { deps } = makeDeps(['network'])
    const seen: { attempt: number; maxAttempts: number }[] = []
    await callApi(deps, {
      method: 'GET',
      path: PATH,
      maxAttempts: 2,
      onRetry: (info) => seen.push(info),
    })
    expect(seen).toEqual([{ attempt: 2, maxAttempts: 2 }])
  })
  it('does not call onRetry at all for one attempt', async () => {
    const { deps } = makeDeps(['network'])
    const onRetry = jest.fn()
    await callApi(deps, { method: 'GET', path: PATH, maxAttempts: 1, onRetry })
    expect(onRetry).not.toHaveBeenCalled()
  })
})

describe('callApi: the time of one attempt', () => {
  it('uses the timeout of the call, and not the one of the client, when the call has one', async () => {
    const { deps, calls } = makeDeps(['hang'], { timeoutMs: 5000 })
    const started = Date.now()
    const result = await callApi(deps, { method: 'GET', path: PATH, timeoutMs: 20, maxAttempts: 1 })
    expect(result).toEqual({ ok: false, error: { code: 'TIMEOUT', status: null } })
    expect(Date.now() - started).toBeLessThan(2000)
    expect(calls).toHaveLength(1)
  })
  it('uses the timeout of the client when the call has none', async () => {
    const { deps } = makeDeps(['hang'], { timeoutMs: 20 })
    const started = Date.now()
    const result = await callApi(deps, { method: 'GET', path: PATH, maxAttempts: 1 })
    expect(result).toEqual({ ok: false, error: { code: 'TIMEOUT', status: null } })
    expect(Date.now() - started).toBeLessThan(2000)
  })
  it('lets a call that is slower than the timeout of the client wait, when its own timeout is longer', async () => {
    const { deps } = makeDeps([{ status: 200, body: { ok: true } }], { timeoutMs: 15 })
    const answer = () =>
      Promise.resolve({ status: 200, text: () => Promise.resolve('{"ok":true}') })
    const slow = { ...deps, fetchImpl: answerAfter(80, answer) }
    expect(
      (await callApi(slow, { method: 'GET', path: PATH, timeoutMs: 1000, maxAttempts: 1 })).ok,
    ).toBe(true)
  })
  it('gives up on that same slow call when it has no timeout of its own, because the timeout of the client is shorter', async () => {
    const { deps } = makeDeps([{ status: 200 }], { timeoutMs: 15 })
    const answer = () => Promise.resolve({ status: 200, text: () => Promise.resolve('{}') })
    const slow = { ...deps, fetchImpl: answerAfter(80, answer) }
    const result = await callApi(slow, { method: 'GET', path: PATH, maxAttempts: 1 })
    expect(result).toEqual({ ok: false, error: { code: 'TIMEOUT', status: null } })
  })
  it('still joins the base URL and the path', async () => {
    const { deps, calls } = makeDeps([{ status: 200 }])
    await callApi(deps, {
      method: 'GET',
      path: PATH,
      timeoutMs: 100,
      maxAttempts: 1,
      headers: { A: 'b' },
    })
    expect(calls[0]?.url).toBe(BASE_URL + PATH)
  })
})
