import signInExamples from '../../../api/components/examples/auth.sign-in.json'
import errorExamples from '../../../api/components/examples/errors.json'
import { SIGN_IN_PATH, SIGN_OUT_PATH, signIn } from '../../auth/authClient'
import { callApi } from '../callApi'
import { createMockFetch } from './mockFetch'
import { MOCK_BASE_URL, createMockApiDeps } from './mockDeps'
import { MOCK_SCENARIOS } from './mockScenarios'

const NOW = Date.parse('2026-11-16T00:00:00.000Z')
const DAY_MS = 24 * 60 * 60 * 1000
const PASSWORD = 'S3cret-pass-for-tests'
const noSleep = () => Promise.resolve()

type Problem = { status: number; code: string }

// The error that the contract gives for an example, read from the same JSON that the mock reads.
function problemOf(source: 'sign-in' | 'errors', name: string): Problem {
  const examples = (source === 'sign-in' ? signInExamples : errorExamples) as unknown as Record<
    string,
    { value: Problem } | undefined
  >
  const found = examples[name]
  if (found === undefined) throw new Error('The contract has no example ' + name)
  return found.value
}

function deps(options: { slowMs?: number; timeoutMs?: number } = {}) {
  return createMockApiDeps({ now: () => NOW, sleep: noSleep, ...options })
}

async function signInAs(
  userName: string,
  password = PASSWORD,
  options: { slowMs?: number; timeoutMs?: number } = {},
) {
  return signIn(deps(options), { userName, password }, {})
}

function sessionOf(outcome: Awaited<ReturnType<typeof signInAs>>) {
  if (!outcome.ok) throw new Error('Expected a session, got ' + outcome.error.code)
  return outcome.session
}

describe('the mock API through the real client: a sign-in that works', () => {
  it('gives the operator a session, with a token, one day to live and the role Operator', async () => {
    const session = sessionOf(await signInAs('operator'))
    expect(session.user.userName).toBe('operator')
    expect(session.user.roles).toEqual(['Operator'])
    expect(session.accessToken.startsWith('mock-access-token-')).toBe(true)
    expect(session.expiresAt).toBe(new Date(NOW + DAY_MS).toISOString())
  })
  it('gives the administrator his own name and both roles', async () => {
    const session = sessionOf(await signInAs('admin'))
    expect(session.user.name).toBe('Example Administrator')
    expect(session.user.roles).toEqual(['Administrator', 'Operator'])
  })
  it('gives a user with no roles an empty list', async () => {
    expect(sessionOf(await signInAs('noroles')).user.roles).toEqual([])
  })
  it('reads the user name in any letter case and gives it back in lower case', async () => {
    expect(sessionOf(await signInAs('Operator')).user.userName).toBe('operator')
  })
  it('does not look at the password beyond its being there', async () => {
    expect(sessionOf(await signInAs('operator', 'anything at all')).user.userName).toBe('operator')
  })
  it('gives every sign-in a token of its own', async () => {
    const shared = deps()
    const first = sessionOf(await signIn(shared, { userName: 'operator', password: PASSWORD }, {}))
    const second = sessionOf(await signIn(shared, { userName: 'operator', password: PASSWORD }, {}))
    expect(first.accessToken).not.toBe(second.accessToken)
  })
})

describe('the mock API through the real client: a sign-in that is refused', () => {
  const problemNames = MOCK_SCENARIOS.flatMap((scenario) =>
    scenario.outcome === 'problem' ? [scenario.userName] : [],
  )
  it('has refusals to check', () => {
    expect(problemNames.length).toBeGreaterThan(0)
  })
  it.each(problemNames)(
    'answers %s with the error of the contract example, and nothing else',
    async (name) => {
      const scenario = MOCK_SCENARIOS.find((candidate) => candidate.userName === name)
      if (scenario === undefined || scenario.outcome !== 'problem')
        throw new Error('Not a refusal: ' + name)
      const expected = problemOf(scenario.source, scenario.example)
      expect(await signInAs(name)).toEqual({
        ok: false,
        error: { code: expected.code, status: expected.status },
      })
    },
  )
  it('refuses a user name that it does not know as a wrong password, which is what the server does', async () => {
    const expected = problemOf('sign-in', 'invalidCredentials')
    expect(await signInAs('nobody')).toEqual({
      ok: false,
      error: { code: expected.code, status: expected.status },
    })
  })
  it('refuses an empty user name and an empty password as a validation error', async () => {
    const expected = problemOf('errors', 'validationError')
    const answer = { ok: false, error: { code: expected.code, status: expected.status } }
    expect(await signInAs('', PASSWORD)).toEqual(answer)
    expect(await signInAs('operator', '')).toEqual(answer)
  })
  it('does not understand an answer that is not the contract: the old sign-in shape and a proxy page', async () => {
    const legacy = await signInAs('legacy')
    expect(legacy.ok).toBe(false)
    if (!legacy.ok) expect(legacy.error.code).toBe('UNEXPECTED_RESPONSE')
    expect(await signInAs('badgateway')).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_RESPONSE', status: 502 },
    })
  })
})

