import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { HeaderBackButton, type HeaderBackButtonProps } from './HeaderBackButton'

function renderBack(props: Partial<HeaderBackButtonProps> = {}) {
  const onPress = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <HeaderBackButton label="Back" onPress={onPress} testID="back" {...props} />
    </Themed>,
  )
  return { onPress }
}

describe('HeaderBackButton', () => {
  it('is a button that is named by its label, and shows no text', () => {
    renderBack()
    expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy()
    expect(screen.queryByText('Back')).toBeNull()
  })
  it('calls onPress once when it is pressed', () => {
    const { onPress } = renderBack()
    fireEvent.press(screen.getByTestId('back'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
  it('is as big as a touch target', () => {
    renderBack()
    const style = styleOf(screen.getByTestId('back'))
    expect(style.width).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(style.height).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
  it('draws a chevron that points left, with the icon stroke of the theme', () => {
    renderBack()
    const chevron = styleOf(screen.getByTestId('back-chevron'))
    expect(chevron.borderLeftWidth).toBe(layout.iconStroke)
    expect(chevron.borderBottomWidth).toBe(layout.iconStroke)
    expect(chevron.transform).toEqual([{ rotate: '45deg' }])
  })
  it('draws the chevron in the text colour when it is given no colour, in light and in dark', () => {
    renderBack()
    expect(styleOf(screen.getByTestId('back-chevron')).borderColor).toBe(lightPalette.text)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('back-chevron')).borderColor).toBe(darkPalette.text)
  })
  it('draws the chevron in the colour it is given, which the navy header gives it', () => {
    renderBack({ color: '#ffffff' })
    expect(styleOf(screen.getByTestId('back-chevron')).borderColor).toBe('#ffffff')
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('back-chevron')).borderColor).toBe('#ffffff')
  })
  it('gives no id to the chevron when it is given none', () => {
    render(
      <Themed>
        <HeaderBackButton label="Back" onPress={jest.fn()} />
      </Themed>,
    )
    expect(screen.queryByTestId('back-chevron')).toBeNull()
    expect(screen.getByRole('button', { name: 'Back' })).toBeTruthy()
  })
})
