import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native'
import type { Session } from '../../auth/parseLogInResponse'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { styleOf } from '../../components/componentTestSupport'
import { MENU } from '../../modules/registry'
import { visibleMenu } from '../../spec/engine'
import { userProfileOf } from '../../spec/userProfile'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { lightTheme } from '../../theme/theme'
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
  {
    language,
    session,
    showDevTools = false,
  }: { language?: Language; session?: Session; showDevTools?: boolean } = {},
) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  await store.save(session ?? sessionOf('token-1'))
  const onNavigate = jest.fn()
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={language}>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <MenuScreen path={path} onNavigate={onNavigate} showDevTools={showDevTools} />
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
  const CATEGORIES = [
    'Pulp, 3 tugas muat',
    'APR',
    'APR SMG',
    'APY',
    'BIN TO BIN',
    'IHP',
    'Intercompany',
  ]
  const mayNotLoad = () => {
    const base = sessionOf('token-1')
    return { ...base, user: { ...base.user, loading: false } }
  }
  it('has every category, in the order of the PRD', async () => {
    await renderMenu()
    expect(await buttons()).toEqual(CATEGORIES)
    expect(mockHeader.title).toBe('Home')
  })
  it('has every category for a user who may use none of them', async () => {
    await renderMenu([], { session: mayNotLoad() })
    // Pulp has no tasks for this user, so it has no count.
    expect(await buttons()).toEqual(['Pulp', ...CATEGORIES.slice(1)])
  })
  it('says who is logged in, on a card with the name under the label', async () => {
    await renderMenu()
    expect(await screen.findByText('Masuk sebagai')).toBeTruthy()
    expect(screen.getByText('Example Operator')).toBeTruthy()
    expect(screen.getByTestId('operator-card')).toBeTruthy()
  })
  it('opens what is built, and says so for what is not', async () => {
    const onNavigate = await renderMenu()
    await screen.findByTestId('menu-button-pulp')
    const shown = visibleMenu(MENU, userProfileOf(sessionOf('token-1').user))
    for (const node of MENU.children ?? []) {
      fireEvent.press(screen.getByTestId('menu-button-' + node.id))
      const may = shown?.children?.some((child) => child.id === node.id) === true
      expect(onNavigate).toHaveBeenLastCalledWith(
        node.soon === true
          ? '/not-available'
          : may && node.screen !== undefined
            ? '/loading/' + node.screen
            : '/menu/' + node.id,
      )
    }
  })
  it('says that there is no access to a category that is not for the user', async () => {
    await renderMenu(['pulp'], { session: mayNotLoad() })
    expect(await screen.findByText(idMessages.home.noAccessBody)).toBeTruthy()
    expect(names()).toEqual([])
    expect(mockHeader.title).toBe('Pulp')
  })
  it('is in English when the language is English', async () => {
    await renderMenu([], { language: 'en' })
    expect(screen.getByText('Logged in as')).toBeTruthy()
    expect(mockHeader.title).toBe('Home')
  })
  it('draws Pulp wide and the others as tiles with the art of their category, in their colours', async () => {
    await renderMenu()
    const pulp = styleOf(await screen.findByTestId('menu-button-pulp'))
    expect(pulp.backgroundColor).toBe(lightTheme.categories.pulp.tint)
    expect(pulp.borderRadius).toBe(radius.card)
    const apr = styleOf(screen.getByTestId('menu-button-apr'))
    expect(apr.backgroundColor).toBe(lightTheme.categories.apr.tint)
    for (const id of ['pulp', 'apr', 'aprSmg', 'apy', 'binToBin', 'ihp', 'intercompany'])
      expect(
        within(screen.getByTestId('menu-button-' + id)).getByTestId('ill-' + id, { hidden: true }),
      ).toBeTruthy()
  })
  it('says in the header that the main system is down, while the contingency is active', async () => {
    await renderMenu()
    expect(await screen.findByText(idMessages.home.offlineDown)).toBeTruthy()
    expect(screen.getByText(idMessages.home.offlineMode)).toBeTruthy()
  })
  it('counts the tasks under Pulp, and says nothing under a category with none', async () => {
    await renderMenu()
    expect(await screen.findByLabelText('Pulp, 3 tugas muat')).toBeTruthy()
    expect(screen.getByLabelText('APR')).toBeTruthy()
  })
  it('titles the tiles in the words of the design', async () => {
    await renderMenu()
    expect(await screen.findByText('Pilih kategori')).toBeTruthy()
  })
})

