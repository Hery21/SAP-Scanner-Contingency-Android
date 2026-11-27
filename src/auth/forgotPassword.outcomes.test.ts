/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { makeDeps, problemOf, type ContractExample } from '../api/testSupport'
import { enMessages } from '../i18n/locales/en'
import { idMessages } from '../i18n/locales/id'
import { forgotPassword } from './authClient'

const examples: Record<string, ContractExample> = signInExamples
const USER_NAME = 'operator'
const directoryAccount = {
  title: 'Password not resettable',
  status: 409,
  detail: 'The password of this account is kept in the company directory and cannot be reset here.',
  code: 'PASSWORD_NOT_RESETTABLE',
}

describe('forgot password: the contract has the two answers', () => {
  const path = readFileSync(resolve(process.cwd(), 'api/paths/auth.forgot-password.yaml'), 'utf8')

  it('answers a locked account with 403, from the example of the sign-in', () => {
    expect(path).toMatch(/^\s+["']?403["']?:/m)
    expect(path).toContain('auth.sign-in.json#/accountLocked')
  })

  it('answers a directory account with 409 PASSWORD_NOT_RESETTABLE', () => {
    expect(path).toMatch(/^\s+["']?409["']?:/m)
    expect(path).toContain('PASSWORD_NOT_RESETTABLE')
  })
})

describe('forgotPassword: a locked account and a directory account', () => {
  it('reports a locked account as ACCOUNT_LOCKED, in one call and with no wait', async () => {
    const problem = problemOf(examples, 'accountLocked')
    const { deps, calls, sleeps } = makeDeps([{ status: problem.status, body: problem }])
    const result = await forgotPassword(deps, USER_NAME)
    expect(result).toEqual({ ok: false, error: { code: 'ACCOUNT_LOCKED', status: 403 } })
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('reports a directory account as PASSWORD_NOT_RESETTABLE, in one call and with no wait', async () => {
    const { deps, calls, sleeps } = makeDeps([{ status: 409, body: directoryAccount }])
    const result = await forgotPassword(deps, USER_NAME)
    expect(result).toEqual({ ok: false, error: { code: 'PASSWORD_NOT_RESETTABLE', status: 409 } })
    expect(calls).toHaveLength(1)
    expect(sleeps).toEqual([])
  })

  it('has a text for the new code in both languages', () => {
    expect(enMessages.errors.PASSWORD_NOT_RESETTABLE).toContain('company directory')
    expect(idMessages.errors.PASSWORD_NOT_RESETTABLE.length).toBeGreaterThan(0)
  })
})
