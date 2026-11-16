import type { ApiClientDeps } from '../callApi'
import { REQUEST_TIMEOUT_MS } from '../defaultDeps'
import { createMockFetch, type MockFetchOptions } from './mockFetch'

// The address of the mock. It is never opened: the mock fetch answers by itself. It is only here so that the client does not say that the
// server address is not set.
export const MOCK_BASE_URL = 'http://mock-api.invalid'

export type MockApiOptions = MockFetchOptions & {
  sleep?: ApiClientDeps['sleep']
  timeoutMs?: number
}

// The dependencies of the API client with the mock in place of the network. The wait between retries and the time that one attempt may
// take are the real ones unless a test says otherwise, so the mock behaves like the real thing.
export function createMockApiDeps(options: MockApiOptions = {}): ApiClientDeps {
  return {
    readBaseUrl: () => ({ ok: true, baseUrl: MOCK_BASE_URL }),
    fetchImpl: createMockFetch(options),
    sleep: options.sleep ?? ((ms) => new Promise<void>((resolve) => setTimeout(resolve, ms))),
    timeoutMs: options.timeoutMs ?? REQUEST_TIMEOUT_MS,
  }
}
