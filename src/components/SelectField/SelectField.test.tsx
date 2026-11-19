import { render, screen } from '@testing-library/react-native'
import { layout, lightPalette, radius, typography } from '../../theme/tokens'
import { Themed, isDisabled, styleOf } from '../componentTestSupport'
import { SelectField, type SelectFieldProps } from './SelectField'

const ROWS = [
  { value: 'MKW', label: 'MKW', selected: false },
  { value: 'MKC', label: 'MKC', selected: true },
]
const TEXTS = {
  placeholder: 'Choose',
  title: 'Choose Storage',
  closeLabel: 'Close',
  lockedHint: 'From your account',
  noOptionsText: 'No choices available.',
}

function renderSelect(props: Partial<SelectFieldProps> = {}) {
  render(
    <Themed>
      <SelectField
        label="Source Storage Type"
        valueText="MKC"
        rows={ROWS}
        onChange={jest.fn()}
        {...TEXTS}
        testID="select"
        {...props}
      />
    </Themed>,
  )
}
// The parts that are hidden from a screen reader on purpose are looked for with includeHiddenElements.
const hidden = { includeHiddenElements: true }
const box = () => styleOf(screen.getByTestId('select'))

describe('SelectField: what it shows', () => {
  it('shows its label and its value, one above the other', () => {
    renderSelect()
    expect(screen.getByTestId('select-label').props.children).toBe('Source Storage Type')
    expect(screen.getByTestId('select-value').props.children).toBe('MKC')
  })
  it('shows the placeholder when nothing is chosen', () => {
    renderSelect({ valueText: '' })
    expect(screen.getByTestId('select-value').props.children).toBe('Choose')
  })
  it('writes the placeholder in the secondary colour and a chosen value in the text colour', () => {
    renderSelect({ valueText: '' })
    expect(styleOf(screen.getByTestId('select-value')).color).toBe(lightPalette.textSecondary)
  })
  it('writes a chosen value in the text colour', () => {
    renderSelect()
    expect(styleOf(screen.getByTestId('select-value')).color).toBe(lightPalette.text)
  })
  it('keeps the label and the value to one line each, so that a long choice does not push the field taller', () => {
    renderSelect()
    expect(screen.getByTestId('select-label').props.numberOfLines).toBe(1)
    expect(screen.getByTestId('select-value').props.numberOfLines).toBe(1)
  })
  it('is closed at first: there is no list', () => {
    renderSelect()
    expect(screen.queryByTestId('select-sheet', hidden)).toBeNull()
    expect(screen.queryByTestId('select-option-MKW', hidden)).toBeNull()
  })
  it('works without an id: it still shows what it has', () => {
    renderSelect({ testID: undefined })
    expect(screen.getByText('Source Storage Type')).toBeTruthy()
    expect(screen.getByText('MKC')).toBeTruthy()
  })
})

describe('SelectField: for a screen reader', () => {
  it('is a button that says the label and the value together', () => {
    renderSelect()
    expect(screen.getByTestId('select').props.accessibilityRole).toBe('button')
    expect(screen.getByTestId('select').props.accessibilityLabel).toBe('Source Storage Type, MKC')
  })
  it('says the placeholder when nothing is chosen', () => {
    renderSelect({ valueText: '' })
    expect(screen.getByTestId('select').props.accessibilityLabel).toBe(
      'Source Storage Type, Choose',
    )
  })
  it('says that it is closed, and is not disabled', () => {
    renderSelect()
    expect(screen.getByTestId('select').props.accessibilityState).toEqual({
      disabled: false,
      expanded: false,
    })
    expect(isDisabled(screen.getByTestId('select'))).toBe(false)
  })
  it('keeps the chevron away from a screen reader, because the label says that it is a button', () => {
    renderSelect()
    const chevron = screen.getByTestId('select-chevron', hidden)
    expect(chevron.props.accessibilityElementsHidden).toBe(true)
    expect(chevron.props.importantForAccessibility).toBe('no-hide-descendants')
  })
})

