import type { PropsWithChildren } from 'react'
import { defaultApiDeps } from '../../api/defaultDeps'
import { AuthProvider } from '../../auth/AuthProvider'
import { sessionStore } from '../../auth/defaultSessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { useSignInPresenter } from '../../navigation/useSignInPresenter'

// The texts and the sign-in state of the app, with the real session store, the real API client and the presenter that opens
// and closes the sign-in route. It goes inside AppBootstrap (which holds the theme) and around the navigator.
export function AppProviders({ children }: PropsWithChildren) {
  const presenter = useSignInPresenter()
  return (
    <I18nProvider>
      <AuthProvider store={sessionStore} deps={defaultApiDeps} presenter={presenter}>
        {children}
      </AuthProvider>
    </I18nProvider>
  )
}
