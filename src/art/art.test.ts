import { lightPalette } from '../theme/tokens'
import { LOGIN_BACKGROUND_XML } from './loginBackground'
import { LOGIN_ILLUSTRATION_ASPECT_RATIO, LOGIN_ILLUSTRATION_XML } from './loginIllustration'

function viewBoxOf(xml: string): number[] {
  const match = /viewBox="([\d.\s-]+)"/.exec(xml)
  return match?.[1]?.trim().split(/\s+/).map(Number) ?? []
}

describe.each([
  ['the background', LOGIN_BACKGROUND_XML],
  ['the illustration', LOGIN_ILLUSTRATION_XML],
])('%s', (_name, xml) => {
  it('is one svg document', () => {
    expect(xml.startsWith('<svg')).toBe(true)
    expect(xml.endsWith('</svg>')).toBe(true)
  })
  it('has no colour function, no mask and no script, which react-native-svg may not draw', () => {
    expect(xml).not.toMatch(/rgba?\(/)
    expect(xml).not.toContain('<mask')
    expect(xml).not.toContain('<script')
  })
  it('has a viewBox of four numbers, so that it scales to any box', () => {
    expect(viewBoxOf(xml)).toHaveLength(4)
    expect(viewBoxOf(xml).every((value) => Number.isFinite(value))).toBe(true)
  })
})

describe('the background', () => {
  it('is made for a phone held upright, 390 by 844', () => {
    expect(viewBoxOf(LOGIN_BACKGROUND_XML)).toEqual([0, 0, 390, 844])
  })
  it('has the brand navy of the theme as its base, so that it meets the navy header without a seam', () => {
    expect(LOGIN_BACKGROUND_XML.toLowerCase()).toContain(
      'fill="' + lightPalette.brand.toLowerCase() + '"',
    )
  })
})

describe('the illustration', () => {
  it('has no fixed width or height on its root, so that the box around it decides', () => {
    expect(/^<svg[^>]*\s(width|height)=/.test(LOGIN_ILLUSTRATION_XML)).toBe(false)
  })
  it('has the aspect ratio of its viewBox', () => {
    const [, , width, height] = viewBoxOf(LOGIN_ILLUSTRATION_XML)
    expect(LOGIN_ILLUSTRATION_ASPECT_RATIO).toBeCloseTo((width ?? 0) / (height ?? 1), 5)
  })
  it('has the title of the file taken out, which would be read aloud', () => {
    expect(LOGIN_ILLUSTRATION_XML).not.toContain('<title')
  })
})
