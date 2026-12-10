import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { SCREENS } from '../../modules/registry'
import { F } from '../../spec/fields'
import type { FieldDef, Localized, Option, UserProfile } from '../../spec/types'
import { lightPalette } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { FormField, type FormFieldProps } from './FormField'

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
const REQUIRED: Localized = { en: 'Plant is required', id: 'Plant wajib diisi' }
const hidden = { includeHiddenElements: true }

type Options = Partial<FormFieldProps> & { language?: Language }
function renderField(field: FieldDef, options: Options = {}) {
  const { language, ...props } = options
  render(
    <Themed>
      <I18nProvider initialLanguage={language}>
        <FormField
          field={field}
          value=""
          onChange={jest.fn()}
          error={null}
          user={USER}
          {...props}
        />
      </I18nProvider>
    </Themed>,
  )
}

describe('FormField: a text field', () => {
  it('draws a text input with the label of the field in Indonesian at first', () => {
    renderField(F.deliverTo, { value: 'PT Maju' })
    const input = screen.getByTestId('field-deliverTo')
    expect(input.props.value).toBe('PT Maju')
    expect(input.props.accessibilityLabel).toBe('Dikirim ke')
    expect(screen.getByTestId('field-deliverTo-label').props.children).toBe('Dikirim ke')
  })
  it('draws the label in English when the language is English', () => {
    renderField(F.deliverTo, { language: 'en' })
    expect(screen.getByTestId('field-deliverTo').props.accessibilityLabel).toBe('Deliver To')
  })
  it.each([[F.quantity], [F.sloc], [F.odNumber], [F.odItem], [F.containerId]])(
    'opens the number keyboard for %p',
    (field) => {
      renderField(field)
      expect(screen.getByTestId('field-' + field.id).props.keyboardType).toBe('number-pad')
    },
  )
  it.each([[F.quantity], [F.sloc], [F.odNumber], [F.odItem], [F.containerId]])(
    'keeps only the digits that are typed in %p, and keeps the zeros',
    (field) => {
      const onChange = jest.fn()
      renderField(field, { onChange })
      fireEvent.changeText(screen.getByTestId('field-' + field.id), '0a1-2 3.4e')
      expect(onChange).toHaveBeenCalledWith(field.id, '01234')
    },
  )
  it('does not filter a text field that is not numeric', () => {
    const onChange = jest.fn()
    renderField(F.transId, { onChange })
    fireEvent.changeText(screen.getByTestId('field-transId'), 'B 9123 XY')
    expect(onChange).toHaveBeenCalledWith('transId', 'B 9123 XY')
  })
  it.each([[F.transId], [F.deliverTo], [F.material], [F.notaNo], [F.sealNo]])(
    'opens the normal keyboard for %p',
    (field) => {
      renderField(field)
      expect(screen.getByTestId('field-' + field.id).props.keyboardType).toBe('default')
    },
  )
  it('does not capitalise, correct or hide what is typed in a plain text field', () => {
    renderField(F.transId)
    const props = screen.getByTestId('field-transId').props
    expect(props.autoCapitalize).toBe('none')
    expect(props.autoCorrect).toBe(false)
    expect(props.secureTextEntry).toBeFalsy()
  })
  it('keeps the leading zeros of a typed number, which is text', () => {
    renderField(F.containerId, { value: '00123' })
    expect(screen.getByTestId('field-containerId').props.value).toBe('00123')
  })
  it('cannot be edited while it is disabled', () => {
    renderField(F.transId, { disabled: true })
    expect(screen.getByTestId('field-transId').props.editable).toBe(false)
  })
  it('can be edited otherwise', () => {
    renderField(F.transId)
    expect(screen.getByTestId('field-transId').props.editable).toBe(true)
  })
})

describe('FormField: a password field', () => {
  it('hides the characters and has the show toggle, named in the language of the moment', () => {
    renderField(PASSWORD, { value: 'secret' })
    expect(screen.getByTestId('field-password').props.secureTextEntry).toBe(true)
    expect(screen.getByLabelText('Tampilkan kata sandi')).toBeTruthy()
  })
  it('names the toggle in English too', () => {
    renderField(PASSWORD, { language: 'en' })
    expect(screen.getByLabelText('Show password')).toBeTruthy()
    expect(screen.getByTestId('field-password').props.accessibilityLabel).toBe('Password')
  })
  it('does not capitalise or correct a password', () => {
    renderField(PASSWORD)
    expect(screen.getByTestId('field-password').props.autoCapitalize).toBe('none')
    expect(screen.getByTestId('field-password').props.autoCorrect).toBe(false)
  })
})

