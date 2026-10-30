import { Animated } from 'react-native'

type Timing = typeof Animated.timing

// Replaces Animated.timing with a fake, for the tests that touch a field. The fake records how it was called and runs nothing, so
// no timer is left behind and a test can check the target of a move. Call hold() before the test and release() after it.
export function freezeAnimations() {
  const start = jest.fn()
  const stop = jest.fn()
  const timing = jest.fn<ReturnType<Timing>, Parameters<Timing>>(
    () => ({ start, stop, reset: jest.fn() }) as unknown as ReturnType<Timing>,
  )
  let spy: jest.SpyInstance | null = null
  return {
    timing,
    start,
    stop,
    hold() {
      spy = jest.spyOn(Animated, 'timing').mockImplementation(timing)
    },
    release() {
      spy?.mockRestore()
      spy = null
      timing.mockClear()
      start.mockClear()
      stop.mockClear()
    },
  }
}
