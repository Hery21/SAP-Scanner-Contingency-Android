import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { HomeScreen } from './HomeScreen'

function renderHome(props: { showDevTools: boolean; onPreview?: () => void }) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <HomeScreen
            showDevTools={props.showDevTools}
            apiMode="mock"
            onPreview={props.onPreview}
          />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}

describe('HomeScreen: the preview button of the development card', () => {
  it('has the button when the tools are shown and a way to open the preview is given', () => {
    renderHome({ showDevTools: true, onPreview: jest.fn() })
    expect(screen.getByTestId('home-dev-preview')).toBeTruthy()
    expect(screen.getByText(idMessages.home.devPreview)).toBeTruthy()
  })
  it('has no button when no way to open the preview is given, as before', () => {
    renderHome({ showDevTools: true })
    expect(screen.queryByTestId('home-dev-preview')).toBeNull()
  })
  it('has no button when the tools are hidden, even if a way to open the preview is given: it is a development button', () => {
    renderHome({ showDevTools: false, onPreview: jest.fn() })
    expect(screen.queryByTestId('home-dev-preview')).toBeNull()
    expect(screen.queryByTestId('dev-tools')).toBeNull()
  })
  it('keeps the card, the write button and the list of the scans', () => {
    renderHome({ showDevTools: true, onPreview: jest.fn() })
    expect(screen.getByTestId('dev-tools')).toBeTruthy()
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
    expect(screen.getByTestId('scan-card-list')).toBeTruthy()
  })
})