describe('FormField: a dropdown', () => {
  it('draws a dropdown with the label of the chosen choice', () => {
    renderField(F.sourceStorage, { value: 'MKC' })
    expect(screen.getByTestId('field-sourceStorage-label').props.children).toBe(
      'Source Storage Type',
    )
    expect(screen.getByTestId('field-sourceStorage-value').props.children).toBe('MKC')
  })
  it('shows the placeholder in the language of the moment when nothing is chosen', () => {
    renderField(F.plant)
    expect(screen.getByTestId('field-plant-value').props.children).toBe('Pilih')
  })
  it('shows the placeholder in English', () => {
    renderField(F.plant, { language: 'en' })
    expect(screen.getByTestId('field-plant-value').props.children).toBe('Choose')
  })
  it('shows a port with its name, and a container type with its size', () => {
    renderField(F.portId, { value: 'IDKRC' })
    expect(screen.getByTestId('field-portId-value').props.children).toBe('IDKRC - Kerinci')
    renderField(F.containerType, { value: '999999920' })
    expect(screen.getByTestId('field-containerType-value').props.children).toBe('20FT')
  })
  it('fills WH Code and WH Location from the user, and locks them, with the line that says where they come from', () => {
    renderField(F.whCode, { value: 'A01' })
    expect(screen.getByTestId('field-whCode-value').props.children).toBe('A01')
    expect(screen.getByTestId('field-whCode').props.accessibilityRole).toBe('text')
    expect(screen.getByTestId('field-whCode-hint').props.children).toBe('Dari akun Anda')
    renderField(F.whLoc, { value: 'L01', language: 'en' })
    expect(screen.getByTestId('field-whLoc-label').props.children).toBe('WH Location')
    expect(screen.getByTestId('field-whLoc-hint').props.children).toBe('From your account')
  })
  it('names the warehouse location in Indonesian', () => {
    renderField(F.whLoc, { value: 'L01' })
    expect(screen.getByTestId('field-whLoc-label').props.children).toBe('Lokasi WH')
  })
  it('does not lock a dropdown that is not filled from the user', () => {
    renderField(F.plant, { value: '5100' })
    expect(screen.getByTestId('field-plant').props.accessibilityRole).toBe('button')
    expect(screen.queryByTestId('field-plant-hint')).toBeNull()
  })
  it('shows the choice of the server for the special grade, in the language of the moment', () => {
    renderField(F.specialGrade, { value: 'SG2', grades: GRADES })
    expect(screen.getByTestId('field-specialGrade-value').props.children).toBe('SG2 - Ekspor')
    renderField(F.specialGrade, { value: 'SG2', grades: GRADES, language: 'en' })
    expect(screen.getByTestId('field-specialGrade-value').props.children).toBe('SG2 - Export')
  })
  it('shows the value as it is when the list of the server is not here yet', () => {
    renderField(F.specialGrade, { value: 'SG2' })
    expect(screen.getByTestId('field-specialGrade-value').props.children).toBe('SG2')
  })
  it('has no lock on the special grade, which the operator chooses', () => {
    renderField(F.specialGrade, { grades: GRADES })
    expect(screen.getByTestId('field-specialGrade').props.accessibilityRole).toBe('button')
  })
})

describe('FormField: the error and the id', () => {
  it('shows the error in the language of the moment', () => {
    renderField(F.plant, { error: REQUIRED })
    expect(screen.getByTestId('field-plant-error').props.children).toBe('Plant wajib diisi')
    renderField(F.plant, { error: REQUIRED, language: 'en' })
    expect(screen.getByTestId('field-plant-error').props.children).toBe('Plant is required')
  })
  it('shows the error of a text field under it, in the error colour', () => {
    renderField(F.transId, { error: { en: 'Trans ID is required', id: 'Trans ID wajib diisi' } })
    expect(screen.getByTestId('field-transId-error').props.children).toBe('Trans ID wajib diisi')
    expect(styleOf(screen.getByTestId('field-transId-error')).color).toBe(lightPalette.error)
  })
  it('shows no error on a dropdown when there is none', () => {
    renderField(F.plant)
    expect(screen.queryByTestId('field-plant-error')).toBeNull()
  })
  it('shows no error on a text field when there is none', () => {
    renderField(F.transId)
    expect(screen.queryByTestId('field-transId-error')).toBeNull()
  })
  it('names its parts after the id that it is given', () => {
    renderField(F.transId, { testID: 'truck' })
    expect(screen.getByTestId('truck')).toBeTruthy()
    expect(screen.getByTestId('truck-label')).toBeTruthy()
    expect(screen.queryByTestId('field-transId')).toBeNull()
  })
})

describe('FormField: every field of every screen of the PRD', () => {
  const fields = SCREENS.flatMap((screen) =>
    screen.fields.map((field) => [screen.id + ' ' + field.id, field] as const),
  )
  it('has fields to draw', () => {
    expect(fields.length).toBeGreaterThan(0)
  })
  it.each(fields)('draws %s', (_name, field) => {
    renderField(field, { grades: GRADES })
    expect(screen.queryByTestId('field-' + field.id, hidden)).not.toBeNull()
    expect(screen.queryByTestId('field-' + field.id + '-label', hidden)).not.toBeNull()
  })
  it.each(fields)('draws %s in English with its error', (_name, field) => {
    renderField(field, { grades: GRADES, language: 'en', error: REQUIRED })
    expect(screen.queryByTestId('field-' + field.id + '-error', hidden)).not.toBeNull()
  })
})
