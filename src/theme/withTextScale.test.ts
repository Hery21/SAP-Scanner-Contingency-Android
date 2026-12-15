import { lightTheme, withTextScale } from './theme'

describe('withTextScale', () => {
  const scaled = withTextScale(lightTheme, 1.25)
  it('makes every font size and line height bigger, in the same order', () => {
    expect(scaled.typography.size.body).toBe(18)
    expect(scaled.typography.size.title).toBe(25)
    expect(scaled.typography.lineHeight.body).toBe(25)
    expect(scaled.typography.screenTitleSize).toBe(33)
    expect(scaled.typography.size.caption).toBeGreaterThan(lightTheme.typography.size.caption)
  })
  it('keeps the font names, the tracking and the colours, and leaves the original alone', () => {
    expect(scaled.typography.family).toBe(lightTheme.typography.family)
    expect(scaled.typography.tracking).toBe(lightTheme.typography.tracking)
    expect(scaled.colors).toBe(lightTheme.colors)
    expect(lightTheme.typography.size.body).toBe(14)
  })
})
