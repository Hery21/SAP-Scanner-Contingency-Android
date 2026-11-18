import {
  darkPalette,
  layout,
  lightPalette,
  radius,
  resolveStatusKey,
  shadow,
  spacing,
} from './tokens'
import { darkTheme, lightTheme } from './theme'

type Rgb = readonly [red: number, green: number, blue: number]

function hexToRgb(hex: string): Rgb {
  const value = hex.replace('#', '')
  if (!/^[0-9a-f]{6}$/i.test(value))
    throw new Error(`Expected a six-digit hex colour, received ${hex}`)
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function luminance(hex: string): number {
  const channels = hexToRgb(hex).map((channel) => {
    const value = channel / 255
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrast(foreground: string, background: string): number {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (values[0] + 0.05) / (values[1] + 0.05)
}

describe('theme tokens', () => {
  it('keeps the light and dark palettes structurally identical', () => {
    expect(Object.keys(darkPalette)).toEqual(Object.keys(lightPalette))
  })

  it.each([
    ['light text on background', lightPalette.text, lightPalette.background],
    ['light text on surface', lightPalette.text, lightPalette.surface],
    ['light secondary text on surface', lightPalette.textSecondary, lightPalette.surface],
    ['light on-primary text', lightPalette.onPrimary, lightPalette.primary],
    ['dark text on background', darkPalette.text, darkPalette.background],
    ['dark text on surface', darkPalette.text, darkPalette.surface],
    ['dark secondary text on surface', darkPalette.textSecondary, darkPalette.surface],
    ['dark on-primary text', darkPalette.onPrimary, darkPalette.primary],
    ['light brand text', lightPalette.onBrand, lightPalette.brand],
    ['dark brand text', darkPalette.onBrand, darkPalette.brand],
  ])('%s meets WCAG AA contrast for normal text', (_name, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })

  it.each([
    [' success ', 'SUCCESS'],
    ['WARNING', 'WARNING'],
    ['Error', 'ERROR'],
  ])('normalises %p to %s', (input, expected) => {
    expect(resolveStatusKey(input)).toBe(expected)
  })

  it.each(['', 'blue', null, undefined, 7, {}, []])('maps %p to UNKNOWN', (value) => {
    expect(resolveStatusKey(value)).toBe('UNKNOWN')
  })

  it('uses an increasing spacing scale made only of multiples of four', () => {
    const values = Object.values(spacing)
    expect(values.every((value) => value % 4 === 0)).toBe(true)
    expect(values.every((value, index) => index === 0 || value > values[index - 1])).toBe(true)
  })
})

describe('app themes', () => {
  it('marks only the dark theme as dark', () => {
    expect(lightTheme.dark).toBe(false)
    expect(darkTheme.dark).toBe(true)
  })

  it('keeps both themes structurally identical', () => {
    expect(Object.keys(darkTheme)).toEqual(Object.keys(lightTheme))
    expect(Object.keys(darkTheme.colors)).toEqual(Object.keys(lightTheme.colors))
  })
})
describe('Visual Dashboard tokens', () => {
  it.each([
    ['background', '#F4F8FE', '#0B1220'],
    ['surface', '#FFFFFF', '#1E293B'],
    ['surfaceRaised', '#FFFFFF', '#26364B'],
    ['primary', '#1A73E8', '#60A5FA'],
    ['onPrimary', '#FFFFFF', '#081A33'],
    ['primaryContainer', '#DCEBFF', '#173A68'],
    ['text', '#172B4D', '#F8FAFC'],
    ['textSecondary', '#64748B', '#94A3B8'],
    ['border', '#D8E3F0', '#334155'],
    ['success', '#16A34A', '#22C55E'],
    ['successContainer', '#DCFCE7', '#123D2A'],
    ['warning', '#F59E0B', '#FBBF24'],
    ['warningContainer', '#FEF3C7', '#45330F'],
    ['error', '#DC2626', '#EF4444'],
    ['disabled', '#E0E5EC', '#475569'],
    ['errorContainer', '#FEE2E2', '#451B1B'],
  ] as const)('%s follows the rules file in both themes', (key, light, dark) => {
    expect(lightPalette[key].toLowerCase()).toBe(light.toLowerCase())
    expect(darkPalette[key].toLowerCase()).toBe(dark.toLowerCase())
  })

  it('has the radii, sizes and shadow of the rules file', () => {
    expect(radius).toMatchObject({
      input: 12,
      button: 14,
      tile: 14,
      card: 16,
      panel: 18,
      pill: 999,
    })
    expect(layout).toMatchObject({ buttonHeight: 48, fieldHeight: 48, actionHeight: 56 })
    expect(layout).toMatchObject({ tileHeight: 96, stepCircle: 28, languagePillRadius: 20 })
    expect(shadow.card).toEqual({
      shadowColor: '#102A43',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 2,
    })
  })

  it('reaches the screens through the theme', () => {
    expect(lightTheme.shadow).toBe(shadow)
    expect(darkTheme.shadow).toBe(shadow)
  })
})

describe('brand colours', () => {
  it('are the light primary in both palettes, because the sign-in background and header are one blue in both', () => {
    expect(lightPalette.brand).toBe(lightPalette.primary)
    expect(darkPalette.brand).toBe(lightPalette.brand)
    expect(darkPalette.onBrand).toBe(lightPalette.onBrand)
  })
})
