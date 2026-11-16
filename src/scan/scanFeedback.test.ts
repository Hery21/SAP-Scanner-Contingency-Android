import { SCAN_PULSE_MS, createScanFeedback, scanFeedback } from './scanFeedback'

describe('the pulse', () => {
  it('is short: a tick that says a scan was taken, and not a buzz', () => {
    expect(SCAN_PULSE_MS).toBeGreaterThan(0)
    expect(SCAN_PULSE_MS <= 200).toBe(true)
  })
})

describe('createScanFeedback', () => {
  it('vibrates once, for the length of the pulse', () => {
    const vibrate = jest.fn()
    createScanFeedback(vibrate)()
    expect(vibrate).toHaveBeenCalledTimes(1)
    expect(vibrate).toHaveBeenCalledWith(SCAN_PULSE_MS)
  })
  it('vibrates each time it is asked, once for each scan', () => {
    const vibrate = jest.fn()
    const feedback = createScanFeedback(vibrate)
    feedback()
    feedback()
    feedback()
    expect(vibrate).toHaveBeenCalledTimes(3)
  })
  it('returns nothing', () => {
    expect(createScanFeedback(jest.fn())()).toBeUndefined()
  })
  it('does not throw when the vibration fails, such as on a device without a vibrator', () => {
    const feedback = createScanFeedback(() => {
      throw new Error('No vibrator')
    })
    expect(() => feedback()).not.toThrow()
  })
  it('keeps working after a failure', () => {
    let calls = 0
    const vibrate = jest.fn(() => {
      calls += 1
      if (calls === 1) throw new Error('No vibrator')
    })
    const feedback = createScanFeedback(vibrate)
    feedback()
    feedback()
    expect(vibrate).toHaveBeenCalledTimes(2)
  })
  it('does not throw with the real vibration, which is what a test and a computer have', () => {
    expect(() => scanFeedback()).not.toThrow()
  })
})
