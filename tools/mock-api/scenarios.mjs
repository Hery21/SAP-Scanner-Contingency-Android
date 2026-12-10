// The scenarios of the mock API and the answers they give. Every body comes from the contract examples
// (api/components/examples), so the mock cannot drift from the contract. Nothing here is real security.
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DAY_MS = 24 * 60 * 60 * 1000
const JSON_TYPE = 'application/json; charset=utf-8'
const PROBLEM_TYPE = 'application/problem+json; charset=utf-8'
const EXAMPLES_DIR = fileURLToPath(new URL('../../api/components/examples/', import.meta.url))

const EXAMPLE_FILES = {
  'sign-in': JSON.parse(readFileSync(join(EXAMPLES_DIR, 'auth.sign-in.json'), 'utf8')),
  errors: JSON.parse(readFileSync(join(EXAMPLES_DIR, 'errors.json'), 'utf8')),
}

function exampleValue(source, name) {
  const found = EXAMPLE_FILES[source]?.[name]
  if (!found) {
    throw new Error(
      'The API contract has no example "' +
        name +
        '" in the ' +
        source +
        ' examples. ' +
        'Update tools/mock-api/scenarios.mjs.',
    )
  }
  return found.value
}

// The user name picks the scenario. The password is only checked for being present.
export const SCENARIOS = [
  { userName: 'operator', outcome: 'success', roles: ['Operator'] },
  {
    userName: 'admin',
    outcome: 'success',
    name: 'Example Administrator',
    roles: ['Administrator', 'Operator'],
  },
  { userName: 'noroles', outcome: 'success', roles: [] },
  { userName: 'ldap', outcome: 'success', roles: ['Operator'] },
  { userName: 'otherwh', outcome: 'success', roles: ['Operator'], whCode: 'B02', whLoc: 'L09' },
  { userName: 'apr', outcome: 'success', roles: ['Operator'], whCode: 'A04', whLoc: 'L04' },
  { userName: 'ihp', outcome: 'success', roles: ['Operator'], whCode: 'A05', whLoc: 'L05' },
  { userName: 'apy', outcome: 'success', roles: ['Operator'], whCode: 'A06', whLoc: 'L06' },
  { userName: 'nocontingency', outcome: 'success', roles: ['Operator'], contingencyActive: false },
  { userName: 'noloading', outcome: 'success', roles: ['Operator'], loading: false },
  { userName: 'slow', outcome: 'success', roles: ['Operator'], slow: true },
  { userName: 'invalid', outcome: 'problem', source: 'sign-in', example: 'invalidCredentials' },
  { userName: 'locked', outcome: 'problem', source: 'sign-in', example: 'accountLocked' },
  { userName: 'inactive', outcome: 'problem', source: 'sign-in', example: 'accountInactive' },
  { userName: 'deactivated', outcome: 'problem', source: 'sign-in', example: 'accountDeactivated' },
  { userName: 'newuser', outcome: 'problem', source: 'sign-in', example: 'passwordSetupRequired' },
  { userName: 'webonly', outcome: 'problem', source: 'sign-in', example: 'deviceNotAllowed' },
  {
    userName: 'directory',
    outcome: 'problem',
    source: 'sign-in',
    example: 'authProviderUnavailable',
  },
  { userName: 'broken', outcome: 'problem', source: 'errors', example: 'internalError' },
  { userName: 'badgateway', outcome: 'badGateway' },
  { userName: 'legacy', outcome: 'legacy' },
]

// Fail at start-up, not in the middle of a request, if the contract no longer has an example that a scenario uses.
exampleValue('sign-in', 'success')
for (const scenario of SCENARIOS) {
  if (scenario.outcome === 'problem') exampleValue(scenario.source, scenario.example)
}

export function findScenario(userName) {
  return SCENARIOS.find((scenario) => scenario.userName === userName.toLowerCase())
}

export function describeScenario(scenario) {
  const view = { userName: scenario.userName, outcome: scenario.outcome }
  if (scenario.outcome === 'problem') {
    const problem = exampleValue(scenario.source, scenario.example)
    return {
      ...view,
      source: scenario.source,
      example: scenario.example,
      status: problem.status,
      code: problem.code,
    }
  }
  if (scenario.outcome === 'success') {
    return { ...view, roles: scenario.roles, slow: scenario.slow === true }
  }
  return view
}

function problemReply(source, name, detail) {
  const value = exampleValue(source, name)
  const body = detail ? { ...value, detail } : value
  return { status: value.status, contentType: PROBLEM_TYPE, body: JSON.stringify(body), delayMs: 0 }
}

export function validationReply(detail) {
  return problemReply('errors', 'validationError', detail)
}

export function unknownUserReply() {
  return problemReply('sign-in', 'invalidCredentials')
}

function successReply(scenario, userName, slowMs, now) {
  const example = exampleValue('sign-in', 'success')
  const body = {
    ...example,
    accessToken: 'mock-access-token-' + randomUUID(),
    expiresAt: new Date(now.getTime() + DAY_MS).toISOString(),
    user: {
      ...example.user,
      userName: userName.toLowerCase(),
      name: scenario.name ?? example.user.name,
      roles: scenario.roles,
      whCode: scenario.whCode ?? example.user.whCode,
      whLoc: scenario.whLoc ?? example.user.whLoc,
      loading: scenario.loading ?? example.user.loading,
      contingencyActive: scenario.contingencyActive ?? example.user.contingencyActive,
    },
  }
  return {
    status: 200,
    contentType: JSON_TYPE,
    body: JSON.stringify(body),
    delayMs: scenario.slow ? slowMs : 0,
  }
}

// The shape of the old signInMobile. A client that reads the contract must refuse it.
function legacyReply() {
  const body = {
    status: true,
    message: 'Login Success',
    token: 'Bearer legacy-token',
    user: { EmployeeID: 'EMP_LEGACY', UserName: 'legacy', EmployeeName: 'Legacy User' },
    role: 'Operator',
  }
  return { status: 201, contentType: JSON_TYPE, body: JSON.stringify(body), delayMs: 0 }
}

function badGatewayReply() {
  return {
    status: 502,
    contentType: 'text/html; charset=utf-8',
    body: '<html><body><h1>502 Bad Gateway</h1></body></html>',
    delayMs: 0,
  }
}

export function buildSignInReply(scenario, userName, slowMs, now = new Date()) {
  if (scenario.outcome === 'success') return successReply(scenario, userName, slowMs, now)
  if (scenario.outcome === 'problem') return problemReply(scenario.source, scenario.example)
  if (scenario.outcome === 'badGateway') return badGatewayReply()
  return legacyReply()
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
export function forgotPasswordReply(name) {
  const lower = name.toLowerCase()
  if (lower === 'locked') return problemReply('sign-in', 'accountLocked')
  if (lower === 'ldap') {
    return {
      status: 409,
      contentType: PROBLEM_TYPE,
      body: JSON.stringify(PASSWORD_NOT_RESETTABLE_BODY),
      delayMs: 0,
    }
  }
  return { status: 202, contentType: undefined, body: '', delayMs: 0 }
}
