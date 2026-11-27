// Who is signed in, and the one rule for writing to the backend.
//
// runWrite(call) makes the call with the stored token. If the server refuses the token (401), or nobody is signed in, the
// sign-in modal is opened over the current screen. After a successful sign-in the modal is closed first, so the user is back on
// the screen they were on, and then the call is made again, once, as a new call. If the user closes the modal the write is
// cancelled and nothing is sent. A 403 is reported and never replayed. No sign-in is asked for twice for one write.
//
// Plain TypeScript: no React, no router. The modal is a presenter that is passed in; AuthProvider.tsx is the React side.
import { isSignInRequired } from '../api/apiErrors'
import type { ApiClientDeps, ApiResult } from '../api/callApi'
import {
  forgotPassword as callForgotPassword,
  signIn as callSignIn,
  signOut as callSignOut,
  type CallHooks,
  type Credentials,
  type ForgotPasswordOutcome,
  type SignInOutcome,
} from './authClient'
import type { Session } from './parseSignInResponse'
import { isExpired, type SessionStore } from './sessionStore'

export type AuthStatus = 'unknown' | 'signedOut' | 'signedIn'

export type AuthState = {
  status: AuthStatus
  session: Session | null
}

// The sign-in screen as the controller sees it. open() shows it over the current screen. close() takes it away and may return a
// promise that settles when the screen below is showing again; the write is replayed after that.
export type SignInPresenter = {
  open(): void
  close(): void | Promise<void>
}

// Makes the call with the token it is given. It is called once, and once more after a sign-in at the most.
export type WriteCall = (accessToken: string) => Promise<ApiResult>

// done: the call was made (and the answer may be a failure, a 403 included). cancelled: the user closed the sign-in, and nothing
// was sent.
export type WriteOutcome = { kind: 'done'; result: ApiResult } | { kind: 'cancelled' }

export type AuthController = {
  getState(): AuthState
  subscribe(listener: () => void): () => void
  setPresenter(next: SignInPresenter | undefined): void
  // Reads the stored session. Safe to call again: it reads once.
  restore(): Promise<void>
  signIn(credentials: Credentials, hooks?: CallHooks): Promise<SignInOutcome>
  // Asks the server for an e-mail to set a new password (unit 10.1). It sends no token and changes no state: nobody is signed in or out by it.
  forgotPassword(userName: string, hooks?: CallHooks): Promise<ForgotPasswordOutcome>
  // Signed out here at once; the server is told afterwards, and a failure there changes nothing.
  signOut(): Promise<void>
  runWrite(call: WriteCall): Promise<WriteOutcome>
  // For the sign-in route: its screen was removed (the back arrow, the Android back button, a swipe down). It cancels the write that
  // waits for the sign-in. It does nothing when nothing waits, and it cannot cancel a write whose user has just signed in.
  cancelSignIn(): void
}

export type AuthControllerOptions = {
  store: SessionStore
  deps: ApiClientDeps
  presenter?: SignInPresenter
  now?: () => number
}

type PendingSignIn = {
  promise: Promise<Session | null>
  resolve: (session: Session | null) => void
}

const UNKNOWN: AuthState = { status: 'unknown', session: null }
const SIGNED_OUT: AuthState = { status: 'signedOut', session: null }
const CANCELLED: WriteOutcome = { kind: 'cancelled' }

function needsSignIn(result: ApiResult): boolean {
  return !result.ok && isSignInRequired(result.error)
}

function createPending(): PendingSignIn {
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
  let signingIn: Promise<SignInOutcome> | null = null
  // Set while a modal that this controller opened is waiting for the user. Writes that need a sign-in join it.
  let pending: PendingSignIn | null = null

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
          // A sign-in or a sign-out that came first wins.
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
      // The user is signed in either way, so a modal that will not close must not stop the write.
    }
  }

  // The session after the user signed in, or null if they closed the modal or it could not be shown. One modal serves every
  // write that is waiting.
  function askForSignIn(): Promise<Session | null> {
    if (pending !== null) return pending.promise
    const request = createPending()
    pending = request
    if (!openModal()) finishPending(null)
    return request.promise
  }

  async function runSignIn(credentials: Credentials, hooks: CallHooks): Promise<SignInOutcome> {
    const outcome = await callSignIn(deps, credentials, hooks)
    if (!outcome.ok) return outcome
    setState({ status: 'signedIn', session: outcome.session })
    // If it cannot be saved the user stays signed in until the app closes.
    await store.save(outcome.session)
    // Only a modal that this controller opened is closed by it. The sign-in screen closes the others itself.
    // The waiting request is taken before the modal closes. Closing the modal removes the sign-in screen, the screen reports its
    // removal (cancelSignIn), and that report must not cancel the write of a user who has just signed in: it finds nothing waiting.
    const request = pending
    pending = null
    if (request !== null) await closeModal()
    request?.resolve(outcome.session)
    return outcome
  }

  // A second call while one is under way gets the same answer: a double tap must not count twice towards a lockout.
  function signIn(credentials: Credentials, hooks: CallHooks = {}): Promise<SignInOutcome> {
    if (signingIn !== null) return signingIn
    const attempt = runSignIn(credentials, hooks).finally(() => {
      signingIn = null
    })
    signingIn = attempt
    return attempt
  }

  async function signOut(): Promise<void> {
    // Wait for the stored session, so that a session that was not loaded yet is also ended on the server.
    await restore()
    const token = state.session?.accessToken
    setState(SIGNED_OUT)
    await store.clear()
    if (token !== undefined) void callSignOut(deps, token).catch(() => undefined)
  }

  // call is made by the caller's code and is expected not to throw (callApi never does).
  async function runWrite(call: WriteCall): Promise<WriteOutcome> {
    let session = await currentSession()
    let signedInForThisWrite = false
    if (session === null) {
      session = await askForSignIn()
      if (session === null) return CANCELLED
      signedInForThisWrite = true
    }

    const first = await call(session.accessToken)
    if (!needsSignIn(first)) return { kind: 'done', result: first }

    await dropSession(session.accessToken)
    // A token that was issued a moment ago and is refused already: report it. Do not ask the user again for the same write.
    if (signedInForThisWrite) return { kind: 'done', result: first }

    const current = state.session
    let next = current !== null && !isExpired(current, now()) ? current : null
    if (next === null) {
      next = await askForSignIn()
      if (next === null) return CANCELLED
    }

    const replay = await call(next.accessToken)
    if (needsSignIn(replay)) await dropSession(next.accessToken)
    return { kind: 'done', result: replay }
  }

  return {
    getState: () => state,
    subscribe,
    setPresenter: (next) => {
      presenter = next
    },
    restore,
    signIn,
    signOut,
    runWrite,
    forgotPassword: (userName, hooks = {}) => callForgotPassword(deps, userName, hooks),
    cancelSignIn: () => finishPending(null),
  }
}
