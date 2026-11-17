import { fireEvent, render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { freezeAnimations } from '../../components/animationTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import { idMessages } from '../../i18n/locales/id'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { lightPalette } from '../../theme/tokens'
import { styleOf } from '../../components/componentTestSupport'
import { FormPreviewScreen } from './FormPreviewScreen'

// The form of the preview, used: typing, choosing, leaving a field, the check, a complete form that opens the scan field, and another screen.
const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

const hidden = { includeHiddenElements: true }
function renderPreview() {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <FormPreviewScreen />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}
// Chooses a value in a dropdown: opens its list, and presses the row.
function choose(field: string, value: string) {
  fireEvent.press(screen.getByTestId('field-' + field))
  fireEvent.press(screen.getByTestId('field-' + field + '-option-' + value, hidden))
}
function type(field: string, text: string) {
  fireEvent.changeText(screen.getByTestId('field-' + field), text)
}
function fillLoadingIwi() {
  choose('plant', '5100')
  type('transId', 'B 9123 XY')
  type('quantity', '3')
  type('material', '1000234')
  choose('specialGrade', 'SG1')
  choose('sourceStorage', 'MKW')
  choose('destStorage', 'PFW')
  choose('printer', 'KC19')
}

describe('FormPreviewScreen: errors on blur and on submit', () => {
  it('shows the error of a field that was left empty, and no other', () => {
    renderPreview()
    fireEvent(screen.getByTestId('field-transId'), 'focus')
    fireEvent(screen.getByTestId('field-transId'), 'blur')
    expect(screen.getByTestId('field-transId-error').props.children).toBe('Trans ID wajib diisi')
    expect(screen.queryByTestId('field-quantity-error')).toBeNull()
    expect(screen.queryByTestId('field-plant-error')).toBeNull()
  })
  it('shows the error of a dropdown when its list was closed without a choice', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('field-plant'))
    fireEvent.press(screen.getByTestId('field-plant-close', hidden))
    expect(screen.getByTestId('field-plant-error').props.children).toBe('Plant wajib diisi')
  })
  it('takes the error away when the dropdown is given a value', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('field-plant'))
    fireEvent.press(screen.getByTestId('field-plant-close', hidden))
    choose('plant', '5103')
    expect(screen.queryByTestId('field-plant-error')).toBeNull()
    expect(screen.getByTestId('field-plant-value').props.children).toBe('5103')
  })
  it('refuses a quantity of 0 after the field was left, and accepts 12', () => {
    renderPreview()
    type('quantity', '0')
    fireEvent(screen.getByTestId('field-quantity'), 'blur')
    expect(screen.getByTestId('field-quantity-error').props.children).toBe('Jumlah tidak valid')
    type('quantity', '12')
    expect(screen.queryByTestId('field-quantity-error')).toBeNull()
  })
  it('shows every error, and how many fields need attention, when the form is checked', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('preview-check'))
    for (const id of [
      'plant',
      'transId',
      'quantity',
      'material',
      'specialGrade',
      'sourceStorage',
      'destStorage',
      'printer',
    ]) {
      expect(screen.queryByTestId('field-' + id + '-error')).not.toBeNull()
    }
    expect(screen.getByTestId('preview-result').props.children).toBe(
      format(idMessages.form.previewProblems, { count: 8 }),
    )
    expect(styleOf(screen.getByTestId('preview-result')).color).toBe(lightPalette.error)
  })
  it('does not show an error for WH Code or WH Location, which the account fills in', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('preview-check'))
    expect(screen.queryByTestId('field-whCode-error')).toBeNull()
    expect(screen.queryByTestId('field-whLoc-error')).toBeNull()
  })
})

describe('FormPreviewScreen: a complete form', () => {
  it('says that the form is complete when it is checked', () => {
    renderPreview()
    fillLoadingIwi()
    fireEvent.press(screen.getByTestId('preview-check'))
    expect(screen.getByTestId('preview-result').props.children).toBe(idMessages.form.previewOk)
    expect(styleOf(screen.getByTestId('preview-result')).color).toBe(lightPalette.success)
  })
  it('opens the scan field, and takes a scan, when the form is complete', () => {
    renderPreview()
    expect(screen.queryByTestId('scan-input')).toBeNull()
    fillLoadingIwi()
    expect(screen.queryByTestId('preview-scan-locked')).toBeNull()
    const input = screen.getByTestId('scan-input')
    fireEvent.changeText(input, 'B001')
    fireEvent(input, 'submitEditing')
    expect(screen.getByTestId('preview-last-scan').props.children).toBe('B001')
  })
  it('closes the scan field again when a field is emptied', () => {
    renderPreview()
    fillLoadingIwi()
    type('transId', '')
    expect(screen.getByTestId('preview-scan-locked')).toBeTruthy()
    expect(screen.queryByTestId('scan-input')).toBeNull()
  })
  it('keeps what was typed, as typed, with the leading zeros', () => {
    renderPreview()
    type('transId', '0012')
    expect(screen.getByTestId('field-transId').props.value).toBe('0012')
  })
})

describe('FormPreviewScreen: another screen', () => {
  it('draws the form of Loading LCR Container, with its own fields, and no scan field', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('preview-pick-pulp.loadingLcrContainer'))
    expect(screen.queryByTestId('field-containerId')).not.toBeNull()
    expect(screen.queryByTestId('field-iwiNo')).not.toBeNull()
    expect(screen.queryByTestId('field-printer', hidden)).toBeNull()
    expect(screen.queryByTestId('preview-scan-label')).toBeNull()
    expect(screen.getByTestId('form-preview-intro').props.children).toBe(
      format(idMessages.form.previewIntro, { screen: 'Loading LCR Container' }),
    )
  })
  it('shows the port with its name once it is chosen', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('preview-pick-pulp.loadingLcrContainer'))
    choose('portId', 'IDFTG')
    expect(screen.getByTestId('field-portId-value').props.children).toBe('IDFTG - Futong')
  })
  it('starts the form again when another screen is chosen: what was typed is gone', () => {
    renderPreview()
    type('transId', 'B 1 AB')
    fireEvent.press(screen.getByTestId('preview-pick-pulp.loadingLcrBreakbulk'))
    expect(screen.getByTestId('field-transId').props.value).toBe('')
    expect(screen.getByTestId('field-sloc').props.value).toBe('1201')
  })
  it('chooses the screen that was pressed, and no other', () => {
    renderPreview()
    fireEvent.press(screen.getByTestId('preview-pick-pulp.loadingLcrBreakbulk'))
    expect(
      styleOf(screen.getByTestId('preview-pick-pulp.loadingLcrBreakbulk')).backgroundColor,
    ).toBe(lightPalette.primary)
    expect(styleOf(screen.getByTestId('preview-pick-pulp.loadingIwi')).backgroundColor).toBe(
      lightPalette.surface,
    )
  })
})
