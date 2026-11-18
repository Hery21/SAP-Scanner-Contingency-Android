import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette, opacity, radius } from '../../theme/tokens'
import {
  TOGGLE_THEME,
  ThemeToggle,
  Themed,
  isBusy,
  isDisabled,
  styleOf,
} from '../componentTestSupport'
import { Button, type ButtonProps } from './Button'

function renderButton(props: Partial<ButtonProps> = {}) {
  const onPress = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <Button label="Save" onPress={onPress} testID="save" {...props} />
    </Themed>,
  )
  return { onPress }
}

describe('Button', () => {
  it('shows its label and is a button for a screen reader, named by the label', () => {
    renderButton()
    expect(screen.getByText('Save')).toBeTruthy()
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeTruthy()
  })

  it('calls onPress once when it is pressed', () => {
    const { onPress } = renderButton()
    fireEvent.press(screen.getByText('Save'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('does nothing when it is disabled, and says so to a screen reader', () => {
    const { onPress } = renderButton({ disabled: true })
    fireEvent.press(screen.getByText('Save'))
    expect(onPress).not.toHaveBeenCalled()
    expect(isDisabled(screen.getByTestId('save'))).toBe(true)
  })

  it('does nothing while it is loading, shows a spinner, and says that it is busy', () => {
    const { onPress } = renderButton({ loading: true })
    fireEvent.press(screen.getByText('Save'))
    expect(onPress).not.toHaveBeenCalled()
    expect(screen.getByTestId('save-spinner')).toBeTruthy()
    expect(isBusy(screen.getByTestId('save'))).toBe(true)
  })

  it('has no spinner and is not busy when it is not loading', () => {
    renderButton()
    expect(screen.queryByTestId('save-spinner')).toBeNull()
    expect(isBusy(screen.getByTestId('save'))).toBe(false)
    expect(isDisabled(screen.getByTestId('save'))).toBe(false)
  })

  it('is at least as tall as the smallest touch target', () => {
    renderButton()
    expect(styleOf(screen.getByTestId('save')).minHeight).toBeGreaterThanOrEqual(
      layout.touchTargetMinimum,
    )
  })

  it('is faded when it is disabled', () => {
    renderButton({ disabled: true })
    expect(styleOf(screen.getByTestId('save')).opacity).toBe(opacity.disabled)
  })
})

describe('Button: colours come from the theme, in both colour schemes', () => {
  it('is filled with the primary colour as a primary button, in light and in dark', () => {
    renderButton()
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(lightPalette.primary)
    expect(styleOf(screen.getByText('Save')).color).toBe(lightPalette.onPrimary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(darkPalette.primary)
    expect(styleOf(screen.getByText('Save')).color).toBe(darkPalette.onPrimary)
  })

  it('is a tonal button as a secondary button, with no outline, in light and in dark', () => {
    renderButton({ variant: 'secondary' })
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(lightPalette.primaryContainer)
    expect(styleOf(screen.getByTestId('save')).borderWidth).toBe(0)
    expect(styleOf(screen.getByText('Save')).color).toBe(lightPalette.onPrimaryContainer)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(darkPalette.primaryContainer)
    expect(styleOf(screen.getByText('Save')).color).toBe(darkPalette.onPrimaryContainer)
  })

  it('is a pill, as Material 3 draws buttons', () => {
    renderButton()
    expect(styleOf(screen.getByTestId('save')).borderRadius).toBe(radius.pill)
  })

  it('uses the theme font', () => {
    renderButton()
    expect(styleOf(screen.getByText('Save')).fontFamily).toBe('Inter_600SemiBold')
  })
})
