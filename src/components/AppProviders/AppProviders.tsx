import type { PropsWithChildren } from 'react'
import { appApiDeps } from '../../api/apiDeps'
import { AuthProvider } from '../../auth/AuthProvider'
import { sessionStore } from '../../auth/defaultSessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { useSignInPresenter } from '../../navigation/useSignInPresenter'

// The texts and the sign-in state of the app, with the real session store, the API client of the API mode (the real one, or
// the mock inside the app: src/api/README.md) and the presenter that opens
// and closes the sign-in route. It goes inside AppBootstrap (which holds the theme) and around the navigator.
export function AppProviders({ children }: PropsWithChildren) {
  const presenter = useSignInPresenter()
  return (
    <I18nProvider>
      <AuthProvider store={sessionStore} deps={appApiDeps} presenter={presenter}>
        {children}
      </AuthProvider>
    </I18nProvider>
  )
}
