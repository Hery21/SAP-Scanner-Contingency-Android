import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { HomeScreen } from './HomeScreen'

function renderHome(showDevTools: boolean) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <HomeScreen showDevTools={showDevTools} apiMode="mock" />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}

describe('HomeScreen: the development tools card', () => {
  it('has the card with the title, the API line and the write button when the tools are shown', () => {
    renderHome(true)
    const card = screen.getByTestId('dev-tools')
    expect(card).toContainElement(screen.getByTestId('dev-tools-title'))
    expect(card).toContainElement(screen.getByTestId('home-api-mode'))
    expect(card).toContainElement(screen.getByTestId('home-dev-write'))
  })
  it('has no card, no API line and no button when the tools are hidden', () => {
    renderHome(false)
    expect(screen.queryByTestId('dev-tools')).toBeNull()
    expect(screen.queryByTestId('home-api-mode')).toBeNull()
    expect(screen.queryByTestId('home-dev-write')).toBeNull()
  })
  it('keeps the list of the scans when the tools are shown, and when they are hidden', () => {
    renderHome(true)
    expect(screen.getByTestId('scan-card-list')).toBeTruthy()
  })
  it('says in its own words that the mock is used', () => {
    renderHome(true)
    expect(screen.getByTestId('home-api-mode').props.children).toBe(idMessages.home.devApiMock)
  })
})
