import { fireEvent, render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { SCREENS } from '../../modules/registry'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { HomeScreen } from './HomeScreen'

describe('HomeScreen: the buttons of the loading screens, once somebody is signed in', () => {
  it('has a button for each screen of the registry, with its title in Indonesian, and opens the one that is pressed', async () => {
    const store = createSessionStore(createMemoryAdapter(), () => NOW)
    await store.save(sessionOf('token-1'))
    const world = makeWorld()
    const onOpenScreen = jest.fn()
    render(
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider store={store} deps={world.deps} now={() => NOW}>
            <HomeScreen showDevTools apiMode="mock" onOpenScreen={onOpenScreen} />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>,
    )
    for (const spec of SCREENS) {
      expect(await screen.findByTestId('home-dev-open-' + spec.id)).toBeTruthy()
      expect(screen.getByText(spec.title.id)).toBeTruthy()
    }
    fireEvent.press(screen.getByTestId('home-dev-open-' + SCREENS[1]?.id))
    expect(onOpenScreen).toHaveBeenCalledWith(SCREENS[1]?.id)
  })
})
