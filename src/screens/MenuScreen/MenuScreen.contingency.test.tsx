import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { parseSignInResponse } from '../../auth/parseSignInResponse'
import signIns from '../../../api/components/examples/auth.sign-in.json'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { SCREENS } from '../../modules/registry'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { SpecScreen } from '../SpecScreen/SpecScreen'
import { MenuScreen } from './MenuScreen'

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useFocusEffect: () => undefined,
}))

const inactive = () => {
  const base = sessionOf('token-1')
  return { ...base, user: { ...base.user, contingencyActive: false } }
}
async function show(children: React.ReactNode) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  await store.save(inactive())
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          {children}
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}

describe('when contingency is not active', () => {
  it('Home says so, offers no screen and still lets the user sign out', async () => {
    await show(<MenuScreen path={[]} onNavigate={jest.fn()} />)
    expect(await screen.findByText(idMessages.home.contingencyInactive)).toBeTruthy()
    expect(screen.queryByTestId('menu-grid')).toBeNull()
    expect(screen.getByText(idMessages.home.signOut)).toBeTruthy()
  })
  it('a screen that is opened by its address shows the same and no form', async () => {
    await show(<SpecScreen spec={SCREENS[0]!} />)
    expect(await screen.findByText(idMessages.home.contingencyInactive)).toBeTruthy()
    expect(screen.queryByTestId('spec-screen')).toBeNull()
  })
  it('the sign-in answer must say whether contingency is active', () => {
    const { contingencyActive: _left, ...user } = signIns.success.value.user
    const body = { ...signIns.success.value, user }
    expect(parseSignInResponse(200, body)).toMatchObject({
      ok: false,
      error: { code: 'UNEXPECTED_RESPONSE' },
    })
  })
})
