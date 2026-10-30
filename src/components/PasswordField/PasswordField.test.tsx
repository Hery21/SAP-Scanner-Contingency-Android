import { fireEvent, render, screen } from '@testing-library/react-native'
import { Themed, isDisabled } from '../componentTestSupport'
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

  it('shows the text of the toggle on screen, and it is a button', () => {
    renderPassword()
    expect(screen.getByText('Show password')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Show password' })).toBeTruthy()
  })

  it('reports what is typed, and the label names the input', () => {
    const { onChangeText } = renderPassword()
    fireEvent.changeText(screen.getByLabelText('Password'), 'secret')
    expect(onChangeText).toHaveBeenCalledWith('secret')
  })

  it('shows an error under the field', () => {
    renderPassword({ error: 'Wrong.' })
    expect(screen.getByTestId('password-error').props.children).toBe('Wrong.')
  })

  it('cannot be edited, and the toggle is off, when it is disabled', () => {
    renderPassword({ disabled: true })
    expect(screen.getByTestId('password').props.editable).toBe(false)
    expect(isDisabled(screen.getByTestId('password-toggle'))).toBe(true)
  })

  it('reports the Return key', () => {
    const onSubmitEditing = jest.fn()
    renderPassword({ onSubmitEditing })
    fireEvent(screen.getByTestId('password'), 'submitEditing')
    expect(onSubmitEditing).toHaveBeenCalledTimes(1)
  })
})
