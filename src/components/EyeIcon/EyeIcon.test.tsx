import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { EyeIcon } from './EyeIcon'

function renderIcon(crossed?: boolean) {
  render(
    <Themed>
      <ThemeToggle />
      <EyeIcon crossed={crossed} />
    </Themed>,
  )
}

// The icon is hidden from a screen reader on purpose, so the lookups must ask for hidden elements.
const iconPart = (id: string) => screen.getByTestId(id, { includeHiddenElements: true })
const maybeIconPart = (id: string) => screen.queryByTestId(id, { includeHiddenElements: true })

describe('EyeIcon', () => {
  it('draws an open eye: an outline and a pupil, and no slash', () => {
    renderIcon()
    expect(iconPart('eye-icon-outline')).toBeTruthy()
    expect(iconPart('eye-icon-pupil')).toBeTruthy()
    expect(maybeIconPart('eye-icon-slash')).toBeNull()
  })
  it('draws a slash through the eye when it is crossed', () => {
    renderIcon(true)
    expect(iconPart('eye-icon-outline')).toBeTruthy()
    expect(iconPart('eye-icon-slash')).toBeTruthy()
  })
  it('is hidden from a screen reader, because the button around it carries the name', () => {
    renderIcon()
    const icon = iconPart('eye-icon')
    expect(icon.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(icon.props.accessibilityElementsHidden).toBe(true)
  })
  it('has the size of a medium icon of the theme', () => {
    renderIcon()
    const style = styleOf(iconPart('eye-icon'))
    expect(style.width).toBe(layout.iconMedium)
    expect(style.height).toBe(layout.iconMedium)
  })
  it('draws its lines with the icon stroke of the theme', () => {
    renderIcon(true)
    expect(styleOf(iconPart('eye-icon-outline')).borderWidth).toBe(layout.iconStroke)
    expect(styleOf(iconPart('eye-icon-slash')).height).toBe(layout.iconStroke)
  })
  it('is the secondary text colour, in light and in dark', () => {
    renderIcon(true)
    expect(styleOf(iconPart('eye-icon-outline')).borderColor).toBe(lightPalette.textSecondary)
    expect(styleOf(iconPart('eye-icon-pupil')).backgroundColor).toBe(lightPalette.textSecondary)
    expect(styleOf(iconPart('eye-icon-slash')).backgroundColor).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(iconPart('eye-icon-outline')).borderColor).toBe(darkPalette.textSecondary)
    expect(styleOf(iconPart('eye-icon-pupil')).backgroundColor).toBe(darkPalette.textSecondary)
    expect(styleOf(iconPart('eye-icon-slash')).backgroundColor).toBe(darkPalette.textSecondary)
  })
})
