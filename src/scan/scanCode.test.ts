import { cleanScan } from './scanCode'

const CODE = '4006381333931'

const CLEANED: [string, string][] = [
  [CODE, CODE],
  ['  4006381333931  ', CODE],
  ['4006381333931\r', CODE],
  ['4006381333931\n', CODE],
  ['4006381333931\r\n', CODE],
  ['\t4006381333931\t', CODE],
  ['\u0000ABC\u007f', 'ABC'],
  ['\r\n  ABC  \r\n', 'ABC'],
]

const EMPTY = ['', ' ', '   ', '\r', '\n', '\r\n', '\t', '\u0000', ' \t\r\n ']

describe('cleanScan: the two ends of a code', () => {
  it.each(CLEANED)('cleans %p to %p', (raw, expected) => {
    expect(cleanScan(raw)).toBe(expected)
  })
  it.each(EMPTY)('finds no code in %p', (raw) => {
    expect(cleanScan(raw)).toBeNull()
  })
})

describe('cleanScan: what is inside a code is never touched', () => {
  it('keeps the spaces, dashes and slashes inside a code', () => {
    expect(cleanScan('A B-1/2')).toBe('A B-1/2')
  })
  it('keeps a control character inside a code, such as the group separator of a GS1 barcode', () => {
    expect(cleanScan('AB\u001dCD\r')).toBe('AB\u001dCD')
    expect(cleanScan('01\u001d21')).toBe('01\u001d21')
  })
  it('keeps the letter case', () => {
    expect(cleanScan('abcDEF')).toBe('abcDEF')
  })
  it('keeps letters that are not ASCII', () => {
    expect(cleanScan('ÅÄÖ-123\n')).toBe('ÅÄÖ-123')
  })
  it('keeps a long code whole', () => {
    const long = 'X'.repeat(5000)
    expect(cleanScan(long + '\r')).toBe(long)
  })
  it('does not trim a no-break space, which is not white space for the scanner', () => {
    expect(cleanScan('\u00a0A')).toBe('\u00a0A')
  })
})
