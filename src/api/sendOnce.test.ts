import { sendOnce, type FetchInit, type FetchLike } from './sendOnce'
import { hang } from './testSupport'

const input = {
  url: 'http://localhost:8003/api/mobile/example',
  method: 'POST',
  headers: { Accept: 'application/json' },
  timeoutMs: 30,
}

function respond(status: number, text: string): FetchLike {
  return () => Promise.resolve({ status, text: () => Promise.resolve(text) })
}

describe('sendOnce: an answer', () => {
  it('returns the status and the parsed JSON body', async () => {
    const result = await sendOnce({ ...input, fetchImpl: respond(200, '{"a":1}') })
    expect(result).toEqual({ kind: 'response', status: 200, body: { a: 1 } })
  })

  it('returns the text when the body is not JSON, such as a proxy page', async () => {
    const page = '<html><body>502 Bad Gateway</body></html>'
    const result = await sendOnce({ ...input, fetchImpl: respond(502, page) })
    expect(result).toEqual({ kind: 'response', status: 502, body: page })
  })

  it('returns no body for an empty answer', async () => {
    const result = await sendOnce({ ...input, fetchImpl: respond(204, '') })
    expect(result).toEqual({ kind: 'response', status: 204, body: undefined })
  })

  it('passes the method, the headers and the body on, with a signal', async () => {
    const seen: FetchInit[] = []
    const fetchImpl: FetchLike = (_url, init) => {
      seen.push(init)
      return respond(200, '{}')(_url, init)
    }
    await sendOnce({ ...input, body: '{"x":1}', fetchImpl })
    expect(seen).toHaveLength(1)
    expect(seen[0]?.method).toBe('POST')
    expect(seen[0]?.headers).toEqual({ Accept: 'application/json' })
    expect(seen[0]?.body).toBe('{"x":1}')
    expect(seen[0]?.signal).toBeDefined()
  })

  it('stops its timer after an answer, so nothing is aborted later', async () => {
    const seen: FetchInit[] = []
    const fetchImpl: FetchLike = (url, init) => {
      seen.push(init)
      return respond(200, '{}')(url, init)
    }
    await sendOnce({ ...input, fetchImpl })
    await new Promise((resolve) => setTimeout(resolve, input.timeoutMs + 40))
    expect(seen[0]?.signal.aborted).toBe(false)
  })
})

describe('sendOnce: no answer', () => {
  it('reports a failed connection as a network failure', async () => {
    const fetchImpl: FetchLike = () => Promise.reject(new TypeError('Network request failed'))
    expect(await sendOnce({ ...input, fetchImpl })).toEqual({ kind: 'network' })
  })

  it('reports a fetch that throws at once as a network failure', async () => {
    const fetchImpl: FetchLike = () => {
      throw new Error('broken')
    }
    expect(await sendOnce({ ...input, fetchImpl })).toEqual({ kind: 'network' })
  })

  it('reports a body that cannot be read as a network failure', async () => {
    const fetchImpl: FetchLike = () =>
      Promise.resolve({ status: 200, text: () => Promise.reject(new Error('connection lost')) })
    expect(await sendOnce({ ...input, fetchImpl })).toEqual({ kind: 'network' })
  })

  it('reports an answer that takes too long as a timeout', async () => {
    const fetchImpl: FetchLike = (_url, init) => hang(init.signal)
    expect(await sendOnce({ ...input, fetchImpl })).toEqual({ kind: 'timeout' })
  })

  it('reports a body that takes too long as a timeout', async () => {
    const fetchImpl: FetchLike = (_url, init) =>
      Promise.resolve({ status: 200, text: () => hang(init.signal) })
    expect(await sendOnce({ ...input, fetchImpl })).toEqual({ kind: 'timeout' })
  })

  it('carries no text from the error', async () => {
    const fetchImpl: FetchLike = () => Promise.reject(new Error('secret-host.example refused'))
    const result = await sendOnce({ ...input, fetchImpl })
    expect(JSON.stringify(result)).not.toContain('secret-host')
  })
})
