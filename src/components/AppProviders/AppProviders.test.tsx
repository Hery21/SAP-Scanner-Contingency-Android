import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import { Pressable, Text } from 'react-native'
import type { ApiResult } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { useI18n } from '../../i18n/useI18n'
import { SIGN_IN_PATH } from '../../navigation/signInRoute'
import { AppProviders } from './AppProviders'

const mockRouter = { push: jest.fn(), back: jest.fn() }

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/',
}))

// The real session store is used, over a native store that holds nothing.
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(() => Promise.resolve(null)),
  setItemAsync: jest.fn(() => Promise.resolve()),
  deleteItemAsync: jest.fn(() => Promise.resolve()),
}))

const nothingToSend = (): Promise<ApiResult> =>
  Promise.resolve({ ok: true, status: 204, body: undefined })

function Probe() {
  const { status, runWrite } = useAuth()
  const { language } = useI18n()
  return (
    <>
      <Text>{'status:' + status}</Text>
      <Text>{'language:' + language}</Text>
      <Pressable onPress={() => void runWrite(nothingToSend)}>
        <Text>write</Text>
      </Pressable>
    </>
  )
}

beforeEach(() => {
  mockRouter.push.mockClear()
  mockRouter.back.mockClear()
})

describe('AppProviders', () => {
  it('gives the children the texts, starting in Indonesian, and the auth state, restored from the store', async () => {
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    )
    expect(screen.getByText('language:id')).toBeTruthy()
    expect(await screen.findByText('status:signedOut')).toBeTruthy()
  })
  it('opens the sign-in route through the router when a write needs a sign-in', async () => {
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    )
    await screen.findByText('status:signedOut')
    fireEvent.press(screen.getByText('write'))
    await waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith(SIGN_IN_PATH))
    expect(mockRouter.push).toHaveBeenCalledTimes(1)
  })
})
