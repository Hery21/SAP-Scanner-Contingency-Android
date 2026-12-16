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
import { freezeAnimations } from '../animationTestSupport'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { LABEL_MOVE_MS } from './floatingLabel'
import { TextField, type TextFieldProps } from './TextField'

const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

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
const labelBox = () => styleOf(screen.getByTestId('field-label-box'))
const box = () => styleOf(screen.getByTestId('field-box'))
const RESTING_TOP =
  (layout.floatingFieldHeight - 2 * layout.borderWidth - typography.lineHeight.bodyLarge) / 2

// The last move that was started: where it goes and how long it takes.
const lastMove = () => animations.timing.mock.calls.at(-1)?.[1]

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
  it('keeps what is in the box inside it: Android must not lift the children out when the opacity changes', () => {
    // Lifted children were moved back into the box when a log-in was sent, and the app crashed (child already has a parent).
    renderField()
    expect(screen.getByTestId('field-box').props.collapsable).toBe(false)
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
  it('is drawn at the size of the text, in the middle of the box, while the field is empty and not focused', () => {
    renderField()
    expect(label().fontSize).toBe(typography.size.bodyLarge)
    expect(label().lineHeight).toBe(typography.lineHeight.bodyLarge)
    expect(labelBox().top).toBe(RESTING_TOP)
  })
  it('grows and shrinks from its top-left corner, so it stays under the left edge of the text', () => {
    renderField()
    expect(labelBox().transformOrigin).toBe('left top')
  })
  it('is always drawn at the size of the text: the animation scales it, the size does not jump', () => {
    renderField()
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(label().fontSize).toBe(typography.size.bodyLarge)
    expect(label().lineHeight).toBe(typography.lineHeight.bodyLarge)
    expect(labelBox().top).toBe(RESTING_TOP)
  })
  it('does not move at all when the field is shown', () => {
    renderField()
    expect(animations.timing).not.toHaveBeenCalled()
  })
  it('does not move when it is shown with a value in it: it is already up', () => {
    renderField({ value: 'operator' })
    expect(animations.timing).not.toHaveBeenCalled()
  })
  it('moves up when the field is focused', () => {
    renderField()
    fireEvent(screen.getByTestId('field'), 'focus')
    expect(animations.timing).toHaveBeenCalledTimes(1)
    expect(lastMove()).toEqual(expect.objectContaining({ toValue: 1, duration: LABEL_MOVE_MS }))
    expect(animations.start).toHaveBeenCalledTimes(1)
  })
  it('moves back down when the field loses focus with nothing in it', () => {
    renderField()
    fireEvent(screen.getByTestId('field'), 'focus')
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(animations.timing).toHaveBeenCalledTimes(2)
    expect(lastMove()).toEqual(expect.objectContaining({ toValue: 0 }))
  })
  it('moves up when the user types, and stays up after the focus has gone', () => {
    render(<Controlled />)
    fireEvent(screen.getByTestId('field'), 'focus')
    fireEvent.changeText(screen.getByTestId('field'), 'a')
    fireEvent(screen.getByTestId('field'), 'blur')
    expect(animations.timing).toHaveBeenCalledTimes(1)
    expect(lastMove()).toEqual(expect.objectContaining({ toValue: 1 }))
  })
  it('moves up when a value arrives without a focus, as when the form is filled in for the user', () => {
    render(<Controlled />)
    fireEvent.changeText(screen.getByTestId('field'), 'a')
    expect(animations.timing).toHaveBeenCalledTimes(1)
    expect(lastMove()).toEqual(expect.objectContaining({ toValue: 1 }))
  })
  it('comes back down when the user has deleted everything and the focus is gone', () => {
    render(<Controlled />)
    fireEvent.changeText(screen.getByTestId('field'), 'a')
    fireEvent.changeText(screen.getByTestId('field'), '')
    expect(animations.timing).toHaveBeenCalledTimes(2)
    expect(lastMove()).toEqual(expect.objectContaining({ toValue: 0 }))
  })
  it('stops its move when the field goes away', () => {
    renderField()
    fireEvent(screen.getByTestId('field'), 'focus')
    screen.unmount()
    expect(animations.stop).toHaveBeenCalledTimes(1)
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

describe('TextField: the focus rectangle of the browser', () => {
  it('adds no outline reset on a phone (the tests run as one)', () => {
    renderField()
    const style = styleOf(screen.getByTestId('field')) as unknown as { outlineStyle?: string }
    expect(style.outlineStyle).toBeUndefined()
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
  it('has the field border when it is resting, the primary colour when it is focused, and the field border again after', () => {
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
  it('keeps the space under the label for the text, so the text does not meet the floated label', () => {
    renderField({ value: 'operator' })
    expect(styleOf(screen.getByTestId('field')).paddingTop).toBe(spacing.xl)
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

describe('TextField: inline', () => {
  it('puts the label at the left of a plain box, with no floating label', () => {
    renderField({ inline: true })
    expect(screen.getByTestId('field-label').props.children).toBe('User name')
    expect(screen.queryByTestId('field-label-box')).toBeNull()
    expect(screen.getByLabelText('User name')).toBeTruthy()
    expect(box().height).toBe(layout.touchTargetMinimum)
  })
})

describe('TextField: the log-in look', () => {
  it('has a thicker border and rounder corners when it is prominent', () => {
    renderField({ prominent: true })
    const box = styleOf(screen.getByTestId('field-box'))
    expect(box.borderWidth).toBe(layout.inputBorderWidth)
    expect(box.borderRadius).toBe(radius.button)
  })
  it('turns the border red without any text under it when it is invalid', () => {
    renderField({ invalid: true })
    expect(styleOf(screen.getByTestId('field-box')).borderColor).toBe(lightPalette.error)
    expect(screen.queryByTestId('field-error')).toBeNull()
  })
})
