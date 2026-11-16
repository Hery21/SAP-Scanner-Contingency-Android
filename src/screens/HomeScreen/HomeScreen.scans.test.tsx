import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { scanStore } from '../../scan/scanStore'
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

describe('HomeScreen: the scans as cards', () => {
  it('has the list of the scans, with its title', () => {
    renderHome(false)
    expect(screen.getByTestId('scan-card-list')).toBeTruthy()
    expect(screen.getByTestId('scan-list-title').props.children).toBe(idMessages.data.scansTitle)
  })
  it('has the list when the development buttons are shown too', () => {
    renderHome(true)
    expect(screen.getByTestId('scan-card-list')).toBeTruthy()
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
  })
  it('shows a scan of the store of the app as a card', () => {
    scanStore.add('HOME-1', new Date(2026, 10, 16, 9, 5, 7).getTime())
    renderHome(false)
    expect(screen.getByText('HOME-1')).toBeTruthy()
    expect(screen.getByText('09:05:07')).toBeTruthy()
  })
})
