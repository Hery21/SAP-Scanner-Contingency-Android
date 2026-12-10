import signInExamples from '../../api/components/examples/auth.sign-in.json'
import errorExamples from '../../api/components/examples/errors.json'
import { parseSignInResponse } from './parseSignInResponse'

type ContractExample = { summary: string; value: unknown }
type Body = Record<string, unknown>
type Problem = { status: number; code: string }

const signIn: Record<string, ContractExample> = signInExamples
const errors: Record<string, ContractExample> = errorExamples

function exampleValue(all: Record<string, ContractExample>, name: string): unknown {
  const found = all[name]
  if (!found) throw new Error('The contract has no example named ' + name)
  return found.value
}

function isProblem(value: unknown): value is Problem {
  if (typeof value !== 'object' || value === null) return false
  const { status, code } = value as Body
  return typeof status === 'number' && typeof code === 'string'
}

// Every example in the file that is an error body: the app must understand all of them.
function problemCases(all: Record<string, ContractExample>): [string, Problem][] {
  return Object.entries(all).flatMap(([name, example]): [string, Problem][] =>
    isProblem(example.value) ? [[name, example.value]] : [],
  )
}

const validBody = exampleValue(signIn, 'success')

function copyOfValidBody(): Body {
  return JSON.parse(JSON.stringify(validBody)) as Body
}

function userOf(body: Body): Body {
  return body.user as Body
}

function unexpected(status: number) {
  return { ok: false, error: { code: 'UNEXPECTED_RESPONSE', status } }
}

describe('parseSignInResponse: a successful sign-in', () => {
  it('turns the contract success example into a session', () => {
    const body = copyOfValidBody()
    expect(parseSignInResponse(200, body)).toEqual({
      ok: true,
      session: { accessToken: body.accessToken, expiresAt: body.expiresAt, user: body.user },
    })
  })

  it('accepts any 2xx status', () => {
    expect(parseSignInResponse(201, validBody).ok).toBe(true)
  })

  it('keeps only the fields of the session and ignores unknown ones', () => {
    const body = copyOfValidBody()
    body.somethingNew = 'ignored'
    userOf(body).password = 'must-not-be-copied'
    const result = parseSignInResponse(200, body)
    if (!result.ok) throw new Error('expected a session')
    expect(Object.keys(result.session).sort()).toEqual(['accessToken', 'expiresAt', 'user'])
    expect(Object.keys(result.session.user).sort()).toEqual([
      'contingencyActive',
      'employeeId',
      'loading',
      'name',
      'roles',
      'userName',
      'whCode',
      'whLoc',
    ])
    expect(JSON.stringify(result)).not.toContain('must-not-be-copied')
  })

  it('accepts a user with no roles', () => {
    const body = copyOfValidBody()
    userOf(body).roles = []
    const result = parseSignInResponse(200, body)
    expect(result.ok).toBe(true)
  })
})

describe('parseSignInResponse: a success body that breaks the contract', () => {
  const missing: [string, (body: Body) => void][] = [
    ['accessToken', (body) => delete body.accessToken],
    ['tokenType', (body) => delete body.tokenType],
    ['expiresAt', (body) => delete body.expiresAt],
    ['user', (body) => delete body.user],
    ['user.employeeId', (body) => delete userOf(body).employeeId],
    ['user.userName', (body) => delete userOf(body).userName],
    ['user.name', (body) => delete userOf(body).name],
    ['user.roles', (body) => delete userOf(body).roles],
  ]

  it.each(missing)('rejects a body without %s', (_field, change) => {
    const body = copyOfValidBody()
    change(body)
    expect(parseSignInResponse(200, body)).toEqual(unexpected(200))
  })

  const wrong: [string, (body: Body) => void][] = [
    ['an empty access token', (body) => void (body.accessToken = '')],
    ['a token type other than Bearer', (body) => void (body.tokenType = 'Basic')],
    ['an expiry that is not a date', (body) => void (body.expiresAt = 'tomorrow')],
    ['an expiry without a time zone', (body) => void (body.expiresAt = '2026-10-30T09:00:00')],
    ['a number as the expiry', (body) => void (body.expiresAt = 1793350000)],
    ['a null user', (body) => void (body.user = null)],
    ['an array as the user', (body) => void (body.user = [])],
    ['roles as a single string', (body) => void (userOf(body).roles = 'Operator')],
    ['a role that is not a string', (body) => void (userOf(body).roles = ['Operator', 1])],
    ['an empty employee id', (body) => void (userOf(body).employeeId = '')],
  ]

  it.each(wrong)('rejects %s', (_what, change) => {
    const body = copyOfValidBody()
    change(body)
    expect(parseSignInResponse(200, body)).toEqual(unexpected(200))
  })

  it.each([null, undefined, 'OK', 42, [], '<html>Bad gateway</html>'])(
    'rejects the body %p',
    (body) => {
      expect(parseSignInResponse(200, body)).toEqual(unexpected(200))
    },
  )

  it('rejects the legacy sign-in body', () => {
    const legacy = {
      status: true,
      message: 'Login Success',
      token: 'Bearer legacy-token',
      user: { EmployeeID: 'EMP_1', UserName: 'operator', EmployeeName: 'Operator' },
      role: 'Operator',
    }
    expect(parseSignInResponse(201, legacy)).toEqual(unexpected(201))
  })

  it('rejects an error body that arrives with a 2xx status', () => {
    const problem = exampleValue(signIn, 'invalidCredentials')
    expect(parseSignInResponse(200, problem)).toEqual(unexpected(200))
  })
})

describe('parseSignInResponse: a failed sign-in', () => {
  it.each(problemCases(signIn))(
    'returns the contract code for the example %s',
    (_name, problem) => {
      expect(parseSignInResponse(problem.status, problem)).toEqual({
        ok: false,
        error: { code: problem.code, status: problem.status },
      })
    },
  )

  it.each(problemCases(errors))(
    'returns the contract code for the shared example %s',
    (_name, problem) => {
      expect(parseSignInResponse(problem.status, problem)).toEqual({
        ok: false,
        error: { code: problem.code, status: problem.status },
      })
    },
  )

  it('has error examples to run against', () => {
    expect(problemCases(signIn).length).toBeGreaterThan(0)
    expect(problemCases(errors).length).toBeGreaterThan(0)
  })

  it('reports the HTTP status of the response, not the one inside the body', () => {
    const body = { title: 'x', status: 500, code: 'INVALID_CREDENTIALS' }
    expect(parseSignInResponse(401, body)).toEqual({
      ok: false,
      error: { code: 'INVALID_CREDENTIALS', status: 401 },
    })
  })

  it('treats a code it does not know as unexpected and keeps the status', () => {
    const body = { title: 'x', status: 400, code: 'SOMETHING_NEW' }
    expect(parseSignInResponse(400, body)).toEqual(unexpected(400))
  })

  it.each([
    null,
    undefined,
    '<html>Bad gateway</html>',
    {},
    { code: 42 },
    { code: 'invalid_credentials' },
    { message: 'Invalid Username / Password', status: false },
  ])('treats the body %p of a failed call as unexpected', (body) => {
    expect(parseSignInResponse(502, body)).toEqual(unexpected(502))
  })

  it('never carries text from the server', () => {
    const body = {
      title: 'Secret title',
      detail: 'Secret detail',
      status: 403,
      code: 'ACCOUNT_LOCKED',
    }
    const result = parseSignInResponse(403, body)
    expect(JSON.stringify(result)).not.toContain('Secret')
    if (result.ok) throw new Error('expected a failure')
    expect(Object.keys(result.error).sort()).toEqual(['code', 'status'])
  })
})
