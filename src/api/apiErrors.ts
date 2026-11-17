import type { ErrorCode } from '../auth/errorCodes'

// Failures that happen on the device or on the way, before an answer of the server can be read. The server never sends
// these, so they can never be confused with a code of the contract (apiErrors is checked against ERROR_CODES in a test).
export const CLIENT_ERROR_CODES = [
  'API_NOT_CONFIGURED',
  'NETWORK_ERROR',
  'TIMEOUT',
  'UNEXPECTED_RESPONSE',
] as const

export type ClientErrorCode = (typeof CLIENT_ERROR_CODES)[number]

export type ApiErrorCode = ErrorCode | ClientErrorCode

// status is the HTTP status of the answer, or null when there was no answer. The text of the server is never kept.
export type ApiFailure = {
  code: ApiErrorCode
  status: number | null
  // Only BATCH_CONFLICT carries it: the batches that can no longer be loaded. Nothing else of the body of an answer is kept.
  batches?: readonly string[]
}

// For a call that sends a token: a 401 means no token, a bad token or an expired one, so the user has to sign in.
// At sign-in itself a 401 means wrong credentials, so do not use this there.
export function isSignInRequired(failure: ApiFailure): boolean {
  return failure.status === 401
}

// The user is signed in but may not do this. Show a "not permitted" message; do not retry.
export function isForbidden(failure: ApiFailure): boolean {
  return failure.status === 403
}
