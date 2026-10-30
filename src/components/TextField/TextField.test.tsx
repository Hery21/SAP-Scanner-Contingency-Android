import { fireEvent, render, screen } from '@testing-library/react-native'
import { useState } from 'react'
import { Text } from 'react-native'
import {
  darkPalette,
  layout,
  lightPalette,
  opacity,
  radius,
  spacing,
  typography,
} from '../../theme/tokens'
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

// A field that keeps its own value, as a screen does, to prove that the label moves when the user types.
function Controlled() {
  const [value, setValue] = useState('')
  return (
    <Themed>
      <TextField label="User name" value={value} onChangeText={setValue} testID="field" />
    </Themed>
  )
}

const label = () => styleOf(screen.getByTestId('field-label'))
const labelTop = () => styleOf(screen.getByTestId('field-label-box')).top
const box = () => styleOf(screen.getByTestId('field-box'))
const RESTING_TOP =
  (layout.floatingFieldHeight - 2 * layout.borderWidth - typography.lineHeight.bodyLarge) / 2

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
    expect(box().opacity).toBe(opacity.disabled)
  })
  it('can be edited otherwise, and is not faded', () => {
    renderField()
    expect(screen.getByTestId('field').props.editable).toBe(true)
    expect(box().opacity).toBe(1)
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
  it('is as tall as the floating field of the theme, which is more than a touch target', () => {
    renderField()
    expect(box().height).toBe(layout.floatingFieldHeight)
    expect(box().minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(layout.floatingFieldHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
  it('shows what it is given at the right end of the box', () => {
    renderField({ endAdornment: <Text>adornment</Text> })
    expect(screen.getByText('adornment')).toBeTruthy()
  })
})

describe('TextField: the floating label', () => {
  it('is the size of the text and in the middle of the box while the field is empty and not focused', () => {
    renderField()
    expect(label().fontSize).toBe(typography.size.bodyLarge)
    expect(label().lineHeight).toBe(typography.lineHeight.bodyLarge)
    expect(labelTop()).toBe(RESTING_TOP)
  })
  it('moves to the top of the box, smaller, when the field is focused', () => {
    renderField()
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(label().fontSize).toBe(typography.size.caption)
    expect(label().lineHeight).toBe(typography.lineHeight.caption)
    expect(labelTop()).toBe(spacing.xs)
    expect(labelTop()).toBeLessThan(RESTING_TOP)
  })
  it('goes back to its place when the field loses focus with nothing in it', () => {
    renderField()
    fireEvent(screen.getByTestId('field'), 'focus')
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(label().fontSize).toBe(typography.size.bodyLarge)
    expect(labelTop()).toBe(RESTING_TOP)
  })
  it('stays at the top while the field has a value, also when it is not focused', () => {
    renderField({ value: 'operator' })
    expect(label().fontSize).toBe(typography.size.caption)
    expect(labelTop()).toBe(spacing.xs)
  })
  it('moves to the top when the user types, and stays there after the focus has gone', () => {
    render(<Controlled />)
    expect(labelTop()).toBe(RESTING_TOP)
    fireEvent(screen.getByTestId('field'), 'focus')
    fireEvent.changeText(screen.getByTestId('field'), 'a')
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(label().fontSize).toBe(typography.size.caption)
    expect(labelTop()).toBe(spacing.xs)
  })
  it('comes back when the user has deleted everything and the focus is gone', () => {
    render(<Controlled />)
    fireEvent.changeText(screen.getByTestId('field'), 'a')
    fireEvent.changeText(screen.getByTestId('field'), '')
    expect(labelTop()).toBe(RESTING_TOP)
  })
  it('does not take the touches that are meant for the input', () => {
    renderField()
    const holder = screen.getByTestId('field-label-box')
    // React Native may keep pointerEvents as a prop or move it into the style, so either is accepted.
    const found =
      holder.props.pointerEvents ?? (styleOf(holder) as { pointerEvents?: string }).pointerEvents
    expect(found).toBe('none')
  })
  it('uses the theme font', () => {
    renderField()
    expect(label().fontFamily).toBe('Inter_400Regular')
    expect(styleOf(screen.getByTestId('field')).fontFamily).toBe('Inter_400Regular')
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

describe('TextField: colours and shape come from the theme, in both colour schemes', () => {
  it('has the pale fill, the field border and the 8 point corner of the legacy field', () => {
    renderField()
    expect(box().backgroundColor).toBe(lightPalette.fieldFill)
    expect(box().borderColor).toBe(lightPalette.fieldBorder)
    expect(box().borderWidth).toBe(layout.borderWidth)
    expect(box().borderRadius).toBe(radius.medium)
  })
  it('has the field border when it is resting, the primary colour when it is focused, and the error colour with an error', () => {
    renderField()
    expect(box().borderColor).toBe(lightPalette.fieldBorder)
    expect(label().color).toBe(lightPalette.textSecondary)
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(box().borderColor).toBe(lightPalette.primary)
    expect(label().color).toBe(lightPalette.primary)
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(box().borderColor).toBe(lightPalette.fieldBorder)
  })
  it('has the error colour with an error, also when it is focused, and keeps the width of the border', () => {
    renderField({ error: 'No.' })
    expect(box().borderColor).toBe(lightPalette.error)
    expect(label().color).toBe(lightPalette.error)
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(box().borderColor).toBe(lightPalette.error)
    expect(box().borderWidth).toBe(layout.borderWidth)
    expect(styleOf(screen.getByTestId('field-error')).color).toBe(lightPalette.error)
  })
  it('keeps the width of the border and the size of the box in every state, so nothing moves when the focus changes', () => {
    renderField()
    const before = { width: box().borderWidth, height: box().height }
    fireEvent(screen.getByTestId('field'), 'focus')
    expect({ width: box().borderWidth, height: box().height }).toEqual(before)
  })
  it('follows the dark theme', () => {
    renderField({ error: 'No.' })
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(box().backgroundColor).toBe(darkPalette.fieldFill)
    expect(box().borderColor).toBe(darkPalette.error)
    expect(styleOf(screen.getByTestId('field')).color).toBe(darkPalette.text)
    expect(label().color).toBe(darkPalette.error)
  })
  it('has the dark field border in the dark theme when there is no error', () => {
    renderField()
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(box().borderColor).toBe(darkPalette.fieldBorder)
    expect(label().color).toBe(darkPalette.textSecondary)
  })
})
