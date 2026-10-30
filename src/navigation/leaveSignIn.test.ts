import { leaveSignIn } from './leaveSignIn'

function fakeRouter(canGoBack: boolean) {
  return { canGoBack: jest.fn(() => canGoBack), back: jest.fn(), replace: jest.fn() }
}

describe('leaveSignIn', () => {
  it('goes back to the screen below when there is one', () => {
    const router = fakeRouter(true)
    leaveSignIn(router)
    expect(router.back).toHaveBeenCalledTimes(1)
    expect(router.replace).not.toHaveBeenCalled()
  })
  it('goes to the home page when there is no screen below, such as when the app was opened on the sign-in route', () => {
    const router = fakeRouter(false)
    leaveSignIn(router)
    expect(router.replace).toHaveBeenCalledWith('/')
    expect(router.back).not.toHaveBeenCalled()
  })
  it('does not throw when the router cannot navigate, because the screen may already be gone', () => {
    const router = {
      canGoBack: jest.fn(() => true),
      back: jest.fn(() => {
        throw new Error('The router is gone.')
      }),
      replace: jest.fn(),
    }
    expect(() => leaveSignIn(router)).not.toThrow()
  })
})
