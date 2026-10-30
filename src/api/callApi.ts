// Calls the API: reads the base URL, sends the request, and retries failures by the rules of retryPolicy.ts.
// Everything that touches the outside world is passed in, so the tests need no network and no waiting.
import { isErrorCode, type ErrorCode } from '../auth/errorCodes'
import type { ApiBaseUrlResult } from '../config/apiConfig/resolveApiBaseUrl'
import type { ApiFailure } from './apiErrors'
import { MAX_ATTEMPTS, isRetryable, retryDelayMs } from './retryPolicy'
import { sendOnce, type AttemptResult, type FetchLike } from './sendOnce'

export type ApiClientDeps = {
  readBaseUrl: () => ApiBaseUrlResult
  fetchImpl: FetchLike
  sleep: (ms: number) => Promise<void>
  // How long one attempt may take.
  timeoutMs: number
}

export type RetryInfo = {
  // The attempt that is about to start, counting from 1.
  attempt: number
  maxAttempts: number
}

export type ApiRequest = {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  // Starts with a slash, for example /api/v1/auth/sign-in.
  path: string
  body?: unknown
  accessToken?: string
  // Called before each retry, so a screen can show "trying again". A call that throws is ignored.
  onRetry?: (info: RetryInfo) => void
}

export type CallOutcome = { kind: 'unconfigured' } | AttemptResult

export type ApiResult =
  { ok: true; status: number; body: unknown } | { ok: false; error: ApiFailure }

function buildHeaders(request: ApiRequest): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json, application/problem+json' }
  if (request.body !== undefined) headers['Content-Type'] = 'application/json'
  if (request.accessToken !== undefined && request.accessToken !== '') {
    headers.Authorization = 'Bearer ' + request.accessToken
  }
  return headers
}

function notifyRetry(request: ApiRequest, info: RetryInfo): void {
  try {
    request.onRetry?.(info)
  } catch {
    // A screen that is gone must not stop the call.
  }
}

// The answer after the last attempt. It never throws.
export async function performCall(deps: ApiClientDeps, request: ApiRequest): Promise<CallOutcome> {
  const base = deps.readBaseUrl()
  if (!base.ok) return { kind: 'unconfigured' }

  const url = base.baseUrl + (request.path.startsWith('/') ? '' : '/') + request.path
  const headers = buildHeaders(request)
  const body = request.body === undefined ? undefined : JSON.stringify(request.body)

  for (let attempt = 1; ; attempt += 1) {
    const outcome = await sendOnce({
      url,
      method: request.method,
      headers,
      ...(body === undefined ? {} : { body }),
      timeoutMs: deps.timeoutMs,
      fetchImpl: deps.fetchImpl,
    })
    if (!isRetryable(outcome) || attempt >= MAX_ATTEMPTS) return outcome
    notifyRetry(request, { attempt: attempt + 1, maxAttempts: MAX_ATTEMPTS })
    await deps.sleep(retryDelayMs(attempt))
  }
}

export function failureOf(outcome: Exclude<CallOutcome, { kind: 'response' }>): ApiFailure {
  if (outcome.kind === 'unconfigured') return { code: 'API_NOT_CONFIGURED', status: null }
  return { code: outcome.kind === 'timeout' ? 'TIMEOUT' : 'NETWORK_ERROR', status: null }
}

function readProblemCode(body: unknown): ErrorCode | null {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return null
  const { code } = body as { code?: unknown }
  return isErrorCode(code) ? code : null
}

// A 2xx answer is a success. Any other answer is a failure with the contract code, or UNEXPECTED_RESPONSE if there is none.
export async function callApi(deps: ApiClientDeps, request: ApiRequest): Promise<ApiResult> {
  const outcome = await performCall(deps, request)
  if (outcome.kind !== 'response') return { ok: false, error: failureOf(outcome) }
  if (outcome.status >= 200 && outcome.status < 300) {
    return { ok: true, status: outcome.status, body: outcome.body }
  }
  return {
    ok: false,
    error: { code: readProblemCode(outcome.body) ?? 'UNEXPECTED_RESPONSE', status: outcome.status },
  }
}