describe('SelectField: a value that cannot be changed', () => {
  it('is not a button, is disabled, and says where the value comes from', () => {
    renderSelect({ locked: true })
    expect(screen.getByTestId('select').props.accessibilityRole).toBe('text')
    expect(isDisabled(screen.getByTestId('select'))).toBe(true)
    expect(screen.getByTestId('select').props.accessibilityLabel).toBe(
      'Source Storage Type, MKC, From your account',
    )
  })
  it('shows the line that says that it comes from the account, as text and not only as a colour', () => {
    renderSelect({ locked: true })
    expect(screen.getByTestId('select-hint').props.children).toBe('From your account')
  })
  it('has no chevron, because there is nothing to open', () => {
    renderSelect({ locked: true })
    expect(screen.queryByTestId('select-chevron', hidden)).toBeNull()
  })
  it('writes the value in the secondary colour, which is still dark enough to read, and has the quiet border', () => {
    renderSelect({ locked: true })
    expect(styleOf(screen.getByTestId('select-value')).color).toBe(lightPalette.textSecondary)
    expect(box().borderColor).toBe(lightPalette.border)
  })
  it('has no line for it on a field that can be changed', () => {
    renderSelect()
    expect(screen.queryByTestId('select-hint')).toBeNull()
  })
})

describe('SelectField: the error', () => {
  it('shows no error by default, and none for an empty text', () => {
    renderSelect()
    expect(screen.queryByTestId('select-error')).toBeNull()
    renderSelect({ error: '' })
    expect(screen.queryByTestId('select-error')).toBeNull()
  })
  it('shows the error under the field, announced to a screen reader', () => {
    renderSelect({ error: 'Source Storage Type is required' })
    const error = screen.getByTestId('select-error')
    expect(error.props.children).toBe('Source Storage Type is required')
    expect(error.props.accessibilityRole).toBe('alert')
    expect(error.props.accessibilityLiveRegion).toBe('polite')
  })
  it('turns the border, the label and the error text to the error colour', () => {
    renderSelect({ error: 'No.' })
    expect(box().borderColor).toBe(lightPalette.error)
    expect(styleOf(screen.getByTestId('select-label')).color).toBe(lightPalette.error)
    expect(styleOf(screen.getByTestId('select-error')).color).toBe(lightPalette.error)
  })
  it('keeps the width of the border and the size of the box with an error, so that nothing moves', () => {
    renderSelect()
    const before = { width: box().borderWidth, height: box().height }
    renderSelect({ error: 'No.' })
    expect({ width: box().borderWidth, height: box().height }).toEqual(before)
  })
})

describe('SelectField: the look comes from the theme', () => {
  it('is a field in the look of a TextField: the same height, fill, border and corner', () => {
    renderSelect()
    expect(box().height).toBe(layout.floatingFieldHeight)
    expect(box().minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(box().backgroundColor).toBe(lightPalette.fieldFill)
    expect(box().borderColor).toBe(lightPalette.fieldBorder)
    expect(box().borderWidth).toBe(layout.borderWidth)
    expect(box().borderRadius).toBe(radius.medium)
  })
  it('writes the label as a caption and the value as the text of a field, in the theme font', () => {
    renderSelect()
    expect(styleOf(screen.getByTestId('select-label')).fontSize).toBe(typography.size.caption)
    expect(styleOf(screen.getByTestId('select-value')).fontSize).toBe(typography.size.bodyLarge)
    expect(styleOf(screen.getByTestId('select-value')).fontFamily).toBe(typography.family.regular)
  })
  it('has a label and a value that fit in the box that is 56 points high', () => {
    expect(typography.lineHeight.caption + typography.lineHeight.bodyLarge).toBeLessThanOrEqual(
      layout.floatingFieldHeight - 2 * layout.borderWidth,
    )
  })
})

describe('SelectField: inline', () => {
  it('puts the label at the left and the value in a box at the right', () => {
    renderSelect({ inline: true })
    expect(screen.getByTestId('select-label').props.children).toBe('Source Storage Type')
    expect(screen.getByTestId('select-value').props.children).toBe('MKC')
    expect(box().height).toBe(layout.touchTargetMinimum)
  })
  it('shows the locked hint inside the box, not under it', () => {
    renderSelect({ inline: true, locked: true })
    expect(screen.getByTestId('select-hint').props.children).toBe('From your account')
    expect(screen.getByTestId('select')).toContainElement(screen.getByTestId('select-hint'))
  })
})
