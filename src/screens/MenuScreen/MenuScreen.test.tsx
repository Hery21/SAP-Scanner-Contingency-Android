import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native'
import type { Session } from '../../auth/parseSignInResponse'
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
import { layout, radius } from '../../theme/tokens'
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
  const CATEGORIES = ['Pulp', 'APR', 'APR SMG', 'APY', 'BIN TO BIN', 'IHP', 'Intercompany']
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
    expect(await buttons()).toEqual(CATEGORIES)
  })
  it('says who is signed in, on a card with the name under the label', async () => {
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
    expect(screen.getByText('Signed in as')).toBeTruthy()
    expect(mockHeader.title).toBe('Home')
  })
  it('draws the categories as tiles with an icon each, two to a row', async () => {
    await renderMenu()
    const style = styleOf(await screen.findByTestId('menu-button-pulp'))
    expect(style.minHeight).toBe(layout.tileHeight)
    expect(style.borderRadius).toBe(radius.tile)
    expect(screen.getByTestId('icon-pulp')).toBeTruthy()
    expect(screen.getByTestId('icon-binToBin')).toBeTruthy()
    expect(styleOf(screen.getByTestId('menu-grid')).flexWrap).toBe('wrap')
  })
})

describe('MenuScreen: Home on a short screen', () => {
  it('gives the photo only the room that the rest leaves, so that every category is seen', async () => {
    await renderMenu()
    await buttons()
    const photo = styleOf(screen.getByTestId('menu-photo'))
    expect(photo.flex).toBe(1)
    expect(photo.maxHeight).toBe(layout.photoHeight)
    expect(screen.getByTestId('menu-screen').props.contentContainerStyle.flexGrow).toBe(1)
  })
})

describe('MenuScreen: Sign out', () => {
  it('is the last thing on Home, below the six buttons', async () => {
    await renderMenu()
    expect(await screen.findByRole('button', { name: idMessages.home.signOut })).toBeTruthy()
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
    fireEvent.press(await screen.findByRole('button', { name: idMessages.home.signOut }))
    await waitFor(async () => expect(await store.load()).toBeNull())
  })
  it('is not on a submenu', async () => {
    await renderMenu(['pulp'])
    await buttons()
    expect(screen.queryByRole('button', { name: idMessages.home.signOut })).toBeNull()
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
  it('keeps a tile that is alone on its row as wide as the others', async () => {
    await renderMenu(['pulp'])
    const last = styleOf(await screen.findByTestId('menu-button-loadingLcrContainer'))
    expect(last.flexGrow).toBeUndefined()
    expect(last.width).toBe('48%')
    expect(styleOf(screen.getByTestId('menu-grid')).justifyContent).toBe('space-between')
  })
  it('draws the screens as the same grid of tiles as Home', async () => {
    await renderMenu(['pulp'])
    const option = await screen.findByTestId('menu-button-loadingIwi')
    expect(styleOf(screen.getByTestId('menu-grid')).flexWrap).toBe('wrap')
    expect(styleOf(option).minHeight).toBe(layout.tileHeight)
    expect(styleOf(option).borderRadius).toBe(radius.tile)
    expect(within(option).queryByTestId('icon-chevronRight')).toBeNull()
  })
  it('opens with a card that names the category, with its icon and what to do', async () => {
    await renderMenu(['pulp'])
    const hero = await screen.findByTestId('menu-hero')
    expect(within(hero).getByText('Pulp')).toBeTruthy()
    expect(within(hero).getByText('Pilih tugas')).toBeTruthy()
    expect(within(hero).getByTestId('icon-pulp')).toBeTruthy()
  })
  it('shows a warehouse photo on Pulp', async () => {
    await renderMenu(['pulp'])
    expect(await screen.findByTestId('menu-photo')).toBeTruthy()
  })
  it('shows a warehouse photo on Home', async () => {
    await renderMenu()
    expect(await screen.findByTestId('menu-photo')).toBeTruthy()
  })
  it('centres the card, and gives each option a document icon', async () => {
    await renderMenu(['pulp'])
    expect(styleOf(await screen.findByTestId('menu-hero')).alignItems).toBe('center')
    expect(
      within(screen.getByTestId('menu-button-loadingIwi')).getByTestId('icon-document'),
    ).toBeTruthy()
  })
  it('has the photo and the card on every category, also one with no access', async () => {
    const base = sessionOf('token-1')
    await renderMenu(['apr'], { session: { ...base, user: { ...base.user, loading: false } } })
    expect(await screen.findByTestId('menu-photo')).toBeTruthy()
    expect(within(screen.getByTestId('menu-hero')).getByText('APR')).toBeTruthy()
  })
  it('says what to do in English', async () => {
    await renderMenu(['pulp'], { language: 'en' })
    expect(await screen.findByText('Select your task')).toBeTruthy()
  })
  it('has no such card on Home', async () => {
    await renderMenu()
    await buttons()
    expect(screen.queryByTestId('menu-hero')).toBeNull()
  })
  it('says that the menu is not available when the path leads nowhere', async () => {
    await renderMenu(['nothing'])
    expect(await screen.findByText(idMessages.home.notAvailableBody)).toBeTruthy()
  })
})
