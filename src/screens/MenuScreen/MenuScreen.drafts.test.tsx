import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { defaultDraftStore } from '../../pulp/draftStore/defaultDraftStore'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { MenuScreen } from './MenuScreen'

jest.mock('expo-router', () => ({ Stack: { Screen: () => null } }))

it("removes the saved scans of the user who signs out, and nobody else's", async () => {
  const clearUser = jest.spyOn(defaultDraftStore, 'clearUser').mockResolvedValue()
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  await store.save(sessionOf('token-1'))
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <MenuScreen path={[]} onNavigate={jest.fn()} />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  fireEvent.press(await screen.findByTestId('operator-card'))
  fireEvent.press(screen.getByText(idMessages.home.logOut))
  await waitFor(() => expect(clearUser).toHaveBeenCalledWith(sessionOf('token-1').user.employeeId))
})
