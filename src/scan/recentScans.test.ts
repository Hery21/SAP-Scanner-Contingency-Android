import { MAX_RECENT_SCANS, addScan, formatScanTime, type ScanEntry } from './recentScans'

const entry = (id: number, code = 'C' + id): ScanEntry => ({ id, code, scannedAt: id * 1000 })

describe('addScan', () => {
  it('keeps the last ten scans', () => {
    expect(MAX_RECENT_SCANS).toBe(10)
  })
  it('puts the newest scan first', () => {
    expect(addScan([entry(1)], entry(2)).map((item) => item.id)).toEqual([2, 1])
  })
  it('starts a list from nothing', () => {
    expect(addScan([], entry(1))).toEqual([entry(1)])
  })
  it('keeps only the newest ones when there are too many, and forgets the oldest', () => {
    let list: readonly ScanEntry[] = []
    for (let id = 1; id <= 13; id += 1) list = addScan(list, entry(id))
    expect(list).toHaveLength(MAX_RECENT_SCANS)
    expect(list[0]?.id).toBe(13)
    expect(list[list.length - 1]?.id).toBe(4)
  })
  it('keeps the same code twice, as two entries, because what to do about a duplicate is not decided (Q4)', () => {
    const list = addScan([entry(1, 'SAME')], entry(2, 'SAME'))
    expect(list.map((item) => item.code)).toEqual(['SAME', 'SAME'])
  })
  it('does not change the list that it was given', () => {
    const before: readonly ScanEntry[] = [entry(1)]
    addScan(before, entry(2))
    expect(before).toEqual([entry(1)])
  })
  it('can be told another limit', () => {
    expect(addScan([entry(1), entry(2)], entry(3), 2).map((item) => item.id)).toEqual([3, 1])
    expect(addScan([entry(1)], entry(2), 0)).toEqual([])
  })
})

describe('formatScanTime', () => {
  const TIMES: [Date, string][] = [
    [new Date(2026, 10, 16, 9, 5, 7), '09:05:07'],
    [new Date(2026, 0, 1, 0, 0, 0), '00:00:00'],
    [new Date(2026, 5, 30, 23, 59, 59), '23:59:59'],
    [new Date(2026, 5, 30, 12, 0, 0), '12:00:00'],
  ]
  it.each(TIMES)('writes %p as %p in local time', (when, expected) => {
    expect(formatScanTime(when.getTime())).toBe(expected)
  })
})
