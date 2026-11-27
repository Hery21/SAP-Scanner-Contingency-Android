// Helpers for the auth state tests only. Nothing in the app imports this file.
import signInExamples from '../../api/components/examples/auth.sign-in.json'
import errorExamples from '../../api/components/examples/errors.json'
import { callApi, type ApiClientDeps, type ApiResult } from '../api/callApi'
import type { FetchLike } from '../api/sendOnce'
import { BASE_URL, problemOf, type ContractExample, type RecordedCall } from '../api/testSupport'
import { FORGOT_PASSWORD_PATH, SIGN_IN_PATH, SIGN_OUT_PATH } from './authClient'
import type { SignInPresenter } from './authController'
import { parseSignInResponse, type Session } from './parseSignInResponse'

const signIns: Record<string, ContractExample> = signInExamples
const errors: Record<string, ContractExample> = errorExamples

export const NOW = Date.parse('2026-10-30T00:00:00.000Z')
export const HOUR_MS = 60 * 60 * 1000
export const WRITE_PATH = '/api/v1/example'
export const credentials = { userName: 'operator', password: 'S3cret-pass-for-tests' }

// A macrotask: everything that waits only on promises has finished by the time it resolves.
export function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0))
}

// A real session: the contract success example, read by the parser, with the token and the expiry changed.
export function sessionOf(accessToken: string, expiresInMs = 24 * HOUR_MS): Session {
  const result = parseSignInResponse(200, signIns.success?.value)
  if (!result.ok) throw new Error('The contract success example must parse')
  return { ...result.session, accessToken, expiresAt: new Date(NOW + expiresInMs).toISOString() }
}

// What the server answers to a sign-in that works.
export function signInBody(accessToken: string): unknown {
  const { expiresAt, user } = sessionOf(accessToken)
  return { accessToken, tokenType: 'Bearer', expiresAt, user }
}

export const tokenExpiredBody = () => problemOf(errors, 'tokenExpired')
export const forbiddenBody = () => problemOf(errors, 'forbidden')
export const validationErrorBody = () => problemOf(errors, 'validationError')
export const invalidCredentialsBody = () => problemOf(signIns, 'invalidCredentials')

export type Reply = { status: number; body?: unknown; delayMs?: number }
export type Routes = {
  write?: Reply[]
  signIn?: Reply[]
  signOut?: Reply[]
  forgotPassword?: Reply[]
}
type RouteName = keyof Routes

// The last reply repeats when there are more calls than replies.
const DEFAULT_REPLIES: Record<RouteName, Reply[]> = {
  write: [{ status: 200, body: { saved: true } }],
  signIn: [{ status: 200, body: signInBody('token-new') }],
  signOut: [{ status: 204 }],
  forgotPassword: [{ status: 202 }],
}

function routeOf(url: string): RouteName {
  if (url.endsWith(SIGN_IN_PATH)) return 'signIn'
  if (url.endsWith(SIGN_OUT_PATH)) return 'signOut'
  if (url.endsWith(FORGOT_PASSWORD_PATH)) return 'forgotPassword'
  return 'write'
}

export type World = {
  deps: ApiClientDeps
  seen: Record<RouteName, RecordedCall[]>
}

// A fake server for the real client. Replies are chosen by URL, so the order of other calls does not matter.
export function makeWorld(routes: Routes = {}): World {
  const seen: World['seen'] = { write: [], signIn: [], signOut: [], forgotPassword: [] }
  const fetchImpl: FetchLike = async (url, init) => {
    const route = routeOf(url)
    seen[route].push({ url, method: init.method, headers: { ...init.headers }, body: init.body })
    const replies = routes[route] ?? DEFAULT_REPLIES[route]
    const reply = replies[Math.min(seen[route].length, replies.length) - 1] ?? { status: 500 }
    if (reply.delayMs !== undefined) {
      await new Promise<void>((resolve) => setTimeout(resolve, reply.delayMs))
    }
    const text = reply.body === undefined ? '' : JSON.stringify(reply.body)
    return { status: reply.status, text: () => Promise.resolve(text) }
  }
  const deps: ApiClientDeps = {
    readBaseUrl: () => ({ ok: true, baseUrl: BASE_URL }),
    fetchImpl,
    sleep: () => Promise.resolve(),
    timeoutMs: 1000,
  }
  return { deps, seen }
}

// A write that goes through the real client, and notes in events which token it was sent with.
export function writeCall(
  world: World,
  events: string[] = [],
): (accessToken: string) => Promise<ApiResult> {
  return (accessToken) => {
    events.push('write ' + accessToken)
    return callApi(world.deps, { method: 'POST', path: WRITE_PATH, body: { n: 1 }, accessToken })
  }
}

export function makePresenter(events: string[]): SignInPresenter {
  return {
    open: () => {
      events.push('open')
    },
    close: () => {
      events.push('close')
    },
  }
}
