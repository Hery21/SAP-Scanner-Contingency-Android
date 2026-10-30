import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import type { ApiResult } from '../api/callApi'
import { AuthProvider } from './AuthProvider'
import { credentials, makeWorld, sessionOf, NOW } from './authTestSupport'
import type { SignInPresenter } from './authController'
import type { Session } from './parseSignInResponse'
import { createMemoryAdapter, createSessionStore, type SessionStore } from './sessionStore'
import { useAuth } from './useAuth'

const saved = (): Promise<ApiResult> => Promise.resolve({ ok: true, status: 204, body: undefined })

function Probe() {
  const { status, session, signIn, runWrite } = useAuth()
  return (
    <>
      <Text>{'status:' + status}</Text>
      <Text>{'user:' + (session?.user.userName ?? 'none')}</Text>
      <Pressable onPress={() => void signIn(credentials)}>
        <Text>sign in</Text>
      </Pressable>
      <Pressable onPress={() => void runWrite(saved)}>
        <Text>write</Text>
      </Pressable>
    </>
  )
}

async function storeWith(stored?: Session): Promise<SessionStore> {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  if (stored) await store.save(stored)
  return store
}

describe('AuthProvider and useAuth', () => {
  it('throws an error that names AuthProvider when it is used outside the provider', () => {
    const quiet = jest.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<Probe />)).toThrow('AuthProvider')
    quiet.mockRestore()
  })

  it('shows its children at once, while the stored session is still loading', () => {
    const never: SessionStore = {
      load: () => new Promise<Session | null>(() => undefined),
      save: () => Promise.resolve(true),
      clear: () => Promise.resolve(true),
    }
    render(
      <AuthProvider store={never} deps={makeWorld().deps}>
        <Probe />
      </AuthProvider>,
    )
    expect(screen.getByText('status:unknown')).toBeTruthy()
  })

  it('signs out when nothing is stored', async () => {
    const store = await storeWith()
    render(
      <AuthProvider store={store} deps={makeWorld().deps}>
        <Probe />
      </AuthProvider>,
    )
    expect(await screen.findByText('status:signedOut')).toBeTruthy()
    expect(screen.getByText('user:none')).toBeTruthy()
  })

  it('shows the stored session once it is loaded', async () => {
    const store = await storeWith(sessionOf('token-old'))
    render(
      <AuthProvider store={store} deps={makeWorld().deps}>
        <Probe />
      </AuthProvider>,
    )
    expect(await screen.findByText('status:signedIn')).toBeTruthy()
    expect(screen.getByText('user:operator')).toBeTruthy()
  })

  it('signs in through the hook and updates what is on screen', async () => {
    const store = await storeWith()
    render(
      <AuthProvider store={store} deps={makeWorld().deps}>
        <Probe />
      </AuthProvider>,
    )
    await screen.findByText('status:signedOut')
    fireEvent.press(screen.getByText('sign in'))
    expect(await screen.findByText('status:signedIn')).toBeTruthy()
    expect(await store.load()).toEqual(sessionOf('token-new'))
  })

  it('uses the latest presenter, not the one it was first given', async () => {
    const store = await storeWith()
    const deps = makeWorld().deps
    const first: SignInPresenter = { open: jest.fn(), close: jest.fn() }
    const second: SignInPresenter = { open: jest.fn(), close: jest.fn() }
    const tree = (presenter: SignInPresenter) => (
      <AuthProvider store={store} deps={deps} presenter={presenter}>
        <Probe />
      </AuthProvider>
    )
    const view = render(tree(first))
    await screen.findByText('status:signedOut')
    view.rerender(tree(second))
    fireEvent.press(screen.getByText('write'))
    await waitFor(() => expect(second.open).toHaveBeenCalledTimes(1))
    expect(first.open).not.toHaveBeenCalled()
  })
})
