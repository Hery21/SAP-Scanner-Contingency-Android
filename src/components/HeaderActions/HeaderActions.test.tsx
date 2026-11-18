import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { Themed } from '../componentTestSupport'
import { HeaderActions } from './HeaderActions'

async function renderActions(signedIn: boolean) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  if (signedIn) await store.save(sessionOf('token-1'))
  render(
    <Themed>
      <I18nProvider>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <HeaderActions />
        </AuthProvider>
      </I18nProvider>
    </Themed>,
  )
}

describe('HeaderActions', () => {
  it('has the language, the theme and the person for a user who is signed in', async () => {
    await renderActions(true)
    expect(await screen.findByRole('button', { name: idMessages.home.account })).toBeTruthy()
    expect(screen.getByTestId('language-toggle')).toBeTruthy()
    expect(screen.getByRole('button', { name: idMessages.theme.toDark })).toBeTruthy()
  })
  it('has the language and the theme, and no person, for a user who is signed out', async () => {
    await renderActions(false)
    expect(await screen.findByTestId('language-toggle')).toBeTruthy()
    expect(screen.getByRole('button', { name: idMessages.theme.toDark })).toBeTruthy()
    expect(screen.queryByRole('button', { name: idMessages.home.account })).toBeNull()
  })
})
