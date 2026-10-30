// Shows and hides the sign-in modal for the auth controller (src/auth/authController.ts): open() pushes the sign-in route, and
// close() goes back, but only if the sign-in route is still on screen, and settles when it has left. Closing twice is the same
// as closing once. Plain TypeScript: the router is passed in, so the rules can be tested without a navigator.
import type { SignInPresenter } from '../auth/authController'
import { SIGN_IN_PATH } from './signInRoute'

// How long close() waits for the screen below to show. A write waits for close(), so it must not wait for ever.
export const SETTLE_TIMEOUT_MS = 1500

// The path that the router reports, with a way to be told when it changes.
export type PathStore = {
  get(): string
  set(next: string): void
  subscribe(listener: () => void): () => void
}

export function createPathStore(initial: string): PathStore {
  let current = initial
  const listeners = new Set<() => void>()
  return {
    get: () => current,
    set: (next) => {
      if (next === current) return
      current = next
      for (const listener of [...listeners]) listener()
    },
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

export type SignInNavigation = {
  paths: PathStore
  push(path: string): void
  back(): void
  settleTimeoutMs?: number
}

export function createSignInPresenter(navigation: SignInNavigation): SignInPresenter {
  const timeoutMs = navigation.settleTimeoutMs ?? SETTLE_TIMEOUT_MS
  let closing: Promise<void> | null = null

  function open(): void {
    if (navigation.paths.get() === SIGN_IN_PATH) return
    navigation.push(SIGN_IN_PATH)
  }

  // Goes back, then waits until the path is not the sign-in route any more, or until the timeout.
  function goBackAndWait(): Promise<void> {
    return new Promise<void>((resolve) => {
      const watch: { unsubscribe: () => void; timer: ReturnType<typeof setTimeout> | undefined } = {
        unsubscribe: () => undefined,
        timer: undefined,
      }
      function done(): void {
        clearTimeout(watch.timer)
        watch.unsubscribe()
        resolve()
      }
      watch.unsubscribe = navigation.paths.subscribe(() => {
        if (navigation.paths.get() !== SIGN_IN_PATH) done()
      })
      watch.timer = setTimeout(done, timeoutMs)
      try {
        navigation.back()
      } catch {
        done()
      }
    })
  }

  function close(): Promise<void> {
    if (closing !== null) return closing
    if (navigation.paths.get() !== SIGN_IN_PATH) return Promise.resolve()
    const attempt = goBackAndWait().finally(() => {
      closing = null
    })
    closing = attempt
    return attempt
  }

  return { open, close }
}
