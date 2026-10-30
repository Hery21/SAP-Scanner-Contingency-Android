// When a failed call is tried again, how often and after how long.
//
// A call that failed is retried three times, so there are four attempts at most. Retried: no answer (a network failure
// or a timeout) and a server error (5xx). Not retried: any 4xx answer, which is reported at once. In particular a 401 or
// a 403 is called exactly once.
//
// A write that is retried may reach the server twice (an answer can be lost after the server acted). A write endpoint must
// therefore be idempotent before the app sends it with this client.

export const MAX_RETRIES = 3
export const MAX_ATTEMPTS = MAX_RETRIES + 1

// The wait before retry 1, 2 and 3, in milliseconds.
export const RETRY_DELAYS_MS = [500, 1000, 2000] as const

export type AttemptOutcome =
  { kind: 'response'; status: number } | { kind: 'network' } | { kind: 'timeout' }

export function isRetryable(outcome: AttemptOutcome): boolean {
  if (outcome.kind !== 'response') return true
  return outcome.status >= 500
}

// retryNumber counts from 1: the wait before the first retry, the second, and so on.
export function retryDelayMs(retryNumber: number): number {
  const index = Math.min(Math.max(retryNumber, 1), RETRY_DELAYS_MS.length) - 1
  return RETRY_DELAYS_MS[index] ?? 0
}
