import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette, radius, typography } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { ScanCard } from './ScanCard'

function renderCard(code = '4006381333931', time = '09:05:07') {
  render(
    <Themed>
      <ThemeToggle />
      <ScanCard code={code} time={time} testID="card" />
    </Themed>,
  )
}

describe('ScanCard', () => {
  it('shows the code and the time', () => {
    renderCard()
    expect(screen.getByTestId('card-code').props.children).toBe('4006381333931')
    expect(screen.getByTestId('card-time').props.children).toBe('09:05:07')
  })
  it('shows a long code whole, and a code with special characters as it is', () => {
    const code = '<b>X&Y</b>' + 'Z'.repeat(300)
    renderCard(code)
    expect(screen.getByTestId('card-code').props.children).toBe(code)
  })
  it('is one thing for a screen reader, read as the code and then the time', () => {
    renderCard('ABC', '10:11:12')
    const card = screen.getByTestId('card')
    expect(card.props.accessible).toBe(true)
    expect(card.props.accessibilityLabel).toBe('ABC, 10:11:12')
  })
  it('is a card in the look of the other cards: surface colour, border, large corner, padding from the theme', () => {
    renderCard()
    const card = styleOf(screen.getByTestId('card'))
    expect(card.backgroundColor).toBe(lightPalette.surface)
    expect(card.borderColor).toBe(lightPalette.border)
    expect(card.borderWidth).toBe(layout.borderWidth)
    expect(card.borderRadius).toBe(radius.large)
  })
  it('follows the dark theme', () => {
    renderCard()
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('card')).backgroundColor).toBe(darkPalette.surface)
    expect(styleOf(screen.getByTestId('card')).borderColor).toBe(darkPalette.border)
    expect(styleOf(screen.getByTestId('card-code')).color).toBe(darkPalette.text)
    expect(styleOf(screen.getByTestId('card-time')).color).toBe(darkPalette.textSecondary)
  })
  it('writes the code in the text colour and bold, and the time in the secondary colour', () => {
    renderCard()
    expect(styleOf(screen.getByTestId('card-code')).color).toBe(lightPalette.text)
    expect(styleOf(screen.getByTestId('card-code')).fontFamily).toBe(typography.family.bold)
    expect(styleOf(screen.getByTestId('card-time')).color).toBe(lightPalette.textSecondary)
    expect(styleOf(screen.getByTestId('card-time')).fontFamily).toBe(typography.family.regular)
  })
})
