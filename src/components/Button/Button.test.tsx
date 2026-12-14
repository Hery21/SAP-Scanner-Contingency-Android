import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette, opacity, radius, shadow } from '../../theme/tokens'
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

  it('is faded while it is loading', () => {
    renderButton({ loading: true })
    expect(styleOf(screen.getByTestId('save')).opacity).toBe(opacity.disabled)
  })

  it('is grey with grey text when it is disabled, in both colour schemes', () => {
    renderButton({ disabled: true })
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(lightPalette.disabled)
    expect(styleOf(screen.getByText('Save')).color).toBe(lightPalette.textDisabled)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(darkPalette.disabled)
    expect(styleOf(screen.getByText('Save')).color).toBe(darkPalette.textDisabled)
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

  it('is an outlined button as a secondary button, with primary text, in light and in dark', () => {
    renderButton({ variant: 'secondary' })
    const outlined = () => styleOf(screen.getByTestId('save'))
    expect(outlined().backgroundColor).toBe('transparent')
    expect(outlined().borderWidth).toBe(layout.borderWidth)
    expect(outlined().borderColor).toBe(lightPalette.primary)
    expect(styleOf(screen.getByText('Save')).color).toBe(lightPalette.primary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(outlined().borderColor).toBe(darkPalette.primary)
    expect(styleOf(screen.getByText('Save')).color).toBe(darkPalette.primary)
  })

  it('has a grey outline and grey text as a disabled secondary button', () => {
    renderButton({ variant: 'secondary', disabled: true })
    expect(styleOf(screen.getByTestId('save')).borderColor).toBe(lightPalette.border)
    expect(styleOf(screen.getByText('Save')).color).toBe(lightPalette.textDisabled)
  })

  it('has the rounded corners of the Visual Dashboard and the card shadow when filled', () => {
    renderButton()
    expect(styleOf(screen.getByTestId('save')).borderRadius).toBe(radius.button)
    expect(styleOf(screen.getByTestId('save')).shadowColor).toBe(shadow.card.shadowColor)
  })

  it('has no shadow as a secondary button', () => {
    renderButton({ variant: 'secondary' })
    expect(styleOf(screen.getByTestId('save')).shadowColor).toBeUndefined()
  })

  it('uses the theme font', () => {
    renderButton()
    expect(styleOf(screen.getByText('Save')).fontFamily).toBe('Inter_600SemiBold')
  })
})

describe('Button: the navy variant of the log-in', () => {
  it('is navy, 64 high, with a bold white label and an icon before it', () => {
    renderButton({ variant: 'navy', icon: 'scan' })
    const button = styleOf(screen.getByTestId('save'))
    expect(button.backgroundColor).toBe(lightPalette.navy)
    expect(button.minHeight).toBe(layout.primaryButtonHeight)
    expect(styleOf(screen.getByText('Save')).color).toBe(lightPalette.onNavy)
    expect(styleOf(screen.getByText('Save')).fontFamily).toBe('Inter_700Bold')
    expect(screen.getByTestId('icon-scan', { includeHiddenElements: true })).toBeTruthy()
  })
  it('is faded and not grey while it is off, when it is asked to be faded', () => {
    renderButton({ variant: 'navy', disabled: true, faded: true })
    expect(styleOf(screen.getByTestId('save')).backgroundColor).toBe(lightPalette.navy)
    expect(styleOf(screen.getByTestId('save')).opacity).toBe(opacity.disabled)
  })
})
