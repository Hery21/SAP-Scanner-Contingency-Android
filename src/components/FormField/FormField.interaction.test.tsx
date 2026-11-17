import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { F } from '../../spec/fields'
import type { FieldDef, Option, UserProfile } from '../../spec/types'
import { freezeAnimations } from '../animationTestSupport'
import { Themed } from '../componentTestSupport'
import { FormField, type FormFieldProps } from './FormField'

// Typing, choosing and leaving a field: what the form is told.
const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

const USER: UserProfile = { whCode: 'A01', whLoc: 'L01', loading: 'X' }
const GRADES: readonly Option[] = [
  { value: 'SG1', label: { en: 'SG1', id: 'SG1' } },
  { value: 'SG2', label: { en: 'SG2 - Export', id: 'SG2 - Ekspor' } },
]
const PASSWORD: FieldDef = {
  id: 'password',
  kind: 'text',
  label: { en: 'Password', id: 'Kata sandi' },
  secure: true,
}
const hidden = { includeHiddenElements: true }

function setup(field: FieldDef, options: Partial<FormFieldProps> & { language?: Language } = {}) {
  const { language, ...props } = options
  const onChange = jest.fn()
  const onBlur = jest.fn()
  render(
    <Themed>
      <I18nProvider initialLanguage={language}>
        <FormField
          field={field}
          value=""
          onChange={onChange}
          onBlur={onBlur}
          error={null}
          user={USER}
          grades={GRADES}
          {...props}
        />
      </I18nProvider>
    </Themed>,
  )
  return { onChange, onBlur }
}

describe('FormField: a text field', () => {
  it('tells the form what was typed, with the id of the field', () => {
    const { onChange } = setup(F.transId)
    fireEvent.changeText(screen.getByTestId('field-transId'), 'B 9123 XY')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('transId', 'B 9123 XY')
  })
  it('tells the form what was typed in a number field as text, with its zeros', () => {
    const { onChange } = setup(F.containerId)
    fireEvent.changeText(screen.getByTestId('field-containerId'), '00123')
    expect(onChange).toHaveBeenCalledWith('containerId', '00123')
  })
  it('tells the form that the field was left, with the id of the field, and not before', () => {
    const { onBlur } = setup(F.transId)
    fireEvent(screen.getByTestId('field-transId'), 'focus')
    expect(onBlur).not.toHaveBeenCalled()
    fireEvent(screen.getByTestId('field-transId'), 'blur')
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(onBlur).toHaveBeenCalledWith('transId')
  })
  it('works without a callback for the blur', () => {
    setup(F.transId, { onBlur: undefined })
    expect(() => fireEvent(screen.getByTestId('field-transId'), 'blur')).not.toThrow()
  })
})

describe('FormField: a password field', () => {
  it('tells the form what was typed, and shows it when the toggle is pressed', () => {
    const { onChange } = setup(PASSWORD)
    fireEvent.changeText(screen.getByTestId('field-password'), 'secret')
    expect(onChange).toHaveBeenCalledWith('password', 'secret')
    fireEvent.press(screen.getByLabelText('Tampilkan kata sandi'))
    expect(screen.getByTestId('field-password').props.secureTextEntry).toBe(false)
  })
})

describe('FormField: a dropdown', () => {
  it('opens a list with the choices, with the title in the language of the moment', () => {
    setup(F.plant)
    fireEvent.press(screen.getByTestId('field-plant'))
    expect(screen.getByTestId('field-plant-title', hidden).props.children).toBe('Pilih Plant')
    expect(screen.getAllByRole('radio', hidden).map((row) => row.props.accessibilityLabel)).toEqual(
      ['5100', '5103', '5120'],
    )
  })
  it('has the title in English, and the choices of the server in English', () => {
    setup(F.specialGrade, { language: 'en' })
    fireEvent.press(screen.getByTestId('field-specialGrade'))
    expect(screen.getByTestId('field-specialGrade-title', hidden).props.children).toBe(
      'Choose Special Grade',
    )
    expect(screen.getAllByRole('radio', hidden).map((row) => row.props.accessibilityLabel)).toEqual(
      ['SG1', 'SG2 - Export'],
    )
  })
  it('tells the form the choice, with the id of the field, and that the field was left', () => {
    const { onChange, onBlur } = setup(F.plant)
    fireEvent.press(screen.getByTestId('field-plant'))
    fireEvent.press(screen.getByTestId('field-plant-option-5103', hidden))
    expect(onChange).toHaveBeenCalledWith('plant', '5103')
    expect(onBlur).toHaveBeenCalledWith('plant')
  })
  it('tells the form that the field was left when the list is closed without a choice, and no choice', () => {
    const { onChange, onBlur } = setup(F.plant)
    fireEvent.press(screen.getByTestId('field-plant'))
    fireEvent.press(screen.getByTestId('field-plant-close', hidden))
    expect(onChange).not.toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledWith('plant')
  })
  it('marks the chosen choice in the list', () => {
    setup(F.plant, { value: '5120' })
    fireEvent.press(screen.getByTestId('field-plant'))
    expect(
      screen.getAllByRole('radio', hidden).map((row) => row.props.accessibilityState.checked),
    ).toEqual([false, false, true])
  })
  it('does not open for WH Code, which comes from the account, and tells the form nothing', () => {
    const { onChange, onBlur } = setup(F.whCode, { value: 'A01' })
    fireEvent.press(screen.getByTestId('field-whCode'))
    expect(screen.queryByTestId('field-whCode-sheet', hidden)).toBeNull()
    expect(onChange).not.toHaveBeenCalled()
    expect(onBlur).not.toHaveBeenCalled()
  })
  it('says that there is nothing to choose for the special grade until the server has given the list', () => {
    setup(F.specialGrade, { grades: [] })
    fireEvent.press(screen.getByTestId('field-specialGrade'))
    expect(screen.getByTestId('field-specialGrade-none', hidden).props.children).toBe(
      'Tidak ada pilihan.',
    )
  })
})
