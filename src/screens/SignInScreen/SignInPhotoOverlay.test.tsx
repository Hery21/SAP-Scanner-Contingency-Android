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

const band = () => screen.UNSAFE_getByType(Polygon)
const fadeStart = () => screen.UNSAFE_getAllByType(Stop)[0]
const tint = () => screen.UNSAFE_getAllByType(Rect)[0]

describe('SignInPhotoOverlay', () => {
  it('is decoration: a screen reader skips it and a finger goes through it', () => {
    renderOverlay()
    const overlay = screen.getByTestId('sign-in-photo-overlay', { includeHiddenElements: true })
    expect(overlay.props.accessibilityElementsHidden).toBe(true)
    expect(overlay.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(overlay.props.pointerEvents).toBe('none')
  })

  it('draws the band in the primary colour of the theme, in light and in dark', () => {
    renderOverlay()
    expect(band().props.fill).toBe(lightPalette.primary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(band().props.fill).toBe(darkPalette.primary)
  })

  it('fades the photo in from the colour of the page, in light and in dark', () => {
    renderOverlay()
    expect(fadeStart()?.props.stopColor).toBe(lightPalette.background)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(fadeStart()?.props.stopColor).toBe(darkPalette.background)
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
