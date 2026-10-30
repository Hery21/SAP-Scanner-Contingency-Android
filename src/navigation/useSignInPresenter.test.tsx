import { renderHook } from '@testing-library/react-native'
import { flush } from '../auth/authTestSupport'
import { SIGN_IN_PATH } from './signInRoute'
import { useSignInPresenter } from './useSignInPresenter'

const mockRouter = { push: jest.fn(), back: jest.fn() }
let mockPathname = '/'

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  usePathname: () => mockPathname,
}))

beforeEach(() => {
  mockRouter.push.mockClear()
  mockRouter.back.mockClear()
  mockPathname = '/'
})

describe('useSignInPresenter', () => {
  it('opens the sign-in route through the router', () => {
    const { result } = renderHook(() => useSignInPresenter())
    result.current.open()
    expect(mockRouter.push).toHaveBeenCalledTimes(1)
    expect(mockRouter.push).toHaveBeenCalledWith(SIGN_IN_PATH)
  })
  it('gives the same presenter on every render', () => {
    const { result, rerender } = renderHook(() => useSignInPresenter())
    const first = result.current
    rerender({})
    expect(result.current).toBe(first)
  })
  it('opens nothing when the router says that the sign-in route is already showing', () => {
    const { result, rerender } = renderHook(() => useSignInPresenter())
    mockPathname = SIGN_IN_PATH
    rerender({})
    result.current.open()
    expect(mockRouter.push).not.toHaveBeenCalled()
  })
  it('goes back, and settles when the router says that the sign-in route has left', async () => {
    mockPathname = SIGN_IN_PATH
    const { result, rerender } = renderHook(() => useSignInPresenter())
    let settled = false
    const closing = Promise.resolve(result.current.close()).then(() => {
      settled = true
    })
    expect(mockRouter.back).toHaveBeenCalledTimes(1)
    await flush()
    expect(settled).toBe(false)
    mockPathname = '/'
    rerender({})
    await closing
    expect(settled).toBe(true)
  })
})