describe('MenuScreen: Home on a short screen', () => {
  it('fills the screen and scrolls only when the tiles do not fit, with every category in it', async () => {
    await renderMenu()
    expect(await buttons()).toHaveLength(7)
    expect(screen.getByTestId('menu-scroll').props.contentContainerStyle.flexGrow).toBe(1)
  })
})

describe('MenuScreen: Log out', () => {
  it('is on Home, next to the title of the categories', async () => {
    await renderMenu()
    expect(await screen.findByRole('button', { name: idMessages.home.logOut })).toBeTruthy()
  })
  it('signs the user out', async () => {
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
    fireEvent.press(await screen.findByRole('button', { name: idMessages.home.logOut }))
    await waitFor(async () => expect(await store.load()).toBeNull())
  })
  it('is not on a submenu', async () => {
    await renderMenu(['pulp'])
    await buttons()
    expect(screen.queryByRole('button', { name: idMessages.home.logOut })).toBeNull()
  })
  it('says which API this build uses, to a system administrator of a development build only', async () => {
    const base = sessionOf('token-1')
    const as = (roles: string[]) => ({ ...base, user: { ...base.user, roles } })
    await renderMenu([], { showDevTools: true, session: as(['Administrator']) })
    expect(await screen.findByTestId('menu-dev-api')).toBeTruthy()
  })
  it('says nothing about the API to an operator', async () => {
    const base = sessionOf('token-1')
    await renderMenu([], {
      showDevTools: true,
      session: { ...base, user: { ...base.user, roles: ['Operator'] } },
    })
    await buttons()
    expect(screen.queryByTestId('menu-dev-api')).toBeNull()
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
  it('draws each screen as a card with its art on the tint of its category', async () => {
    await renderMenu(['pulp'])
    const card = await screen.findByTestId('menu-button-loadingIwi')
    expect(within(card).getByTestId('ill-loadingIwi', { hidden: true })).toBeTruthy()
    expect(styleOf(card).borderRadius).toBe(radius.card)
    expect(within(card).getByTestId('icon-chevronRight')).toBeTruthy()
  })
  it('titles the header with the category, its task count and what to do', async () => {
    await renderMenu(['pulp'])
    const hero = await screen.findByTestId('menu-hero')
    expect(within(hero).getByText('Pulp')).toBeTruthy()
    expect(within(hero).getByText('3 tugas muat')).toBeTruthy()
    expect(screen.getByText('Pilih tugas')).toBeTruthy()
    expect(screen.getByText(idMessages.home.offlineDown)).toBeTruthy()
  })
  it('has no photo any more, on Home or on a submenu', async () => {
    await renderMenu()
    await buttons()
    expect(screen.queryByTestId('menu-photo')).toBeNull()
  })
  it('has the header on every category, also one with no access', async () => {
    const base = sessionOf('token-1')
    await renderMenu(['apr'], { session: { ...base, user: { ...base.user, loading: false } } })
    await screen.findByTestId('menu-hero')
    expect(within(screen.getByTestId('menu-hero')).getByText('APR')).toBeTruthy()
  })
  it('says what to do in English', async () => {
    await renderMenu(['pulp'], { language: 'en' })
    expect(await screen.findByText('Choose a task')).toBeTruthy()
  })
  it('has no such header on Home', async () => {
    await renderMenu()
    await buttons()
    expect(screen.queryByTestId('menu-hero')).toBeNull()
  })
  it('says that the menu is not available when the path leads nowhere', async () => {
    await renderMenu(['nothing'])
    expect(await screen.findByText(idMessages.home.notAvailableBody)).toBeTruthy()
  })
})
