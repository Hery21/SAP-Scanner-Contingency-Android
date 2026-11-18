import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld, sessionOf } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { layout } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { UserMenuButton } from './UserMenuButton'

function renderMenu(showDevTools = false, roles?: string[]) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const base = sessionOf('token-1')
  void store.save(roles === undefined ? base : { ...base, user: { ...base.user, roles } })
  render(
    <Themed>
      <I18nProvider>
        <AuthProvider store={store} deps={makeWorld().deps} now={() => NOW}>
          <UserMenuButton showDevTools={showDevTools} />
        </AuthProvider>
      </I18nProvider>
    </Themed>,
  )
  return store
}

const open = async () =>
  fireEvent.press(await screen.findByRole('button', { name: idMessages.home.account }))

describe('UserMenuButton', () => {
  it('is a person button that is at least as big as the smallest touch target', async () => {
    renderMenu()
    const style = styleOf(await screen.findByTestId('user-menu-button'))
    expect(style.minWidth).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(style.minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
  it('shows nobody until it is opened', async () => {
    renderMenu()
    await screen.findByTestId('user-menu-button')
    expect(screen.queryByText('Example Operator')).toBeNull()
  })
  it('opens a menu with the name of the user and Sign out', async () => {
    renderMenu()
    await open()
    expect(screen.getByText('Example Operator')).toBeTruthy()
    expect(screen.getByRole('button', { name: idMessages.home.signOut })).toBeTruthy()
  })
  it('signs the user out and closes the menu', async () => {
    const store = renderMenu()
    await open()
    fireEvent.press(screen.getByRole('button', { name: idMessages.home.signOut }))
    await waitFor(async () => expect(await store.load()).toBeNull())
    expect(screen.queryByText('Example Operator')).toBeNull()
  })
  it('closes when the area outside the menu is pressed', async () => {
    renderMenu()
    await open()
    fireEvent.press(screen.getByTestId('user-menu-backdrop'))
    expect(screen.queryByText('Example Operator')).toBeNull()
  })
  it('says which API this build uses, to a system administrator of a development build', async () => {
    renderMenu(true, ['Administrator'])
    await open()
    expect(screen.getByTestId('user-menu-dev-api')).toBeTruthy()
  })
  it('says nothing about the API to an operator, or in a release build', async () => {
    renderMenu(true, ['Operator'])
    await open()
    expect(screen.queryByTestId('user-menu-dev-api')).toBeNull()
  })
  it('says nothing about the API to an administrator of a release build', async () => {
    renderMenu(false, ['Administrator'])
    await open()
    expect(screen.queryByTestId('user-menu-dev-api')).toBeNull()
  })
})
