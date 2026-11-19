import { formatClockTime } from './formatClockTime'

describe('formatClockTime', () => {
  it('writes the local time as HH:mm:ss, with the zeros', () => {
    expect(formatClockTime(new Date(2026, 0, 1, 10, 24, 17).getTime())).toBe('10:24:17')
    expect(formatClockTime(new Date(2026, 0, 1, 0, 5, 9).getTime())).toBe('00:05:09')
  })
})
