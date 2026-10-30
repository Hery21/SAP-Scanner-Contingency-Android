// One attempt: send a request, wait at most timeoutMs, and say what came back. It never throws.

export type FetchResponse = {
  status: number
  text(): Promise<string>
}

export type FetchInit = {
  method: string
  headers: Record<string, string>
  body?: string
  signal: AbortSignal
}

export type FetchLike = (url: string, init: FetchInit) => Promise<FetchResponse>

export type AttemptResult =
  { kind: 'response'; status: number; body: unknown } | { kind: 'network' } | { kind: 'timeout' }

export type AttemptInput = {
  url: string
  method: string
  headers: Record<string, string>
  body?: string
  timeoutMs: number
  fetchImpl: FetchLike
}

// JSON when it is JSON, the text when it is not (a proxy error page), nothing when it is empty.
function readBody(text: string): unknown {
  if (text === '') return undefined
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

export async function sendOnce(input: AttemptInput): Promise<AttemptResult> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, input.timeoutMs)

  try {
    const response = await input.fetchImpl(input.url, {
      method: input.method,
      headers: input.headers,
      ...(input.body === undefined ? {} : { body: input.body }),
      signal: controller.signal,
    })
    // The timer keeps running while the body is read, so a body that stalls also times out.
    const text = await response.text()
    return { kind: 'response', status: response.status, body: readBody(text) }
  } catch {
    // Only the kind of failure is returned. The error text can name a host or hold a fragment of the request.
    return timedOut ? { kind: 'timeout' } : { kind: 'network' }
  } finally {
    clearTimeout(timer)
  }
}
