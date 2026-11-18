import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette, radius, shadow } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { TaskTile } from './TaskTile'

function renderTile(onPress = jest.fn()) {
  render(
    <Themed>
      <ThemeToggle />
      <TaskTile label="APR SMG" icon="aprSmg" onPress={onPress} testID="tile" />
    </Themed>,
  )
  return onPress
}

describe('TaskTile', () => {
  it('is a button named by its label, with its icon above the label', () => {
    renderTile()
    expect(screen.getByRole('button', { name: 'APR SMG' })).toBeTruthy()
    expect(screen.getByText('APR SMG')).toBeTruthy()
    expect(screen.getByTestId('icon-aprSmg')).toBeTruthy()
  })

  it('calls onPress when it is pressed', () => {
    const onPress = renderTile()
    fireEvent.press(screen.getByTestId('tile'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('is a raised card with the tile radius and height of the Visual Dashboard', () => {
    renderTile()
    const style = styleOf(screen.getByTestId('tile'))
    expect(style.minHeight).toBe(layout.tileHeight)
    expect(style.borderRadius).toBe(radius.tile)
    expect(style.borderColor).toBe(lightPalette.border)
    expect(style.shadowColor).toBe(shadow.card.shadowColor)
  })

  it('follows the dark theme', () => {
    renderTile()
    expect(styleOf(screen.getByTestId('tile')).backgroundColor).toBe(lightPalette.surfaceRaised)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('tile')).backgroundColor).toBe(darkPalette.surfaceRaised)
    expect(styleOf(screen.getByText('APR SMG')).color).toBe(darkPalette.text)
  })
})
