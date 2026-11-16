import { SIGN_IN_PATH, SIGN_OUT_PATH } from '../../auth/authClient'
import type { FetchLike } from '../sendOnce'
import { replyForSignIn, validationReply, type MockReply } from './mockReplies'
import { findScenario } from './mockScenarios'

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

// A fetch that answers by itself, for the API client of the app. It knows sign-in and sign-out, which is all that the contract has.
// A path that it does not know is a 404.
export function createMockFetch(options: MockFetchOptions = {}): FetchLike {
  const now = options.now ?? Date.now
  const slowMs = options.slowMs ?? MOCK_SLOW_MS
  let issued = 0
  return async (url, init) => {
    if (url.endsWith(SIGN_OUT_PATH)) return respond({ status: 204, body: '', delayMs: 0 })
    if (!url.endsWith(SIGN_IN_PATH)) return respond({ status: 404, body: '', delayMs: 0 })
    const userName = readUserName(init.body)
    issued += 1
    const reply =
      userName === null
        ? validationReply()
        : replyForSignIn(findScenario(userName), userName, {
            slowMs,
            now: now(),
            token: 'mock-access-token-' + issued,
          })
    await wait(reply.delayMs, init.signal)
    return respond(reply)
  }
}
