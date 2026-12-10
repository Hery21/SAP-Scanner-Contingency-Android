import { fireEvent, render, screen } from '@testing-library/react-native'
import { Polygon, Rect, Stop } from 'react-native-svg'
import { TOGGLE_THEME, ThemeToggle } from '../../components/componentTestSupport'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { SignInPhotoOverlay } from './SignInPhotoOverlay'

function renderOverlay() {
  render(
    <ThemeProvider>
      <SignInPhotoOverlay />
      <ThemeToggle />
    </ThemeProvider>,
  )
}

const fadeStops = () => screen.UNSAFE_getAllByType(Stop)
const fadeStart = () => fadeStops()[0]
const tint = () => screen.UNSAFE_getAllByType(Rect)[0]

describe('SignInPhotoOverlay', () => {
  it('is decoration: a screen reader skips it and a finger goes through it', () => {
    renderOverlay()
    const overlay = screen.getByTestId('sign-in-photo-overlay', { includeHiddenElements: true })
    expect(overlay.props.accessibilityElementsHidden).toBe(true)
    expect(overlay.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(overlay.props.pointerEvents).toBe('none')
  })

  it('draws no band over the photo', () => {
    renderOverlay()
    expect(screen.UNSAFE_queryAllByType(Polygon)).toHaveLength(0)
  })

  // A fade that starts at once shows as a line along the top of the photo.
  it('stays the colour of the page for a while at the top, and then fades out in steps', () => {
    renderOverlay()
    const stops = fadeStops().map((stop) => [
      Number(stop.props.offset),
      Number(stop.props.stopOpacity),
    ])
    expect(stops[1]?.[0]).toBeGreaterThan(0)
    expect(stops[1]?.[1]).toBe(1)
    expect(stops.length).toBeGreaterThan(3)
    expect(stops.at(-1)?.[1]).toBe(0)
  })

  it('fades the photo in from the colour of the page, in light and in dark', () => {
    renderOverlay()
    expect(fadeStart()?.props.stopColor).toBe(lightPalette.background)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(fadeStart()?.props.stopColor).toBe(darkPalette.background)
  })

  // Two layers that end on the same part of a pixel leave a faint line, even when the upper one is solid.
  it('starts the tint below the top, inside the part where the fade is solid', () => {
    renderOverlay()
    const start = Number(tint()?.props.y)
    const solidTo = Number(fadeStops()[1]?.props.offset) * 100
    expect(start).toBeGreaterThan(0)
    expect(start).toBeLessThanOrEqual(solidTo)
  })

  it('tints the photo in the primary colour, and more in dark than in light', () => {
    renderOverlay()
    expect(tint()?.props.fill).toBe(lightPalette.primary)
    const light = Number(tint()?.props.fillOpacity)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(tint()?.props.fill).toBe(darkPalette.primary)
    expect(Number(tint()?.props.fillOpacity)).toBeGreaterThan(light)
  })
})
