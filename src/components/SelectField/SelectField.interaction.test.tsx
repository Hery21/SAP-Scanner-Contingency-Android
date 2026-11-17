import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Modal } from 'react-native'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { SelectField, type SelectFieldProps } from './SelectField'

// Opening, choosing and closing. The list is in a Modal, and while it is open the field behind it is hidden from the testing library, so the lookups ask for
// hidden elements too.
const hidden = { includeHiddenElements: true }
const ROWS = [
  { value: 'MKW', label: 'MKW', selected: false },
  { value: 'MKC', label: 'MKC', selected: true },
  { value: 'PFW', label: 'PFW', selected: false },
]
const TEXTS = {
  placeholder: 'Choose',
  title: 'Choose Storage',
  closeLabel: 'Close',
  lockedHint: 'From your account',
  noOptionsText: 'No choices available.',
}

function setup(props: Partial<SelectFieldProps> = {}) {
  const onChange = jest.fn()
  const onBlur = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <SelectField
        label="Source Storage Type"
        valueText="MKC"
        rows={ROWS}
        onChange={onChange}
        onBlur={onBlur}
        {...TEXTS}
        testID="select"
        {...props}
      />
    </Themed>,
  )
  return { onChange, onBlur }
}
const open = () => fireEvent.press(screen.getByTestId('select'))
const sheet = () => screen.queryByTestId('select-sheet', hidden)

describe('SelectField: opening the list', () => {
  it('opens a list when the field is pressed, with a title, a row for each choice and a Close button', () => {
    setup()
    expect(sheet()).toBeNull()
    open()
    expect(sheet()).not.toBeNull()
    expect(screen.getByTestId('select-title', hidden).props.children).toBe('Choose Storage')
    expect(screen.getByTestId('select-title', hidden).props.accessibilityRole).toBe('header')
    expect(screen.getByText('Close', hidden)).toBeTruthy()
  })
  it('has the rows in the order of the choices', () => {
    setup()
    open()
    const rows = screen.getAllByRole('radio', hidden)
    expect(rows.map((row) => row.props.accessibilityLabel)).toEqual(['MKW', 'MKC', 'PFW'])
  })
  it('marks the chosen row for a screen reader and with a tick, and no other row', () => {
    setup()
    open()
    const rows = screen.getAllByRole('radio', hidden)
    expect(rows.map((row) => row.props.accessibilityState?.checked)).toEqual([false, true, false])
    expect(screen.getAllByText('\u2713', hidden)).toHaveLength(1)
  })
  it('makes every row as high as a touch target', () => {
    setup()
    open()
    for (const row of screen.getAllByRole('radio', hidden)) {
      expect(styleOf(row).minHeight).toBeGreaterThanOrEqual(44)
    }
  })
  it('says that the field is open while the list is open', () => {
    setup()
    open()
    expect(screen.getByTestId('select', hidden).props.accessibilityState.expanded).toBe(true)
  })
  it('says that there is nothing to choose when the field has no choice, and has no rows', () => {
    setup({ rows: [], valueText: '' })
    open()
    expect(screen.getByTestId('select-none', hidden).props.children).toBe('No choices available.')
    expect(screen.queryAllByRole('radio', hidden)).toHaveLength(0)
    expect(screen.getByText('Close', hidden)).toBeTruthy()
  })
  it('does not open at all when the value cannot be changed', () => {
    setup({ locked: true })
    open()
    expect(sheet()).toBeNull()
  })
})

describe('SelectField: choosing and closing', () => {
  it('reports the choice, closes the list and says that the field was left', () => {
    const { onChange, onBlur } = setup()
    open()
    fireEvent.press(screen.getByTestId('select-option-PFW', hidden))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('PFW')
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(sheet()).toBeNull()
  })
  it('reports the chosen row again when it is pressed: the form decides what to do with the same value', () => {
    const { onChange } = setup()
    open()
    fireEvent.press(screen.getByTestId('select-option-MKC', hidden))
    expect(onChange).toHaveBeenCalledWith('MKC')
  })
  it('closes with the Close button, without a choice, and says that the field was left', () => {
    const { onChange, onBlur } = setup()
    open()
    fireEvent.press(screen.getByTestId('select-close', hidden))
    expect(onChange).not.toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(sheet()).toBeNull()
  })
  it('closes with a press next to the list', () => {
    const { onChange, onBlur } = setup()
    open()
    fireEvent.press(screen.getByTestId('select-backdrop', hidden))
    expect(onChange).not.toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(sheet()).toBeNull()
  })
  it('closes with the back button of Android, which the modal reports', () => {
    const { onChange, onBlur } = setup()
    open()
    act(() => {
      screen.UNSAFE_getByType(Modal).props.onRequestClose()
    })
    expect(onChange).not.toHaveBeenCalled()
    expect(onBlur).toHaveBeenCalledTimes(1)
    expect(sheet()).toBeNull()
  })
  it('can be opened again after it was closed', () => {
    setup()
    open()
    fireEvent.press(screen.getByTestId('select-close', hidden))
    open()
    expect(sheet()).not.toBeNull()
  })
  it('works without a callback for the blur', () => {
    setup({ onBlur: undefined })
    open()
    expect(() => fireEvent.press(screen.getByTestId('select-close', hidden))).not.toThrow()
  })
  it('shows the field as open while the list is: the border takes the primary colour', () => {
    setup()
    open()
    expect(styleOf(screen.getByTestId('select', hidden)).borderColor).toBe(lightPalette.primary)
  })
})

describe('SelectField: the list follows both colour schemes', () => {
  it('draws the sheet on the raised surface and the chosen row on the information container, in light and in dark', () => {
    setup()
    open()
    const row = () => styleOf(screen.getByTestId('select-option-MKC', hidden))
    const other = () => styleOf(screen.getByTestId('select-option-MKW', hidden))
    expect(styleOf(screen.getByTestId('select-sheet', hidden)).backgroundColor).toBe(
      lightPalette.surfaceRaised,
    )
    expect(row().backgroundColor).toBe(lightPalette.infoContainer)
    expect(other().backgroundColor).toBe('transparent')
    fireEvent.press(screen.getByText(TOGGLE_THEME, hidden))
    expect(styleOf(screen.getByTestId('select-sheet', hidden)).backgroundColor).toBe(
      darkPalette.surfaceRaised,
    )
    expect(row().backgroundColor).toBe(darkPalette.infoContainer)
    expect(other().backgroundColor).toBe('transparent')
  })
})
