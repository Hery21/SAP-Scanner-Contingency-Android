// The answers of the mock API. Every body comes from the contract examples (api/components/examples), so the mock cannot drift from the
// contract. Nothing is checked when this file loads: a contract that lost an example must not stop an app that does not use the mock.
// mockScenarios.test.ts answers every scenario, so a changed contract fails there.
import signInExamples from '../../../api/components/examples/auth.sign-in.json'
import errorExamples from '../../../api/components/examples/errors.json'
import type { MockScenario } from './mockScenarios'

const DAY_MS = 24 * 60 * 60 * 1000

type Source = 'sign-in' | 'errors'

const EXAMPLES: Record<Source, Record<string, unknown>> = {
  'sign-in': signInExamples,
  errors: errorExamples,
}

export type MockReply = {
  status: number
  // The text of the body, as a server would send it. Empty for no body.
  body: string
  // How long the server takes to answer.
  delayMs: number
}

export type ReplyContext = {
  // How long the slow scenario takes.
  slowMs: number
  now: number
  // The token for a sign-in that works.
  token: string
}

// The value of a contract example, or an error that says which example is missing.
function exampleValue(source: Source, name: string): Record<string, unknown> {
  const found = EXAMPLES[source][name]
  const value =
    typeof found === 'object' && found !== null ? (found as { value?: unknown }).value : undefined
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(
      'The API contract has no example "' +
        name +
        '" in the ' +
        source +
        ' examples. Update src/api/mock/mockScenarios.ts.',
    )
  }
  return value as Record<string, unknown>
}

function problemReply(source: Source, name: string): MockReply {
  const value = exampleValue(source, name)
  if (typeof value.status !== 'number') {
    throw new Error(
      'The API contract example "' +
        name +
        '" has no status. Update src/api/mock/mockScenarios.ts.',
    )
  }
  return { status: value.status, body: JSON.stringify(value), delayMs: 0 }
}

function successReply(
  scenario: Extract<MockScenario, { outcome: 'success' }>,
  userName: string,
  context: ReplyContext,
): MockReply {
  const example = exampleValue('sign-in', 'success')
  const user =
    typeof example.user === 'object' && example.user !== null
      ? (example.user as Record<string, unknown>)
      : {}
  const body = {
    ...example,
    accessToken: context.token,
    expiresAt: new Date(context.now + DAY_MS).toISOString(),
    user: {
      ...user,
      userName: userName.toLowerCase(),
      name: scenario.name ?? user.name,
      roles: [...scenario.roles],
      whCode: scenario.whCode ?? user.whCode,
      whLoc: scenario.whLoc ?? user.whLoc,
      loading: scenario.loading ?? user.loading,
      contingencyActive: scenario.contingencyActive ?? user.contingencyActive,
    },
  }
  return {
    status: 200,
    body: JSON.stringify(body),
    delayMs: scenario.slow === true ? context.slowMs : 0,
  }
}

// The shape of the old signInMobile. A client that reads the contract must refuse it.
function legacyReply(): MockReply {
  const body = {
    status: true,
    message: 'Login Success',
    token: 'Bearer legacy-token',
    user: { EmployeeID: 'EMP_LEGACY', UserName: 'legacy', EmployeeName: 'Legacy User' },
    role: 'Operator',
  }
  return { status: 201, body: JSON.stringify(body), delayMs: 0 }
}

function badGatewayReply(): MockReply {
  return { status: 502, body: '<html><body><h1>502 Bad Gateway</h1></body></html>', delayMs: 0 }
}

// The answer to a sign-in. A user name that is not a scenario is a wrong password, as on the mock server.
export function replyForSignIn(
  scenario: MockScenario | undefined,
  userName: string,
  context: ReplyContext,
): MockReply {
  if (scenario === undefined) return problemReply('sign-in', 'invalidCredentials')
  if (scenario.outcome === 'success') return successReply(scenario, userName, context)
  if (scenario.outcome === 'problem') return problemReply(scenario.source, scenario.example)
  if (scenario.outcome === 'badGateway') return badGatewayReply()
  return legacyReply()
}

// The answer to a request whose body is not a sign-in: no user name or no password, or not JSON.
export function validationReply(): MockReply {
  return problemReply('errors', 'validationError')
}
// The body of the 409 that a directory account gets. It is the same as the example in api/paths/auth.forgot-password.yaml.
const PASSWORD_NOT_RESETTABLE_BODY = {
  title: 'Password not resettable',
  status: 409,
  detail: 'The password of this account is kept in the company directory and cannot be reset here.',
  code: 'PASSWORD_NOT_RESETTABLE',
}

// The answer to forgot password. A Keycloak account and a user name that is not known get the same 202 with no body, so that an unknown user name cannot be told
// from a known one. A locked account and a directory account are told so, as the contract says: the user names locked and ldap.
export function replyForForgotPassword(userName: string): MockReply {
  const name = userName.toLowerCase()
  if (name === 'locked') return problemReply('sign-in', 'accountLocked')
  if (name === 'ldap') {
    return { status: 409, body: JSON.stringify(PASSWORD_NOT_RESETTABLE_BODY), delayMs: 0 }
  }
  return { status: 202, body: '', delayMs: 0 }
}
