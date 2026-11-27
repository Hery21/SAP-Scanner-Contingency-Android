// Sign in, sign out and forgot password, as api/openapi.yaml describes them. The transport (timeout, retries) is src/api.
import { failureOf, callApi, performCall, type ApiClientDeps, type RetryInfo } from '../api/callApi'
import type { ApiFailure } from '../api/apiErrors'
import { parseSignInResponse, type Session } from './parseSignInResponse'

// Keep these equal to the paths of the contract. authClient.test.ts checks that they are there.
export const SIGN_IN_PATH = '/api/v1/auth/sign-in'
export const SIGN_OUT_PATH = '/api/v1/auth/sign-out'
export const FORGOT_PASSWORD_PATH = '/api/v1/auth/forgot-password'

export type Credentials = {
  userName: string
  password: string
}

export type CallHooks = {
  onRetry?: (info: RetryInfo) => void
}

export type SignInOutcome = { ok: true; session: Session } | { ok: false; error: ApiFailure }
export type SignOutOutcome = { ok: true } | { ok: false; error: ApiFailure }
export type ForgotPasswordOutcome = { ok: true } | { ok: false; error: ApiFailure }

// A wrong password is answered 401 and is called once. A server error is retried; no 4xx is (src/api/retryPolicy.ts).
// The result never holds the password or any text from the server.
export async function signIn(
  deps: ApiClientDeps,
  credentials: Credentials,
  hooks: CallHooks = {},
): Promise<SignInOutcome> {
  const outcome = await performCall(deps, {
    method: 'POST',
    path: SIGN_IN_PATH,
    body: { userName: credentials.userName, password: credentials.password },
    onRetry: hooks.onRetry,
  })
  if (outcome.kind !== 'response') return { ok: false, error: failureOf(outcome) }
  return parseSignInResponse(outcome.status, outcome.body)
}

// The app clears its own session first and then calls this, so a failure here never keeps a user signed in.
export async function signOut(
  deps: ApiClientDeps,
  accessToken?: string,
  hooks: CallHooks = {},
): Promise<SignOutOutcome> {
  const result = await callApi(deps, {
    method: 'POST',
    path: SIGN_OUT_PATH,
    accessToken,
    onRetry: hooks.onRetry,
  })
  return result.ok ? { ok: true } : result
}
// Asks for an e-mail to set a new password. The contract answers 202 for every user name that is well formed, whatever the account is, so a 202 does
// not say that an e-mail was sent. Any other 2xx is not the answer of the contract, and is refused: a page of a proxy must not look like a success.
// Like a sign-in, a server error is retried; the server limits how many e-mails one user name gets.
export async function forgotPassword(
  deps: ApiClientDeps,
  userName: string,
  hooks: CallHooks = {},
): Promise<ForgotPasswordOutcome> {
  const result = await callApi(deps, {
    method: 'POST',
    path: FORGOT_PASSWORD_PATH,
    body: { userName },
    onRetry: hooks.onRetry,
  })
  if (!result.ok) return result
  if (result.status !== 202) {
    return { ok: false, error: { code: 'UNEXPECTED_RESPONSE', status: result.status } }
  }
  return { ok: true }
}
