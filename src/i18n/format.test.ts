import { format } from './format'

describe('format', () => {
  it('leaves a text without placeholders as it is', () => {
    expect(format('Masuk', { name: 'Hery' })).toBe('Masuk')
  })

  it('fills in a placeholder', () => {
    expect(format('Hello {name}', { name: 'Hery' })).toBe('Hello Hery')
  })

  it('fills in several placeholders', () => {
    expect(
      format('Mencoba lagi ({attempt} dari {maxAttempts})', { attempt: 2, maxAttempts: 3 }),
    ).toBe('Mencoba lagi (2 dari 3)')
  })

  it('fills in the same placeholder twice', () => {
    expect(format('{x} and {x}', { x: 'a' })).toBe('a and a')
  })

  it('writes a number as text, zero included', () => {
    expect(format('{n} of {m}', { n: 0, m: 3 })).toBe('0 of 3')
  })

  it('leaves a placeholder that has no value, so that a mistake is visible and nothing crashes', () => {
    expect(format('Hello {name}', {})).toBe('Hello {name}')
  })

  it('ignores values that the text does not use', () => {
    expect(format('Hello', { name: 'Hery', other: 1 })).toBe('Hello')
  })

  it.each(['constructor', 'toString', '__proto__', 'hasOwnProperty'])(
    'does not look up the name %s, which every object has',
    (name) => {
      expect(format('{' + name + '}', {})).toBe('{' + name + '}')
    },
  )

  it('puts a value in literally, with no special meaning for dollar patterns', () => {
    expect(format('A {x} B', { x: '$& $1 $$' })).toBe('A $& $1 $$ B')
  })

  it('does not fill in a placeholder that came from a value', () => {
    expect(format('{a}', { a: '{b}', b: 'x' })).toBe('{b}')
  })

  it('does not touch braces that are not a placeholder', () => {
    expect(format('{ } {} {not a name}', {})).toBe('{ } {} {not a name}')
  })
})
