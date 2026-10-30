import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { TextField, type TextFieldProps } from './TextField'

function renderField(props: Partial<TextFieldProps> = {}) {
  const onChangeText = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <TextField label="User name" value="" onChangeText={onChangeText} testID="field" {...props} />
    </Themed>,
  )
  return { onChangeText }
}

describe('TextField', () => {
  it('shows its label, and names the input by it for a screen reader', () => {
    renderField()
    expect(screen.getByText('User name')).toBeTruthy()
    expect(screen.getByLabelText('User name')).toBeTruthy()
  })

  it('shows the value', () => {
    renderField({ value: 'operator' })
    expect(screen.getByTestId('field').props.value).toBe('operator')
  })

  it('reports what is typed', () => {
    const { onChangeText } = renderField()
    fireEvent.changeText(screen.getByTestId('field'), 'abc')
    expect(onChangeText).toHaveBeenCalledWith('abc')
  })

  it('reports the Return key', () => {
    const onSubmitEditing = jest.fn()
    renderField({ onSubmitEditing })
    fireEvent(screen.getByTestId('field'), 'submitEditing')
    expect(onSubmitEditing).toHaveBeenCalledTimes(1)
  })

  it('cannot be edited when it is disabled, and is faded', () => {
    renderField({ disabled: true })
    expect(screen.getByTestId('field').props.editable).toBe(false)
    expect(styleOf(screen.getByTestId('field')).opacity).toBeLessThan(1)
  })

  it('can be edited otherwise', () => {
    renderField()
    expect(screen.getByTestId('field').props.editable).toBe(true)
  })

  it('hides the characters when asked to', () => {
    renderField({ secureTextEntry: true })
    expect(screen.getByTestId('field').props.secureTextEntry).toBe(true)
  })

  it('passes the keyboard hints on', () => {
    renderField({
      autoCapitalize: 'none',
      autoCorrect: false,
      autoComplete: 'username',
      returnKeyType: 'next',
    })
    const props = screen.getByTestId('field').props
    expect(props.autoCapitalize).toBe('none')
    expect(props.autoCorrect).toBe(false)
    expect(props.autoComplete).toBe('username')
    expect(props.returnKeyType).toBe('next')
  })

  it('is as tall as a touch target', () => {
    renderField()
    const style = styleOf(screen.getByTestId('field'))
    expect(style.height).toBe(layout.fieldHeight)
    expect(style.minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
})

describe('TextField: the error', () => {
  it('shows no error by default', () => {
    renderField()
    expect(screen.queryByTestId('field-error')).toBeNull()
  })

  it('shows the error under the field, announced to a screen reader', () => {
    renderField({ error: 'The user name is required.' })
    const error = screen.getByTestId('field-error')
    expect(error.props.children).toBe('The user name is required.')
    expect(error.props.accessibilityRole).toBe('alert')
  })

  it('shows no error for an empty text', () => {
    renderField({ error: '' })
    expect(screen.queryByTestId('field-error')).toBeNull()
  })
})

describe('TextField: colours come from the theme, in both colour schemes', () => {
  it('has the border colour when it is resting, the primary colour when it is focused, and the error colour with an error', () => {
    renderField()
    expect(styleOf(screen.getByTestId('field')).borderColor).toBe(lightPalette.border)
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(styleOf(screen.getByTestId('field')).borderColor).toBe(lightPalette.primary)
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(styleOf(screen.getByTestId('field')).borderColor).toBe(lightPalette.border)
  })

  it('has the error colour with an error, also when it is focused', () => {
    renderField({ error: 'No.' })
    expect(styleOf(screen.getByTestId('field')).borderColor).toBe(lightPalette.error)
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(styleOf(screen.getByTestId('field')).borderColor).toBe(lightPalette.error)
    expect(styleOf(screen.getByTestId('field-error')).color).toBe(lightPalette.error)
  })

  it('follows the dark theme', () => {
    renderField({ error: 'No.' })
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    const input = styleOf(screen.getByTestId('field'))
    expect(input.backgroundColor).toBe(darkPalette.surface)
    expect(input.color).toBe(darkPalette.text)
    expect(input.borderColor).toBe(darkPalette.error)
    expect(styleOf(screen.getByText('User name')).color).toBe(darkPalette.text)
  })

  it('uses the theme font', () => {
    renderField()
    expect(styleOf(screen.getByTestId('field')).fontFamily).toBe('Inter_400Regular')
  })
})
