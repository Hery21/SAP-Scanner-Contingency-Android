import { fireEvent, render, screen } from '@testing-library/react-native'
import type { Session } from '../../auth/parseSignInResponse'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { styleOf } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { radius } from '../../theme/tokens'
import { MenuScreen } from './MenuScreen'

// The header of the stack is faked: the screen sets its title through Stack.Screen, and the test reads what it set.
const mockHeader: { title?: string } = {}
jest.mock('expo-router', () => ({
  Stack: {
    Screen: (props: { options: { title: string } }) => {
      mockHeader.title = props.options.title
      return null
    },
  },
}))

async function renderMenu(
  path: readonly string[] = [],
  { language, session }: { language?: Language; session?: Session } = {},
) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  await store.save(session ?? sessionOf('token-1'))
  const onNavigate = jest.fn()
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={language}>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <MenuScreen path={path} onNavigate={onNavigate} />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
  await screen.findByTestId('menu-screen')
  return onNavigate
}

const names = () =>
  screen.queryAllByTestId(/^menu-button-/).map((button) => button.props.accessibilityLabel)

// The menu is drawn from the account of the user, and the account is restored in a moment: wait for the buttons.
const buttons = async () => {
  await screen.findAllByTestId(/^menu-button-/)
  return names()
}

describe('MenuScreen: Home', () => {
  it('has the six categories of the PRD, in its order, and the line that says what to do', async () => {
    await renderMenu()
    expect(await buttons()).toEqual(['Pulp', 'APR', 'APR SMG', 'APY', 'BIN TO BIN', 'IHP'])
    expect(screen.getByText(idMessages.home.clickToContinue)).toBeTruthy()
    expect(mockHeader.title).toBe('Beranda')
  })
  it('says who is signed in', async () => {
    await renderMenu()
    expect(await screen.findByText('Masuk sebagai Example Operator')).toBeTruthy()
  })
  it('opens the menu of Pulp, and a category with no screens yet opens the page that says so', async () => {
    const onNavigate = await renderMenu()
    fireEvent.press(await screen.findByTestId('menu-button-pulp'))
    expect(onNavigate).toHaveBeenLastCalledWith('/menu/pulp')
    fireEvent.press(screen.getByTestId('menu-button-apr'))
    expect(onNavigate).toHaveBeenLastCalledWith('/not-available')
  })
  it('opens the settings from a small button', async () => {
    const onNavigate = await renderMenu()
    fireEvent.press(screen.getByRole('button', { name: idMessages.home.settings }))
    expect(onNavigate).toHaveBeenLastCalledWith('/settings')
  })
  it('hides Pulp from a user who may not load, and still shows the other five', async () => {
    const base = sessionOf('token-1')
    await renderMenu([], { session: { ...base, user: { ...base.user, loading: false } } })
    expect(await buttons()).toEqual(['APR', 'APR SMG', 'APY', 'BIN TO BIN', 'IHP'])
  })
  it('is in English when the language is English', async () => {
    await renderMenu([], { language: 'en' })
    expect(screen.getByText(enMessages.home.clickToContinue)).toBeTruthy()
    expect(mockHeader.title).toBe('Homepage')
  })
  it('draws big pill buttons, as wide as the card, for a gloved hand', async () => {
    await renderMenu()
    const style = styleOf(await screen.findByTestId('menu-button-pulp'))
    expect(style.minHeight).toBeGreaterThanOrEqual(56)
    expect(style.alignSelf).toBe('stretch')
    expect(style.borderRadius).toBe(radius.pill)
  })
})

describe('MenuScreen: a submenu', () => {
  it('lists the loading screens of Pulp, and opens the one that is pressed by its id', async () => {
    const onNavigate = await renderMenu(['pulp'])
    expect(await buttons()).toEqual([
      'Loading IWI',
      'Loading LCR Breakbulk',
      'Loading LCR Container',
    ])
    expect(mockHeader.title).toBe('Pulp')
    fireEvent.press(screen.getByTestId('menu-button-loadingLcrBreakbulk'))
    expect(onNavigate).toHaveBeenLastCalledWith('/loading/pulp.loadingLcrBreakbulk')
  })
  it('has no settings button below Home', async () => {
    await renderMenu(['pulp'])
    await buttons()
    expect(screen.queryByTestId('menu-settings')).toBeNull()
  })
  it('says that the menu is not available when the path leads nowhere, or the user may not see it', async () => {
    await renderMenu(['nothing'])
    expect(await screen.findByText(idMessages.home.notAvailableBody)).toBeTruthy()
  })
})
