import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { parseSignInResponse } from './parseSignInResponse'

// The profile of the user that the sign-in answer carries (contract 0.2.0): the warehouse code, the warehouse location, and whether the user may load.
type Body = Record<string, unknown>
const example = signInExamples.success.value as unknown as Body
const copy = (): Body => JSON.parse(JSON.stringify(example)) as Body
const userOf = (body: Body): Body => body.user as Body
const unexpected = { ok: false, error: { code: 'UNEXPECTED_RESPONSE', status: 200 } }

describe('parseSignInResponse: the profile of the user', () => {
  it('has the profile in the contract example, so that the tests below use the real shape', () => {
    expect(userOf(example)).toMatchObject({ whCode: 'A01', whLoc: 'L01', loading: true })
  })
  it('keeps the three values of the profile', () => {
    const result = parseSignInResponse(200, copy())
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.whCode).toBe('A01')
    expect(result.session.user.whLoc).toBe('L01')
    expect(result.session.user.loading).toBe(true)
  })
  it('keeps a loading flag that is false', () => {
    const body = copy()
    userOf(body).loading = false
    const result = parseSignInResponse(200, body)
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.loading).toBe(false)
  })
  it('accepts a warehouse code and a location that are empty text, which is what a user without them has', () => {
    const body = copy()
    userOf(body).whCode = ''
    userOf(body).whLoc = ''
    const result = parseSignInResponse(200, body)
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.whCode).toBe('')
    expect(result.session.user.whLoc).toBe('')
  })
  it.each([['whCode'], ['whLoc'], ['loading']])(
    'refuses an answer without %s, which is the answer of a backend of 0.1.0',
    (field) => {
      const body = copy()
      delete userOf(body)[field]
      expect(parseSignInResponse(200, body)).toEqual(unexpected)
    },
  )
  it.each([
    ['a whCode that is a number', 'whCode', 1],
    ['a whCode that is null', 'whCode', null],
    ['a whLoc that is a number', 'whLoc', 7],
    ['a whLoc that is null', 'whLoc', null],
    ['a loading flag that is X, the SAP flag, which the contract does not use', 'loading', 'X'],
    ['a loading flag that is the text true', 'loading', 'true'],
    ['a loading flag that is 1', 'loading', 1],
    ['a loading flag that is null', 'loading', null],
  ])('refuses %s', (_what, field, value) => {
    const body = copy()
    userOf(body)[field as string] = value
    expect(parseSignInResponse(200, body)).toEqual(unexpected)
  })
  it('does not keep a field of the user that it does not know', () => {
    const body = copy()
    userOf(body).somethingNew = 'ignored'
    const result = parseSignInResponse(200, body)
    if (!result.ok) throw new Error('expected a session')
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
  })
  it('builds a new user, so that a later change of the answer cannot change the session', () => {
    const body = copy()
    const result = parseSignInResponse(200, body)
    userOf(body).whCode = 'CHANGED'
    if (!result.ok) throw new Error('expected a session')
    expect(result.session.user.whCode).toBe('A01')
  })
})
