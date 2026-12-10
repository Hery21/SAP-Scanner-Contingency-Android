// The error codes of the API contract (api/components/schemas/ErrorCode.yaml).
// errorCodes.test.ts keeps this list equal to the contract.
export const ERROR_CODES = [
  'VALIDATION_ERROR',
  'INVALID_CREDENTIALS',
  'ACCOUNT_LOCKED',
  'ACCOUNT_INACTIVE',
  'ACCOUNT_DEACTIVATED',
  'PASSWORD_SETUP_REQUIRED',
  'PASSWORD_NOT_RESETTABLE',
  'DEVICE_NOT_ALLOWED',
  'TOKEN_INVALID',
  'TOKEN_EXPIRED',
  'FORBIDDEN',
  'CONTINGENCY_INACTIVE',
  'AUTH_PROVIDER_UNAVAILABLE',
  'BATCH_CONFLICT',
  'IDEMPOTENCY_KEY_REUSED',
  'INTERNAL_ERROR',
] as const

export type ErrorCode = (typeof ERROR_CODES)[number]

const knownCodes: ReadonlySet<string> = new Set(ERROR_CODES)

export function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && knownCodes.has(value)
}
