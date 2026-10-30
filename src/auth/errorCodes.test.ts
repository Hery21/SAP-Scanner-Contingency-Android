/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ERROR_CODES, isErrorCode } from './errorCodes'

const contract = readFileSync(
  resolve(process.cwd(), 'api/components/schemas/ErrorCode.yaml'),
  'utf8',
)

// The list under "enum:" in the contract, read from the file so the two cannot drift apart.
function contractCodes(): string[] {
  const afterEnum = contract.split(/^enum:\s*$/m)[1] ?? ''
  return Array.from(afterEnum.matchAll(/^ {2}- ([A-Z][A-Z_]*)\s*$/gm), (match) => match[1] ?? '')
}

describe('error codes', () => {
  it('reads a non-empty list from the contract', () => {
    expect(contractCodes().length).toBeGreaterThan(0)
  })

  it('lists exactly the codes of the API contract', () => {
    expect([...ERROR_CODES].sort()).toEqual(contractCodes().sort())
  })

  it('has no duplicates', () => {
    expect(new Set(ERROR_CODES).size).toBe(ERROR_CODES.length)
  })

  it('has a description in the contract for every code', () => {
    for (const code of ERROR_CODES) {
      expect(contract).toMatch(new RegExp('^ {2}' + code + ':', 'm'))
    }
  })

  it.each([...ERROR_CODES])('recognises %s', (code) => {
    expect(isErrorCode(code)).toBe(true)
  })

  it.each(['', 'invalid_credentials', 'ACCOUNT_LOCKED ', 'SOMETHING_NEW', 'UNEXPECTED_RESPONSE'])(
    'rejects the string %p',
    (value) => {
      expect(isErrorCode(value)).toBe(false)
    },
  )

  it.each([undefined, null, 401, {}, ['ACCOUNT_LOCKED']])('rejects the non-string %p', (value) => {
    expect(isErrorCode(value)).toBe(false)
  })
})
