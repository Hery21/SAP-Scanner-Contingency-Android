import { useEffect, useMemo, useState, useSyncExternalStore, type PropsWithChildren } from 'react'
import type { ApiClientDeps } from '../api/callApi'
import { AuthContext, type AuthContextValue } from './authContext'
import { createAuthController, type SignInPresenter } from './authController'
import type { SessionStore } from './sessionStore'

type AuthProviderProps = PropsWithChildren<{
  store: SessionStore
  deps: ApiClientDeps
  // Shows and hides the sign-in screen. The root layout passes the real one (unit 1.8). It may change between renders.
  presenter?: SignInPresenter
  now?: () => number
}>

// The store, the API dependencies and the clock are read once, when the provider first renders. Pass stable ones.
export function AuthProvider({ children, store, deps, presenter, now }: AuthProviderProps) {
  const [controller] = useState(() => createAuthController({ store, deps, presenter, now }))

  useEffect(() => {
    controller.setPresenter(presenter)
  }, [controller, presenter])

  // The stored session is read in the background. The app never waits for it, so a slow store cannot delay the first screen.
  useEffect(() => {
    void controller.restore()
  }, [controller])

  const state = useSyncExternalStore(controller.subscribe, controller.getState, controller.getState)

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      session: state.session,
      signIn: controller.signIn,
      signOut: controller.signOut,
      forgotPassword: controller.forgotPassword,
      runWrite: controller.runWrite,
      cancelSignIn: controller.cancelSignIn,
    }),
    [controller, state],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
