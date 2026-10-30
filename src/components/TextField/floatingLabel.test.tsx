import { renderHook } from '@testing-library/react-native'
import type { Animated } from 'react-native'
import { layout, spacing, typography } from '../../theme/tokens'
import { freezeAnimations } from '../animationTestSupport'
import {
  LABEL_MOVE_MS,
  floatingLabelGeometry,
  nativeDriverFor,
  useFloatingProgress,
} from './floatingLabel'

const valueOf = (value: Animated.Value) =>
  (value as unknown as { __getValue: () => number }).__getValue()

const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

function renderProgress(floated: boolean) {
  return renderHook(({ on }: { on: boolean }) => useFloatingProgress(on), {
    initialProps: { on: floated },
  })
}

describe('floatingLabelGeometry', () => {
  const theme = {
    layout: { floatingFieldHeight: 56, borderWidth: 1 },
    spacing: { xs: 4 },
    typography: { size: { caption: 12, bodyLarge: 16 }, lineHeight: { bodyLarge: 24 } },
  }
  it('puts the resting label in the middle of the inside of the box', () => {
    expect(floatingLabelGeometry(theme).restingTop).toBe(15)
  })
  it('moves the label up to the top margin of the box', () => {
    const { restingTop, floatedShift } = floatingLabelGeometry(theme)
    expect(floatedShift).toBe(-11)
    expect(restingTop + floatedShift).toBe(4)
  })
  it('scales the label from the size of the text to the size of a caption', () => {
    expect(floatingLabelGeometry(theme).floatedScale).toBe(0.75)
  })
  it('gives, with the real theme values, a label that ends at the top margin and at the caption size', () => {
    const geometry = floatingLabelGeometry({ layout, spacing, typography })
    expect(geometry.restingTop + geometry.floatedShift).toBe(spacing.xs)
    expect(typography.size.bodyLarge * geometry.floatedScale).toBeCloseTo(typography.size.caption)
  })
})

describe('nativeDriverFor', () => {
  it('is on for a phone and off for the web, which has no native animation module', () => {
    expect(nativeDriverFor('ios')).toBe(true)
    expect(nativeDriverFor('android')).toBe(true)
    expect(nativeDriverFor('web')).toBe(false)
  })
})

describe('useFloatingProgress', () => {
  it('starts at 0 when the label rests, and at 1 when it is already floated, without moving', () => {
    expect(valueOf(renderProgress(false).result.current)).toBe(0)
    expect(valueOf(renderProgress(true).result.current)).toBe(1)
    expect(animations.timing).not.toHaveBeenCalled()
  })
  it('moves to 1 when the label floats', () => {
    const view = renderProgress(false)
    view.rerender({ on: true })
    expect(animations.timing).toHaveBeenCalledTimes(1)
    expect(animations.timing).toHaveBeenCalledWith(
      view.result.current,
      expect.objectContaining({ toValue: 1, duration: LABEL_MOVE_MS }),
    )
    expect(animations.start).toHaveBeenCalledTimes(1)
  })
  it('moves back to 0 when the label comes down', () => {
    const view = renderProgress(true)
    view.rerender({ on: false })
    expect(animations.timing).toHaveBeenCalledTimes(1)
    expect(animations.timing).toHaveBeenCalledWith(
      view.result.current,
      expect.objectContaining({ toValue: 0, duration: LABEL_MOVE_MS }),
    )
  })
  it('moves nothing when the label stays where it is', () => {
    const view = renderProgress(false)
    view.rerender({ on: false })
    view.rerender({ on: false })
    expect(animations.timing).not.toHaveBeenCalled()
  })
  it('keeps the same value for the whole life of the field', () => {
    const view = renderProgress(false)
    const first = view.result.current
    view.rerender({ on: true })
    view.rerender({ on: false })
    expect(view.result.current).toBe(first)
  })
  it('stops the move that is running before it starts the next one', () => {
    const view = renderProgress(false)
    view.rerender({ on: true })
    expect(animations.stop).not.toHaveBeenCalled()
    view.rerender({ on: false })
    expect(animations.stop).toHaveBeenCalledTimes(1)
    expect(animations.timing).toHaveBeenCalledTimes(2)
  })
  it('stops the move that is running when the field goes away, so no timer is left behind', () => {
    const view = renderProgress(false)
    view.rerender({ on: true })
    view.unmount()
    expect(animations.stop).toHaveBeenCalledTimes(1)
  })
  it('asks for the native driver on a phone (the tests run as one)', () => {
    const view = renderProgress(false)
    view.rerender({ on: true })
    expect(animations.timing.mock.calls[0]?.[1].useNativeDriver).toBe(true)
  })
})
