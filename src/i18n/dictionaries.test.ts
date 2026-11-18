import { CLIENT_ERROR_CODES } from '../api/apiErrors'
import { ERROR_CODES } from '../auth/errorCodes'
import { MESSAGES } from './dictionaries'
import { LANGUAGES } from './languages'
import { enMessages } from './locales/en'
import { idMessages } from './locales/id'

type Flat = Record<string, string>

// { signIn: { title: 'Masuk' } } becomes { 'signIn.title': 'Masuk' }.
function flatten(value: unknown, prefix = ''): Flat {
  if (typeof value === 'string') return { [prefix]: value }
  if (typeof value !== 'object' || value === null) {
    throw new Error('A message must be a text or a group of messages: ' + prefix)
  }
  return Object.entries(value).reduce<Flat>(
    (all, [key, child]) => ({
      ...all,
      ...flatten(child, prefix === '' ? key : prefix + '.' + key),
    }),
    {},
  )
}

function placeholdersOf(message: string): string[] {
  return Array.from(message.matchAll(/\{(\w+)\}/g), (match) => match[1] ?? '').sort()
}

const flatId = flatten(idMessages)
const flatEn = flatten(enMessages)
const KEYS = Object.keys(flatId).sort()
// The texts that are the same in both languages ON PURPOSE: a word that both languages write alike. A text that is the same in both
// languages is otherwise a text that was not translated, and the test below fails on it. Every entry is a decision of the owner, so the
// list is short, and the last test of this file keeps it honest. tabs.data: the first tab says Data in both languages (Phase 2.0a).
const SAME_IN_BOTH_LANGUAGES = ['tabs.data', 'form.colNumber', 'form.colBatch']
// Every code that the client can report: what the contract lists, and the four that the device raises.
const CODES = [...ERROR_CODES, ...CLIENT_ERROR_CODES]

function idText(key: string): string {
  return flatId[key] ?? ''
}

function enText(key: string): string {
  return flatEn[key] ?? ''
}

describe('dictionaries: both languages say the same things', () => {
  it('has texts to compare', () => {
    expect(KEYS.length).toBeGreaterThan(0)
  })

  it('has exactly the same texts in Indonesian and in English', () => {
    expect(Object.keys(flatEn).sort()).toEqual(KEYS)
  })

  it.each(KEYS)('%s is written in both languages, with no space around it', (key) => {
    for (const message of [idText(key), enText(key)]) {
      expect(message.trim()).not.toBe('')
      expect(message).toBe(message.trim())
    }
  })

  it.each(KEYS)('%s has the same placeholders in both languages', (key) => {
    expect(placeholdersOf(enText(key))).toEqual(placeholdersOf(idText(key)))
  })

  it.each(KEYS.filter((key) => !SAME_IN_BOTH_LANGUAGES.includes(key)))(
    '%s is not the same text in both languages, which would be a text that was not translated',
    (key) => {
      expect(enText(key)).not.toBe(idText(key))
    },
  )

  it('keeps the numbers in the retry text, in both languages', () => {
    for (const message of [idText('signIn.retrying'), enText('signIn.retrying')]) {
      expect(placeholdersOf(message)).toEqual(['attempt', 'maxAttempts'])
    }
  })
})

describe('dictionaries: a text for every error code', () => {
  it('has an error text for exactly the codes that the client can report', () => {
    expect(Object.keys(idMessages.errors).sort()).toEqual([...CODES].sort())
    expect(Object.keys(enMessages.errors).sort()).toEqual([...CODES].sort())
  })

  it('has codes to check', () => {
    expect(CODES.length).toBeGreaterThan(0)
  })

  it.each([...CODES])('has a text for %s in both languages', (code) => {
    expect(idMessages.errors[code].trim()).not.toBe('')
    expect(enMessages.errors[code].trim()).not.toBe('')
  })
})

describe('dictionaries: which dictionary belongs to which language', () => {
  it('has a dictionary for every language, and no other', () => {
    expect(Object.keys(MESSAGES).sort()).toEqual([...LANGUAGES].sort())
  })

  it('maps Indonesian and English to their own dictionaries', () => {
    expect(MESSAGES.id).toBe(idMessages)
    expect(MESSAGES.en).toBe(enMessages)
  })
})
describe('dictionaries: the texts that are the same in both languages on purpose', () => {
  it('has a list that is short, and that is written down in the test', () => {
    expect(SAME_IN_BOTH_LANGUAGES.length).toBeGreaterThan(0)
    expect(new Set(SAME_IN_BOTH_LANGUAGES).size).toBe(SAME_IN_BOTH_LANGUAGES.length)
  })
  it.each(SAME_IN_BOTH_LANGUAGES)('%s exists, and is the same text in both languages', (key) => {
    expect(KEYS).toContain(key)
    expect(enText(key)).toBe(idText(key))
  })
})
