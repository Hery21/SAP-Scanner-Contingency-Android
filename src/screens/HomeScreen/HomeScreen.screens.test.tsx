import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { HomeScreen } from './HomeScreen'

// The buttons that open a loading screen need the account of the user, so they are not there before somebody is signed in. The signed-in case is in
// HomeScreen.screens.interaction.test.tsx: it needs a session to be restored.
function renderHome(onOpenScreen?: (id: string) => void) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <HomeScreen showDevTools apiMode="mock" onOpenScreen={onOpenScreen} />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}

describe('HomeScreen: the buttons of the loading screens', () => {
  it('has none while nobody is signed in, even when it can open a screen', () => {
    renderHome(jest.fn())
    expect(screen.queryAllByTestId(/^home-dev-open-/)).toHaveLength(0)
  })
  it('keeps the card and its other buttons', () => {
    renderHome(jest.fn())
    expect(screen.getByTestId('dev-tools')).toBeTruthy()
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
  })
})
