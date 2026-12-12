// Who is logged in, and the one rule for writing to the backend.
//
// runWrite(call) makes the call with the stored token. If the server refuses the token (401), or nobody is logged in, the
// log-in modal is opened over the current screen. After a successful log-in the modal is closed first, so the user is back on
// the screen they were on, and then the call is made again, once, as a new call. If the user closes the modal the write is
// cancelled and nothing is sent. A 403 is reported and never replayed. No log-in is asked for twice for one write.
//
// Plain TypeScript: no React, no router. The modal is a presenter that is passed in; AuthProvider.tsx is the React side.
import { isLogInRequired } from '../api/apiErrors'
import type { ApiClientDeps, ApiResult } from '../api/callApi'
import {
  forgotPassword as callForgotPassword,
  logIn as callLogIn,
  logOut as callLogOut,
  type CallHooks,
  type Credentials,
  type ForgotPasswordOutcome,
  type LogInOutcome,
} from './authClient'
import type { Session } from './parseLogInResponse'
import { isExpired, type SessionStore } from './sessionStore'

export type AuthStatus = 'unknown' | 'signedOut' | 'signedIn'

export type AuthState = {
  status: AuthStatus
  session: Session | null
}

// The log-in screen as the controller sees it. open() shows it over the current screen. close() takes it away and may return a
// promise that settles when the screen below is showing again; the write is replayed after that.
export type LogInPresenter = {
  open(): void
  close(): void | Promise<void>
}

// Makes the call with the token it is given. It is called once, and once more after a log-in at the most.
export type WriteCall = (accessToken: string) => Promise<ApiResult>

// done: the call was made (and the answer may be a failure, a 403 included). cancelled: the user closed the log-in, and nothing
// was sent.
export type WriteOutcome = { kind: 'done'; result: ApiResult } | { kind: 'cancelled' }

export type AuthController = {
  getState(): AuthState
  subscribe(listener: () => void): () => void
  setPresenter(next: LogInPresenter | undefined): void
  // Reads the stored session. Safe to call again: it reads once.
  restore(): Promise<void>
  logIn(credentials: Credentials, hooks?: CallHooks): Promise<LogInOutcome>
  // Asks the server for an e-mail to set a new password (unit 10.1). It sends no token and changes no state: nobody is logged in or out by it.
  forgotPassword(userName: string, hooks?: CallHooks): Promise<ForgotPasswordOutcome>
  // Logged out here at once; the server is told afterwards, and a failure there changes nothing.
  logOut(): Promise<void>
  runWrite(call: WriteCall): Promise<WriteOutcome>
  // For the log-in route: its screen was removed (the back arrow, the Android back button, a swipe down). It cancels the write that
  // waits for the log-in. It does nothing when nothing waits, and it cannot cancel a write whose user has just logged in.
  cancelLogIn(): void
}

export type AuthControllerOptions = {
  store: SessionStore
  deps: ApiClientDeps
  presenter?: LogInPresenter
  now?: () => number
}

type PendingLogIn = {
  promise: Promise<Session | null>
  resolve: (session: Session | null) => void
}

const UNKNOWN: AuthState = { status: 'unknown', session: null }
const SIGNED_OUT: AuthState = { status: 'signedOut', session: null }
const CANCELLED: WriteOutcome = { kind: 'cancelled' }

function needsLogIn(result: ApiResult): boolean {
  return !result.ok && isLogInRequired(result.error)
}

