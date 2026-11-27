import { FORGOT_PASSWORD_PATH, forgotPassword } from '../../auth/authClient'
import { MOCK_BASE_URL, createMockApiDeps } from './mockDeps'
import { createMockFetch } from './mockFetch'
import { MOCK_SCENARIOS } from './mockScenarios'

const noSleep = () => Promise.resolve()
const deps = () => createMockApiDeps({ sleep: noSleep })

function post(body: string | undefined) {
  return createMockFetch()(MOCK_BASE_URL + FORGOT_PASSWORD_PATH, {
    method: 'POST',
    headers: {},
    ...(body === undefined ? {} : { body }),
    signal: new AbortController().signal,
  })
}

describe('the mock API through the real client: forgot password', () => {
  it('answers 202 for a user name that is well formed', async () => {
    expect(await forgotPassword(deps(), 'operator')).toEqual({ ok: true })
  })

  it('answers every kind of user name the same, so that it never tells which accounts exist', async () => {
    const names = [...MOCK_SCENARIOS.map((scenario) => scenario.userName), 'nobody', 'OPERATOR']
    for (const name of names) {
      const result = await forgotPassword(deps(), name)
      expect({ name, result }).toEqual({ name, result: { ok: true } })
    }
  })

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
})
