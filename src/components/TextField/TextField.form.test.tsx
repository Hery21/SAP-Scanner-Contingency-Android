import { render, screen } from '@testing-library/react-native'
import { Themed } from '../componentTestSupport'
import { TextField, type TextFieldProps } from './TextField'

// The keyboard of a field, for the form fields of the PRD (unit 7.2). The blur callback is in TextField.form.interaction.test.tsx: it needs events.
function renderField(props: Partial<TextFieldProps> = {}) {
  render(
    <Themed>
      <TextField label="Quantity" value="" onChangeText={jest.fn()} testID="field" {...props} />
    </Themed>,
  )
}

describe('TextField: the keyboard', () => {
  it('opens the number keyboard when it is asked to', () => {
    renderField({ keyboardType: 'number-pad' })
    expect(screen.getByTestId('field').props.keyboardType).toBe('number-pad')
  })
  it('leaves the keyboard to the platform when it is not asked, as before', () => {
    renderField()
    expect(screen.getByTestId('field').props.keyboardType).toBeUndefined()
  })
  it('opens the normal keyboard when it is asked to', () => {
    renderField({ keyboardType: 'default' })
    expect(screen.getByTestId('field').props.keyboardType).toBe('default')
  })
  it('still shows the label, the value and the error as before', () => {
    renderField({ value: '00123', error: 'Quantity is required', keyboardType: 'number-pad' })
    expect(screen.getByTestId('field').props.value).toBe('00123')
    expect(screen.getByTestId('field-label').props.children).toBe('Quantity')
    expect(screen.getByTestId('field-error').props.children).toBe('Quantity is required')
  })
})
