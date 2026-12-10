import { FORGOT_PASSWORD_PATH, SIGN_IN_PATH, SIGN_OUT_PATH } from '../../auth/authClient'
import type { FetchLike } from '../sendOnce'
import {
  replyForForgotPassword,
  replyForSignIn,
  validationReply,
  type MockReply,
} from './mockReplies'
import { findScenario } from './mockScenarios'
import { createPulpMock, type MockUser } from './pulpMock'

// How long the slow scenario takes. The mock server uses 20 seconds too: longer than one attempt of the client (15 seconds), so the
// client gives up and tries again.
export const MOCK_SLOW_MS = 20000

export type MockFetchOptions = {
  now?: () => number
  slowMs?: number
}

// A sign-in has a user name and a password that are there. What they are is for the scenario to say.
function readUserName(body: string | undefined): string | null {
  if (body === undefined) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(body)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null) return null
  const { userName, password } = parsed as { userName?: unknown; password?: unknown }
  if (typeof userName !== 'string' || userName.trim() === '') return null
  if (typeof password !== 'string' || password === '') return null
  return userName
}

// A forgot-password call has a user name of 1 to 100 characters, as the contract says. Which user name it is decides the answer (replyForForgotPassword).
function readForgotUserName(body: string | undefined): string | null {
  if (body === undefined) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(body)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null) return null
  const { userName } = parsed as { userName?: unknown }
  if (typeof userName !== 'string' || userName.length < 1 || userName.length > 100) return null
  return userName
}

// Waits, and stops waiting when the client gives up (the abort of its signal), so that no timer is left behind.
function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Given up on'))
      return
    }
    if (ms <= 0) {
      resolve()
      return
    }
    const onAbort = () => {
      clearTimeout(timer)
      reject(new Error('Given up on'))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

function respond(reply: MockReply) {
  return { status: reply.status, text: () => Promise.resolve(reply.body) }
}

// The path of a URL, without the address. A regular expression and not URL: the URL of React Native does not implement all of it.
function pathOf(url: string): string {
  return url.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/?#]*/i, '').replace(/[?#].*$/, '')
}

// The user that a sign-in made a token for, from the body that the client got: the profile is what the Pulp calls are checked against.
function userOfSignIn(body: string): { token: string; user: MockUser } | null {
  try {
    const parsed: unknown = JSON.parse(body)
    if (typeof parsed !== 'object' || parsed === null) return null
    const { accessToken, user } = parsed as { accessToken?: unknown; user?: unknown }
    if (typeof accessToken !== 'string' || typeof user !== 'object' || user === null) return null
    const { whCode, loading, contingencyActive } = user as {
      whCode?: unknown
      loading?: unknown
      contingencyActive?: unknown
    }
    if (typeof whCode !== 'string') return null
    return {
      token: accessToken,
      user: { whCode, loading: loading === true, contingencyActive: contingencyActive !== false },
    }
  } catch {
    return null
  }
}

const TOKEN_PREFIX = 'mock-access-token-'
// The user name is in the token, so that a token that the app stored before it reloaded is still good: this fetch starts empty after a reload.
const TOKEN_FORMAT = /^mock-access-token-\d+\.(.+)$/

function tokenOf(headers: Readonly<Record<string, string>>): string | null {
  const found = headers.Authorization ?? headers.authorization ?? ''
  return found.startsWith('Bearer ') ? found.slice('Bearer '.length) : null
}

// A fetch that answers by itself, for the API client of the app. It knows sign-in, sign-out, forgot password, and the Pulp calls of the contract (pulpMock.ts). A path that it
// does not know is a 404.
export function createMockFetch(options: MockFetchOptions = {}): FetchLike {
  const now = options.now ?? Date.now
  const slowMs = options.slowMs ?? MOCK_SLOW_MS
  let issued = 0
  const pulp = createPulpMock({ now, slowMs })
  // The tokens that this fetch has issued, and who each was issued to.
  const users = new Map<string, MockUser>()
  function userOfToken(token: string | null): MockUser | null {
    if (token === null) return null
    const known = users.get(token)
    if (known !== undefined) return known
    const name = TOKEN_FORMAT.exec(token)?.[1]
    if (name === undefined) return null
    const reply = replyForSignIn(findScenario(name), name, { slowMs: 0, now: now(), token })
    return reply.status === 200 ? (userOfSignIn(reply.body)?.user ?? null) : null
  }
  return async (url, init) => {
    if (url.endsWith(SIGN_OUT_PATH)) return respond({ status: 204, body: '', delayMs: 0 })
    if (url.endsWith(FORGOT_PASSWORD_PATH)) {
      // The answer depends on the user name (replyForForgotPassword): 202 for a Keycloak account and an unknown name, 403 for a locked account, 409 for a directory account.
      const forgotUserName = readForgotUserName(init.body)
      if (forgotUserName === null) return respond(validationReply())
      return respond(replyForForgotPassword(forgotUserName))
    }
    if (url.endsWith(SIGN_IN_PATH)) {
      const userName = readUserName(init.body)
      issued += 1
      const reply =
        userName === null
          ? validationReply()
          : replyForSignIn(findScenario(userName), userName, {
              slowMs,
              now: now(),
              token: TOKEN_PREFIX + issued + '.' + userName.toLowerCase(),
            })
      const signedIn = reply.status === 200 ? userOfSignIn(reply.body) : null
      if (signedIn !== null) users.set(signedIn.token, signedIn.user)
      await wait(reply.delayMs, init.signal)
      return respond(reply)
    }
    const token = tokenOf(init.headers)
    const answer = pulp.answer(
      { method: init.method, path: pathOf(url), headers: init.headers, body: init.body },
      userOfToken(token),
    )
    if (answer === 'network-down') throw new TypeError('Network request failed')
    if (answer === null) return respond({ status: 404, body: '', delayMs: 0 })
    await wait(answer.delayMs, init.signal)
    return respond(answer)
  }
}
