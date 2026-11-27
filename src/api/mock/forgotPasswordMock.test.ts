import { FORGOT_PASSWORD_PATH, forgotPassword } from '../../auth/authClient'
import { MOCK_BASE_URL, createMockApiDeps } from './mockDeps'
import { createMockFetch } from './mockFetch'
import { MOCK_SCENARIOS } from './mockScenarios'

const noSleep = () => Promise.resolve()
const deps = () => createMockApiDeps({ sleep: noSleep })

// The user names that forgot password does not answer with a 202: a locked account and a directory account are told so, as the contract says.
const TOLD_APART = ['locked', 'ldap']
const LOCKED = { ok: false, error: { code: 'ACCOUNT_LOCKED', status: 403 } }
const DIRECTORY = { ok: false, error: { code: 'PASSWORD_NOT_RESETTABLE', status: 409 } }

function post(body: string | undefined) {
  return createMockFetch()(MOCK_BASE_URL + FORGOT_PASSWORD_PATH, {
    method: 'POST',
    headers: {},
    ...(body === undefined ? {} : { body }),
    signal: new AbortController().signal,
  })
}

describe('the mock API through the real client: forgot password', () => {
  it('has the user names that it tells apart', () => {
    const names = MOCK_SCENARIOS.map((scenario) => scenario.userName)
    for (const name of TOLD_APART) expect(names).toContain(name)
  })

  it('answers 202 for a user name that is well formed', async () => {
    expect(await forgotPassword(deps(), 'operator')).toEqual({ ok: true })
  })

  it('answers every other scenario user name, and an unknown one, in the same way, so that an unknown user name cannot be told from a known one', async () => {
    const names = [
      ...MOCK_SCENARIOS.map((scenario) => scenario.userName).filter(
        (name) => !TOLD_APART.includes(name),
      ),
      'nobody',
      'OPERATOR',
    ]
    for (const name of names) {
      const result = await forgotPassword(deps(), name)
      expect({ name, result }).toEqual({ name, result: { ok: true } })
    }
  })

  it.each(['locked', 'LOCKED'])(
    'tells a locked account, written %s: 403 ACCOUNT_LOCKED',
    async (name) => {
      expect(await forgotPassword(deps(), name)).toEqual(LOCKED)
    },
  )

  it.each(['ldap', 'LDAP'])(
    'tells a directory account, written %s: 409 PASSWORD_NOT_RESETTABLE',
    async (name) => {
      expect(await forgotPassword(deps(), name)).toEqual(DIRECTORY)
    },
  )

  it('takes a user name of 100 characters and refuses one of 101, as the contract says', async () => {
    expect(await forgotPassword(deps(), 'a'.repeat(100))).toEqual({ ok: true })
    expect(await forgotPassword(deps(), 'a'.repeat(101))).toEqual({
      ok: false,
      error: { code: 'VALIDATION_ERROR', status: 400 },
    })
  })

  it('refuses an empty user name as a validation error', async () => {
    expect(await forgotPassword(deps(), '')).toEqual({
      ok: false,
      error: { code: 'VALIDATION_ERROR', status: 400 },
    })
  })

  it.each([[undefined], ['not json'], ['[]'], ['{}'], ['{"userName":5}']])(
    'refuses the body %s as a validation error',
    async (body) => {
      expect((await post(body)).status).toBe(400)
    },
  )

  it('answers 202 with no body', async () => {
    const answer = await post(JSON.stringify({ userName: 'operator' }))
    expect(answer.status).toBe(202)
    expect(await answer.text()).toBe('')
  })

  it('answers a locked account with a body that has the code, and a directory account too', async () => {
    const locked = await post(JSON.stringify({ userName: 'locked' }))
    expect(locked.status).toBe(403)
    expect(JSON.parse(await locked.text()).code).toBe('ACCOUNT_LOCKED')
    const directory = await post(JSON.stringify({ userName: 'ldap' }))
    expect(directory.status).toBe(409)
    expect(JSON.parse(await directory.text()).code).toBe('PASSWORD_NOT_RESETTABLE')
  })
})