function createPending(): PendingLogIn {
  let resolve: (session: Session | null) => void = () => undefined
  const promise = new Promise<Session | null>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

export function createAuthController(options: AuthControllerOptions): AuthController {
  const { store, deps } = options
  const now = options.now ?? Date.now
  let presenter = options.presenter
  let state: AuthState = UNKNOWN
  const listeners = new Set<() => void>()
  let restoring: Promise<void> | null = null
  let loggingIn: Promise<LogInOutcome> | null = null
  // Set while a modal that this controller opened is waiting for the user. Writes that need a log-in join it.
  let pending: PendingLogIn | null = null

  function setState(next: AuthState): void {
    state = next
    for (const listener of [...listeners]) listener()
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  function restore(): Promise<void> {
    if (restoring === null) {
      restoring = store
        .load()
        .catch(() => null)
        .then((session) => {
          // A log-in or a log-out that came first wins.
          if (state.status !== 'unknown') return
          setState(session === null ? SIGNED_OUT : { status: 'signedIn', session })
        })
    }
    return restoring
  }

  // Drops the session that the server refused, unless a newer one was issued in the meantime.
  async function dropSession(rejectedToken: string): Promise<void> {
    if (state.session?.accessToken !== rejectedToken) return
    setState(SIGNED_OUT)
    await store.clear()
  }

  // The session that may be sent now: loaded, and not expired. An expired one is dropped, not sent.
  async function currentSession(): Promise<Session | null> {
    await restore()
    const { session } = state
    if (session === null) return null
    if (!isExpired(session, now())) return session
    await dropSession(session.accessToken)
    return null
  }

  function finishPending(session: Session | null): void {
    const request = pending
    if (request === null) return
    pending = null
    request.resolve(session)
  }

  function openModal(): boolean {
    if (presenter === undefined) return false
    try {
      presenter.open()
      return true
    } catch {
      return false
    }
  }

  async function closeModal(): Promise<void> {
    try {
      await presenter?.close()
    } catch {
      // The user is logged in either way, so a modal that will not close must not stop the write.
    }
  }

  // The session after the user logged in, or null if they closed the modal or it could not be shown. One modal serves every
  // write that is waiting.
  function askForLogIn(): Promise<Session | null> {
    if (pending !== null) return pending.promise
    const request = createPending()
    pending = request
    if (!openModal()) finishPending(null)
    return request.promise
  }

  async function runLogIn(credentials: Credentials, hooks: CallHooks): Promise<LogInOutcome> {
    const outcome = await callLogIn(deps, credentials, hooks)
    if (!outcome.ok) return outcome
    setState({ status: 'signedIn', session: outcome.session })
    // If it cannot be saved the user stays logged in until the app closes.
    await store.save(outcome.session)
    // Only a modal that this controller opened is closed by it. The log-in screen closes the others itself.
    // The waiting request is taken before the modal closes. Closing the modal removes the log-in screen, the screen reports its
    // removal (cancelLogIn), and that report must not cancel the write of a user who has just logged in: it finds nothing waiting.
    const request = pending
    pending = null
    if (request !== null) await closeModal()
    request?.resolve(outcome.session)
    return outcome
  }

  // A second call while one is under way gets the same answer: a double tap must not count twice towards a lockout.
  function logIn(credentials: Credentials, hooks: CallHooks = {}): Promise<LogInOutcome> {
    if (loggingIn !== null) return loggingIn
    const attempt = runLogIn(credentials, hooks).finally(() => {
      loggingIn = null
    })
    loggingIn = attempt
    return attempt
  }

  async function logOut(): Promise<void> {
    // Wait for the stored session, so that a session that was not loaded yet is also ended on the server.
    await restore()
    const token = state.session?.accessToken
    setState(SIGNED_OUT)
    await store.clear()
    if (token !== undefined) void callLogOut(deps, token).catch(() => undefined)
  }

  // call is made by the caller's code and is expected not to throw (callApi never does).
  async function runWrite(call: WriteCall): Promise<WriteOutcome> {
    let session = await currentSession()
    let signedInForThisWrite = false
    if (session === null) {
      session = await askForLogIn()
      if (session === null) return CANCELLED
      signedInForThisWrite = true
    }

    const first = await call(session.accessToken)
    if (!needsLogIn(first)) return { kind: 'done', result: first }

    await dropSession(session.accessToken)
    // A token that was issued a moment ago and is refused already: report it. Do not ask the user again for the same write.
    if (signedInForThisWrite) return { kind: 'done', result: first }

    const current = state.session
    let next = current !== null && !isExpired(current, now()) ? current : null
    if (next === null) {
      next = await askForLogIn()
      if (next === null) return CANCELLED
    }

    const replay = await call(next.accessToken)
    if (needsLogIn(replay)) await dropSession(next.accessToken)
    return { kind: 'done', result: replay }
  }

  return {
    getState: () => state,
    subscribe,
    setPresenter: (next) => {
      presenter = next
    },
    restore,
    logIn,
    logOut,
    runWrite,
    forgotPassword: (userName, hooks = {}) => callForgotPassword(deps, userName, hooks),
    cancelLogIn: () => finishPending(null),
  }
}