describe('the mock API through the real client: a slow server', () => {
  it('answers in the end when the client waits long enough', async () => {
    expect(
      sessionOf(await signInAs('slow', PASSWORD, { slowMs: 15, timeoutMs: 1000 })).user.userName,
    ).toBe('slow')
  })
  it('is given up on by the client, after its retries, when the client does not wait that long', async () => {
    expect(await signInAs('slow', PASSWORD, { slowMs: 300, timeoutMs: 20 })).toEqual({
      ok: false,
      error: { code: 'TIMEOUT', status: null },
    })
  })
  it('is not slow for the other users', async () => {
    expect(
      sessionOf(await signInAs('operator', PASSWORD, { slowMs: 300, timeoutMs: 20 })).user.userName,
    ).toBe('operator')
  })
})

describe('the mock API through the real client: everything else', () => {
  it('has an address that is always fine, so that the client never says that the server address is not set', () => {
    const result = deps().readBaseUrl()
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.baseUrl).toBe(MOCK_BASE_URL)
  })
  it('signs out with no content', async () => {
    expect(
      await callApi(deps(), {
        method: 'POST',
        path: SIGN_OUT_PATH,
        accessToken: 'mock-access-token-1',
      }),
    ).toEqual({
      ok: true,
      status: 204,
      body: undefined,
    })
  })
  it('does not know another path, and the client reports that as an answer that it does not understand', async () => {
    expect(await callApi(deps(), { method: 'GET', path: '/api/v1/nothing' })).toEqual({
      ok: false,
      error: { code: 'UNEXPECTED_RESPONSE', status: 404 },
    })
  })
  it('refuses a body that is not JSON as a validation error', async () => {
    const expected = problemOf('errors', 'validationError')
    const answer = await createMockFetch({ now: () => NOW })(MOCK_BASE_URL + SIGN_IN_PATH, {
      method: 'POST',
      headers: {},
      body: 'not json',
      signal: new AbortController().signal,
    })
    expect(answer.status).toBe(expected.status)
  })
  it('refuses a body that is not an object as a validation error', async () => {
    const expected = problemOf('errors', 'validationError')
    const answer = await createMockFetch({ now: () => NOW })(MOCK_BASE_URL + SIGN_IN_PATH, {
      method: 'POST',
      headers: {},
      body: '[]',
      signal: new AbortController().signal,
    })
    expect(answer.status).toBe(expected.status)
  })
})

describe('the mock API: no timer is left behind', () => {
  afterEach(() => {
    jest.useRealTimers()
  })
  it('stops waiting when the client gives up, and leaves no timer', async () => {
    jest.useFakeTimers()
    const controller = new AbortController()
    const call = createMockFetch({ now: () => NOW, slowMs: 1000 })(MOCK_BASE_URL + SIGN_IN_PATH, {
      method: 'POST',
      headers: {},
      body: JSON.stringify({ userName: 'slow', password: PASSWORD }),
      signal: controller.signal,
    })
    const outcome = call.then(
      () => 'answered',
      () => 'given up',
    )
    expect(jest.getTimerCount()).toBe(1)
    controller.abort()
    expect(await outcome).toBe('given up')
    expect(jest.getTimerCount()).toBe(0)
  })
  it('gives up at once when the client had already given up', async () => {
    const controller = new AbortController()
    controller.abort()
    const call = createMockFetch({ now: () => NOW, slowMs: 1000 })(MOCK_BASE_URL + SIGN_IN_PATH, {
      method: 'POST',
      headers: {},
      body: JSON.stringify({ userName: 'slow', password: PASSWORD }),
      signal: controller.signal,
    })
    expect(
      await call.then(
        () => 'answered',
        () => 'given up',
      ),
    ).toBe('given up')
  })
})
