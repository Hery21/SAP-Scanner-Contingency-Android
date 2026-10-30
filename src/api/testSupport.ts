// Helpers for the API tests only. Nothing in the app imports this file.
import type { ApiClientDeps } from './callApi'
import type { FetchLike } from './sendOnce'

export const BASE_URL = 'http://localhost:8003'

// One answer of the fake server. The last step repeats when there are more calls than steps.
export type Step =
  | { status: number; body?: unknown; raw?: string }
  | 'network' // the connection fails
  | 'hang' // no answer until the request is aborted

export type RecordedCall = {
  url: string
  method: string
  headers: Record<string, string>
  body?: string
}

export type ContractExample = { summary: string; value: unknown }
export type ProblemBody = { title: string; status: number; code: string }

// Rejects when the request is aborted, like a real fetch does.
export function hang(signal: AbortSignal): Promise<never> {
  return new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('aborted')))
  })
}

export function makeDeps(steps: Step[], overrides: Partial<ApiClientDeps> = {}) {
  const calls: RecordedCall[] = []
  const sleeps: number[] = []

  const fetchImpl: FetchLike = (url, init) => {
    calls.push({ url, method: init.method, headers: { ...init.headers }, body: init.body })
    const step = steps[Math.min(calls.length, steps.length) - 1]
    if (step === undefined) {
      return Promise.reject(new Error('The test gave no step for call ' + calls.length))
    }
    if (step === 'network') return Promise.reject(new TypeError('Network request failed'))
    if (step === 'hang') return hang(init.signal)
    const text = step.raw ?? (step.body === undefined ? '' : JSON.stringify(step.body))
    return Promise.resolve({ status: step.status, text: () => Promise.resolve(text) })
  }

  const deps: ApiClientDeps = {
    readBaseUrl: () => ({ ok: true, baseUrl: BASE_URL }),
    fetchImpl,
    sleep: (ms) => {
      sleeps.push(ms)
      return Promise.resolve()
    },
    timeoutMs: 25,
    ...overrides,
  }
  return { deps, calls, sleeps }
}

export function problemOf(all: Record<string, ContractExample>, name: string): ProblemBody {
  const found = all[name]
  if (!found) throw new Error('The contract has no example named ' + name)
  return found.value as ProblemBody
}

function isProblem(value: unknown): value is ProblemBody {
  if (typeof value !== 'object' || value === null) return false
  const { status, code } = value as Record<string, unknown>
  return typeof status === 'number' && typeof code === 'string'
}

// Every example of the file that is an error body.
export function problemCases(all: Record<string, ContractExample>): [string, ProblemBody][] {
  return Object.entries(all).flatMap(([name, example]): [string, ProblemBody][] =>
    isProblem(example.value) ? [[name, example.value]] : [],
  )
}
