import { readApiBaseUrl } from '../config/apiConfig/apiConfig'
import type { ApiClientDeps } from './callApi'

// One attempt gives up after this long. With the retries a call can take about 47 seconds at the very most.
export const REQUEST_TIMEOUT_MS = 15000

// What the app uses. The tests pass their own.
export const defaultApiDeps: ApiClientDeps = {
  readBaseUrl: readApiBaseUrl,
  fetchImpl: (url, init) => fetch(url, init),
  sleep: (ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  timeoutMs: REQUEST_TIMEOUT_MS,
}
