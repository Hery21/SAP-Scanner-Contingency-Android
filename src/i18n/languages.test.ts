import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_NAMES, isLanguage, nextLanguage } from './languages'

describe('languages', () => {
  it('starts in Indonesian, as decided with the owner', () => {
    expect(DEFAULT_LANGUAGE).toBe('id')
  })

  it('offers Indonesian and English', () => {
    expect([...LANGUAGES].sort()).toEqual(['en', 'id'])
  })

  it('has a default that is one of the languages', () => {
    expect(LANGUAGES).toContain(DEFAULT_LANGUAGE)
  })

  it.each(['id', 'en'])('recognises %s', (value) => {
    expect(isLanguage(value)).toBe(true)
  })

  it.each(['', 'ID', 'En', 'fr', 'id ', 'indonesian'])('rejects the string %p', (value) => {
    expect(isLanguage(value)).toBe(false)
  })

  it.each([undefined, null, 1, {}, ['id']])('rejects the non-string %p', (value) => {
    expect(isLanguage(value)).toBe(false)
  })

  it('names every language in that language, so that a person can find theirs without reading the current one', () => {
    expect(LANGUAGE_NAMES).toEqual({ id: 'Bahasa Indonesia', en: 'English' })
  })

  it('has a name for every language, and no two are the same', () => {
    const names = LANGUAGES.map((language) => LANGUAGE_NAMES[language])
    expect(new Set(names).size).toBe(LANGUAGES.length)
  })

  it('switches from Indonesian to English and back', () => {
    expect(nextLanguage('id')).toBe('en')
    expect(nextLanguage('en')).toBe('id')
  })

  it('goes through every language and returns to where it began', () => {
    const seen = [DEFAULT_LANGUAGE]
    let current = DEFAULT_LANGUAGE
    for (let step = 1; step < LANGUAGES.length; step += 1) {
      current = nextLanguage(current)
      seen.push(current)
    }
    expect([...seen].sort()).toEqual([...LANGUAGES].sort())
    expect(nextLanguage(current)).toBe(DEFAULT_LANGUAGE)
  })
})
