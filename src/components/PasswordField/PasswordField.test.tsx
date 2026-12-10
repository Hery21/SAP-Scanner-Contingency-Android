import { fireEvent, render, screen, within } from '@testing-library/react-native'
import { layout } from '../../theme/tokens'
import { Themed, isDisabled, styleOf } from '../componentTestSupport'
import { PasswordField, type PasswordFieldProps } from './PasswordField'

function renderPassword(props: Partial<PasswordFieldProps> = {}) {
  const onChangeText = jest.fn()
  render(
    <Themed>
      <PasswordField
        label="Password"
        value=""
        onChangeText={onChangeText}
        showLabel="Show password"
        hideLabel="Hide password"
        testID="password"
        {...props}
      />
    </Themed>,
  )
  return { onChangeText }
}

const toggle = () => screen.getByTestId('password-toggle')
const eye = (name: 'eye' | 'eyeOff') => within(toggle()).queryByTestId('icon-' + name)

describe('PasswordField', () => {
  it('hides the characters at first, and offers to show them', () => {
    renderPassword()
    expect(screen.getByTestId('password').props.secureTextEntry).toBe(true)
    expect(screen.getByLabelText('Show password')).toBeTruthy()
    expect(screen.queryByLabelText('Hide password')).toBeNull()
  })
  it('shows the characters when asked to, and offers to hide them again', () => {
    renderPassword()
    fireEvent.press(screen.getByLabelText('Show password'))
    expect(screen.getByTestId('password').props.secureTextEntry).toBe(false)
    expect(screen.getByLabelText('Hide password')).toBeTruthy()
    expect(screen.queryByLabelText('Show password')).toBeNull()
  })
  it('hides the characters again', () => {
    renderPassword()
    fireEvent.press(screen.getByLabelText('Show password'))
    fireEvent.press(screen.getByLabelText('Hide password'))
    expect(screen.getByTestId('password').props.secureTextEntry).toBe(true)
  })
  it('has a toggle that is a button, named by its text, with no text of its own on screen', () => {
    renderPassword()
    expect(screen.getByRole('button', { name: 'Show password' })).toBeTruthy()
    expect(screen.queryByText('Show password')).toBeNull()
  })
  it('shows a crossed eye while the password is hidden, and an open eye while it is shown', () => {
    renderPassword()
    expect(eye('eyeOff')).not.toBeNull()
    fireEvent.press(toggle())
    expect(eye('eye')).not.toBeNull()
    expect(eye('eyeOff')).toBeNull()
    fireEvent.press(toggle())
    expect(eye('eyeOff')).not.toBeNull()
  })
  it('has a toggle that is at least as big as a touch target', () => {
    renderPassword()
    expect(styleOf(toggle()).width).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(styleOf(toggle()).height).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
  it('has the toggle inside the box of the field', () => {
    renderPassword()
    expect(within(screen.getByTestId('password-box')).getByTestId('password-toggle')).toBeTruthy()
  })
  it('reports what is typed, and the label names the input', () => {
    const { onChangeText } = renderPassword()
    fireEvent.changeText(screen.getByLabelText('Password'), 'secret')
    expect(onChangeText).toHaveBeenCalledWith('secret')
  })
  it('shows its label inside the field', () => {
    renderPassword()
    expect(within(screen.getByTestId('password-box')).getByText('Password')).toBeTruthy()
  })
  it('shows an error under the field', () => {
    renderPassword({ error: 'Wrong.' })
    expect(screen.getByTestId('password-error').props.children).toBe('Wrong.')
  })
  it('cannot be edited, and the toggle is off, when it is disabled', () => {
    renderPassword({ disabled: true })
    expect(screen.getByTestId('password').props.editable).toBe(false)
    expect(isDisabled(toggle())).toBe(true)
  })
  it('reports the Return key', () => {
    const onSubmitEditing = jest.fn()
    renderPassword({ onSubmitEditing })
    fireEvent(screen.getByTestId('password'), 'submitEditing')
    expect(onSubmitEditing).toHaveBeenCalledTimes(1)
  })
})
