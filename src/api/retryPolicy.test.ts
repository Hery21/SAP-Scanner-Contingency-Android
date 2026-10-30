import {
  MAX_ATTEMPTS,
  MAX_RETRIES,
  RETRY_DELAYS_MS,
  isRetryable,
  retryDelayMs,
} from './retryPolicy'

describe('retry policy: how many times', () => {
  it('retries a failed call two more times, so three attempts at most', () => {
    expect(MAX_RETRIES).toBe(2)
    expect(MAX_ATTEMPTS).toBe(3)
  })

  it('has one wait for each retry, and the waits get longer', () => {
    expect(RETRY_DELAYS_MS).toHaveLength(MAX_RETRIES)
    expect(new Set(RETRY_DELAYS_MS).size).toBe(RETRY_DELAYS_MS.length)
    expect([...RETRY_DELAYS_MS]).toEqual([...RETRY_DELAYS_MS].sort((a, b) => a - b))
  })

  it('waits the listed time before each retry', () => {
    expect([1, 2].map((retry) => retryDelayMs(retry))).toEqual([...RETRY_DELAYS_MS])
  })

  it('waits as long as the last wait for a retry beyond the list, and never less than the first', () => {
    expect(retryDelayMs(9)).toBe(RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1])
    expect(retryDelayMs(0)).toBe(RETRY_DELAYS_MS[0])
  })
})

describe('retry policy: what is retried', () => {
  it('retries when there was no answer', () => {
    expect(isRetryable({ kind: 'network' })).toBe(true)
    expect(isRetryable({ kind: 'timeout' })).toBe(true)
  })

  it.each([500, 502, 503, 504, 599])('retries the server error %i', (status) => {
    expect(isRetryable({ kind: 'response', status })).toBe(true)
  })

  it.each([200, 201, 204, 301, 400, 404, 409, 422, 429])(
    'does not retry the answer %i',
    (status) => {
      expect(isRetryable({ kind: 'response', status })).toBe(false)
    },
  )

  it.each([401, 403])('calls once and never retries the answer %i', (status) => {
    expect(isRetryable({ kind: 'response', status })).toBe(false)
  })
})
