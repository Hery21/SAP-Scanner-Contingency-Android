import { fireEvent, render, screen } from '@testing-library/react-native'
import { Text } from 'react-native'
import { darkPalette, lightPalette, radius, shadow } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { FormSection } from './FormSection'

function renderSection() {
  render(
    <Themed>
      <ThemeToggle />
      <FormSection title="Warehouse Information" testID="section">
        <Text>a field</Text>
      </FormSection>
    </Themed>,
  )
}

describe('FormSection', () => {
  it('shows its title as a heading above what it holds', () => {
    renderSection()
    expect(screen.getByRole('header', { name: 'Warehouse Information' })).toBeTruthy()
    expect(screen.getByText('a field')).toBeTruthy()
  })

  it('is a raised card with the tile radius', () => {
    renderSection()
    const style = styleOf(screen.getByTestId('section'))
    expect(style.borderRadius).toBe(radius.tile)
    expect(style.backgroundColor).toBe(lightPalette.surfaceRaised)
    expect(style.borderColor).toBe(lightPalette.border)
    expect(style.shadowColor).toBe(shadow.card.shadowColor)
  })

  it('follows the dark theme', () => {
    renderSection()
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('section')).backgroundColor).toBe(darkPalette.surfaceRaised)
    expect(styleOf(screen.getByText('Warehouse Information')).color).toBe(darkPalette.text)
  })
})
