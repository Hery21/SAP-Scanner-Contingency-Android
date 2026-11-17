import { makeIdempotencyKey } from './idempotencyKey'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

describe('makeIdempotencyKey', () => {
  it('is a UUID of version 4, as the contract says', () => {
    for (let n = 0; n < 200; n += 1) expect(makeIdempotencyKey()).toMatch(UUID_V4)
  })
  it('is another key each time: a key is for one document', () => {
    const keys = new Set(Array.from({ length: 3000 }, () => makeIdempotencyKey()))
    expect(keys.size).toBe(3000)
  })
  it('is made from the numbers that it is given, so that a test can fix it', () => {
    expect(makeIdempotencyKey(() => 0)).toBe('00000000-0000-4000-8000-000000000000')
    expect(makeIdempotencyKey(() => 0.999999)).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff')
  })
  it('does not break on a number of exactly 1, which Math.random never gives but a fake may', () => {
    expect(makeIdempotencyKey(() => 1)).toMatch(UUID_V4)
  })
  it('uses the numbers in order, one for each digit, so that two different sequences give two different keys', () => {
    let a = 0
    let b = 0
    const first = makeIdempotencyKey(() => ((a += 1) % 16) / 16)
    const second = makeIdempotencyKey(() => (((b += 1) + 5) % 16) / 16)
    expect(first).not.toBe(second)
    expect(first).toMatch(UUID_V4)
    expect(second).toMatch(UUID_V4)
  })
  it('has the length of a UUID', () => {
    expect(makeIdempotencyKey()).toHaveLength(36)
  })
})
