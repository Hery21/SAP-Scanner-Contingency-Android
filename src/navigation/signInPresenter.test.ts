import { flush } from '../auth/authTestSupport'
import { SETTLE_TIMEOUT_MS, createPathStore, createSignInPresenter } from './signInPresenter'
import { SIGN_IN_PATH } from './signInRoute'

type Options = { path?: string; back?: () => void }

// The path changes only when a test says so, as the router would tell it after the screen has changed.
function setup(options: Options = {}) {
  const paths = createPathStore(options.path ?? '/')
  const push = jest.fn()
  const back = jest.fn(options.back ?? (() => undefined))
  const presenter = createSignInPresenter({ paths, push, back })
  return { presenter, paths, push, back }
}

afterEach(() => {
  jest.useRealTimers()
})

describe('path store', () => {
  it('holds the path it was given, and the one it was set to', () => {
    const paths = createPathStore('/')
    expect(paths.get()).toBe('/')
    paths.set('/sign-in')
    expect(paths.get()).toBe('/sign-in')
  })
  it('tells a listener about a change, and not about the same path again', () => {
    const paths = createPathStore('/')
    const listener = jest.fn()
    paths.subscribe(listener)
    paths.set('/sign-in')
    paths.set('/sign-in')
    expect(listener).toHaveBeenCalledTimes(1)
  })
  it('stops telling a listener that has unsubscribed', () => {
    const paths = createPathStore('/')
    const listener = jest.fn()
    const unsubscribe = paths.subscribe(listener)
    unsubscribe()
    paths.set('/sign-in')
    expect(listener).not.toHaveBeenCalled()
  })
})

describe('sign-in presenter: open', () => {
  it('pushes the sign-in route when another screen is showing', () => {
    const { presenter, push } = setup()
    presenter.open()
    expect(push).toHaveBeenCalledTimes(1)
    expect(push).toHaveBeenCalledWith(SIGN_IN_PATH)
  })
  it('pushes nothing when the sign-in route is already showing', () => {
    const { presenter, push } = setup({ path: SIGN_IN_PATH })
    presenter.open()
    expect(push).not.toHaveBeenCalled()
  })
})

describe('sign-in presenter: close', () => {
  it('goes back, and settles when the screen below is showing', async () => {
    const { presenter, paths, back } = setup({ path: SIGN_IN_PATH })
    let settled = false
    const closing = Promise.resolve(presenter.close()).then(() => {
      settled = true
    })
    expect(back).toHaveBeenCalledTimes(1)
    await flush()
    expect(settled).toBe(false)
    paths.set('/')
    await closing
    expect(settled).toBe(true)
  })
  it('goes back only if the sign-in route is still showing: otherwise it settles at once and does not go back', async () => {
    const { presenter, back } = setup({ path: '/' })
    await presenter.close()
    expect(back).not.toHaveBeenCalled()
  })
  it('goes back once when it is closed twice at the same time, and both calls get the same answer', async () => {
    const { presenter, paths, back } = setup({ path: SIGN_IN_PATH })
    const first = presenter.close()
    const second = presenter.close()
    expect(second).toBe(first)
    expect(back).toHaveBeenCalledTimes(1)
    paths.set('/')
    await first
  })
  it('does not go back again when it is closed after it has closed', async () => {
    const { presenter, paths, back } = setup({ path: SIGN_IN_PATH })
    const closing = presenter.close()
    paths.set('/')
    await closing
    await presenter.close()
    expect(back).toHaveBeenCalledTimes(1)
  })
  it('can open and close again', async () => {
    const { presenter, paths, push, back } = setup()
    presenter.open()
    paths.set(SIGN_IN_PATH)
    const first = presenter.close()
    paths.set('/')
    await first
    presenter.open()
    expect(push).toHaveBeenCalledTimes(2)
    paths.set(SIGN_IN_PATH)
    const second = presenter.close()
    expect(back).toHaveBeenCalledTimes(2)
    paths.set('/')
    await second
  })
  it('stops waiting after the timeout, so that a write is never held for ever, and leaves no timer behind', async () => {
    jest.useFakeTimers()
    const { presenter } = setup({ path: SIGN_IN_PATH })
    let settled = false
    const closing = Promise.resolve(presenter.close()).then(() => {
      settled = true
    })
    jest.advanceTimersByTime(SETTLE_TIMEOUT_MS - 1)
    await Promise.resolve()
    expect(settled).toBe(false)
    jest.advanceTimersByTime(1)
    await closing
    expect(settled).toBe(true)
    expect(jest.getTimerCount()).toBe(0)
  })
  it('leaves no timer behind when the screen has left in time', async () => {
    jest.useFakeTimers()
    const { presenter, paths } = setup({ path: SIGN_IN_PATH })
    const closing = presenter.close()
    expect(jest.getTimerCount()).toBe(1)
    paths.set('/')
    await closing
    expect(jest.getTimerCount()).toBe(0)
  })
  it('settles, and does not throw, when the router cannot go back', async () => {
    jest.useFakeTimers()
    const { presenter } = setup({
      path: SIGN_IN_PATH,
      back: () => {
        throw new Error('The router is gone.')
      },
    })
    await expect(Promise.resolve(presenter.close())).resolves.toBeUndefined()
    expect(jest.getTimerCount()).toBe(0)
  })
})
