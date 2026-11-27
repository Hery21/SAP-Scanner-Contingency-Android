import { FORGOT_PASSWORD_PATH } from './authClient'
import { createAuthController } from './authController'
import { NOW, credentials, makeWorld, type Routes } from './authTestSupport'
import { createMemoryAdapter, createSessionStore } from './sessionStore'

const directoryAccount = {
  title: 'Password not resettable',
  status: 409,
  detail: 'The password of this account is kept in the company directory and cannot be reset here.',
  code: 'PASSWORD_NOT_RESETTABLE',
}
const unavailable = {
  title: 'Unavailable',
  status: 503,
  detail: 'The directory service did not answer in time.',
  code: 'AUTH_PROVIDER_UNAVAILABLE',
}

function setup(routes?: Routes) {
  const world = makeWorld(routes)
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const controller = createAuthController({ store, deps: world.deps, now: () => NOW })
  return { world, store, controller }
}

describe('the auth controller: forgot password', () => {
  it('calls the path of the contract with the user name, sends no token, and answers ok for a 202', async () => {
    const { world, controller } = setup()
    expect(await controller.forgotPassword('operator')).toEqual({ ok: true })
    expect(world.seen.forgotPassword).toHaveLength(1)
    const call = world.seen.forgotPassword[0]
    expect(call?.url.endsWith(FORGOT_PASSWORD_PATH)).toBe(true)
    expect(call?.method).toBe('POST')
    expect(JSON.parse(call?.body ?? '{}')).toEqual({ userName: 'operator' })
    expect(call?.headers.Authorization).toBeUndefined()
  })

  it('reports a directory account as PASSWORD_NOT_RESETTABLE, in one call', async () => {
    const { world, controller } = setup({
      forgotPassword: [{ status: 409, body: directoryAccount }],
    })
    expect(await controller.forgotPassword('operator')).toEqual({
      ok: false,
      error: { code: 'PASSWORD_NOT_RESETTABLE', status: 409 },
    })
    expect(world.seen.forgotPassword).toHaveLength(1)
  })

  it('changes no state: nobody is signed in by it, and nothing is stored', async () => {
    const { controller, store } = setup()
    await controller.restore()
    const before = controller.getState()
    await controller.forgotPassword('operator')
    expect(controller.getState()).toEqual(before)
    expect(await store.load()).toBeNull()
  })

  it('leaves a session that is signed in as it is, and still sends no token', async () => {
    const { world, controller } = setup()
    await controller.signIn(credentials)
    const before = controller.getState()
    expect(before.status).toBe('signedIn')
    await controller.forgotPassword('someone-else')
    expect(controller.getState()).toEqual(before)
    expect(world.seen.forgotPassword[0]?.headers.Authorization).toBeUndefined()
  })

  it('tells onRetry about each retry', async () => {
    const { controller } = setup({
      forgotPassword: [{ status: 503, body: unavailable }, { status: 202 }],
    })
    const onRetry = jest.fn()
    expect(await controller.forgotPassword('operator', { onRetry })).toEqual({ ok: true })
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
