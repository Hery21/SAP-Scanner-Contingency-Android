import { isErrorCode, type ErrorCode } from './errorCodes'

export type SessionUser = {
  employeeId: string
  userName: string
  name: string
  roles: string[]
  // From MasterUser: the warehouse code and location (empty text when the user has none), and whether the user may do the loading transactions.
  whCode: string
  whLoc: string
  loading: boolean
  // ContingencyStatus.ActiveStat: no transaction is possible while it is false.
  contingencyActive: boolean
}

export type Session = {
  accessToken: string
  expiresAt: string
  user: SessionUser
}

// UNEXPECTED_RESPONSE is raised by the app and never sent by the server: the answer broke the contract
// (a body that is not JSON, a missing field, a code the app does not know).
export type SignInErrorCode = ErrorCode | 'UNEXPECTED_RESPONSE'

export type SignInFailure = {
  code: SignInErrorCode
  status: number
}

export type SignInResult = { ok: true; session: Session } | { ok: false; error: SignInFailure }

type UnknownRecord = Record<string, unknown>

const ISO_8601_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isDateTime(value: unknown): value is string {
  return (
    typeof value === 'string' && ISO_8601_WITH_ZONE.test(value) && !Number.isNaN(Date.parse(value))
  )
}

function readUser(value: unknown): SessionUser | null {
  if (!isRecord(value)) return null
  const { employeeId, userName, name, roles, whCode, whLoc, loading, contingencyActive } = value
  if (!isNonEmptyString(employeeId) || !isNonEmptyString(userName)) return null
  if (typeof name !== 'string') return null
  if (typeof whCode !== 'string' || typeof whLoc !== 'string') return null
  if (typeof loading !== 'boolean' || typeof contingencyActive !== 'boolean') return null
  if (!Array.isArray(roles) || !roles.every((role): role is string => typeof role === 'string')) {
    return null
  }
  return {
    employeeId,
    userName,
    name,
    roles: [...roles],
    whCode,
    whLoc,
    loading,
    contingencyActive,
  }
}

// Builds a new object from the known fields only, so nothing else from the response is kept.
function readSession(body: unknown): Session | null {
  if (!isRecord(body)) return null
  const { accessToken, tokenType, expiresAt, user } = body
  if (!isNonEmptyString(accessToken) || tokenType !== 'Bearer' || !isDateTime(expiresAt))
    return null
  const sessionUser = readUser(user)
  return sessionUser ? { accessToken, expiresAt, user: sessionUser } : null
}

function readErrorCode(body: unknown): ErrorCode | null {
  if (!isRecord(body)) return null
  const { code } = body
  return isErrorCode(code) ? code : null
}

function failure(code: SignInErrorCode, status: number): SignInResult {
  return { ok: false, error: { code, status } }
}

// status is the HTTP status of the response; body is the parsed JSON, or whatever came back if it was not JSON.
export function parseSignInResponse(status: number, body: unknown): SignInResult {
  if (status >= 200 && status < 300) {
    const session = readSession(body)
    return session ? { ok: true, session } : failure('UNEXPECTED_RESPONSE', status)
  }
  return failure(readErrorCode(body) ?? 'UNEXPECTED_RESPONSE', status)
}
