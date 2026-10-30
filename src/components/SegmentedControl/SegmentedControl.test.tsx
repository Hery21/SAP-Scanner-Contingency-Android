import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette, radius } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, isChecked, styleOf } from '../componentTestSupport'
import {
  SegmentedControl,
  type SegmentOption,
  type SegmentedControlProps,
} from './SegmentedControl'

type Colour = 'red' | 'green' | 'blue'

const OPTIONS: readonly SegmentOption<Colour>[] = [
  { value: 'red', label: 'Red', testID: 'colour-red' },
  { value: 'green', label: 'Green', testID: 'colour-green' },
  { value: 'blue', label: 'Blue', testID: 'colour-blue' },
]

function renderControl(props: Partial<SegmentedControlProps<Colour>> = {}) {
  const onChange = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <SegmentedControl
        label="Colour"
        options={OPTIONS}
        value="red"
        onChange={onChange}
        testID="colour"
        {...props}
      />
    </Themed>,
  )
  return { onChange }
}

describe('SegmentedControl', () => {
  it('shows its label above the control, and names the group by it for a screen reader', () => {
    renderControl()
    expect(screen.getByText('Colour')).toBeTruthy()
    expect(screen.getByLabelText('Colour').props.accessibilityRole).toBe('radiogroup')
  })
  it('shows every option as a radio button that is named by its label', () => {
    renderControl()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.getByLabelText('Red')).toBeTruthy()
    expect(screen.getByLabelText('Green')).toBeTruthy()
    expect(screen.getByLabelText('Blue')).toBeTruthy()
    expect(screen.getByText('Green')).toBeTruthy()
  })
  it('marks the chosen option, and only that one', () => {
    renderControl({ value: 'green' })
    expect(isChecked(screen.getByLabelText('Green'))).toBe(true)
    expect(isChecked(screen.getByLabelText('Red'))).toBe(false)
    expect(isChecked(screen.getByLabelText('Blue'))).toBe(false)
  })
  it('reports the value of the option that is pressed', () => {
    const { onChange } = renderControl()
    fireEvent.press(screen.getByLabelText('Blue'))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('blue')
  })
  it('reports nothing when the chosen option is pressed again', () => {
    const { onChange } = renderControl()
    fireEvent.press(screen.getByLabelText('Red'))
    expect(onChange).not.toHaveBeenCalled()
  })
  it('gives the ids it was given to the group and to the options', () => {
    renderControl()
    expect(screen.getByTestId('colour')).toBeTruthy()
    expect(screen.getByTestId('colour-label')).toBeTruthy()
    expect(screen.getByTestId('colour-red')).toBeTruthy()
    expect(screen.getByTestId('colour-green')).toBeTruthy()
    expect(screen.getByTestId('colour-blue')).toBeTruthy()
  })
  it('makes every option as high as a touch target, and all of them as wide as each other', () => {
    renderControl()
    for (const id of ['colour-red', 'colour-green', 'colour-blue']) {
      const style = styleOf(screen.getByTestId(id))
      expect(style.minHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
      expect(style.flex).toBe(1)
    }
  })
})

describe('SegmentedControl: the look comes from the theme, in both colour schemes', () => {
  it('is one track in the look of the fields, with the corners cut', () => {
    renderControl()
    const track = styleOf(screen.getByTestId('colour'))
    expect(track.flexDirection).toBe('row')
    expect(track.backgroundColor).toBe(lightPalette.fieldFill)
    expect(track.borderColor).toBe(lightPalette.fieldBorder)
    expect(track.borderWidth).toBe(layout.borderWidth)
    expect(track.borderRadius).toBe(radius.medium)
    expect(track.overflow).toBe('hidden')
  })
  it('fills the chosen option with the primary colour, and leaves the others clear, in light and in dark', () => {
    renderControl()
    const chosen = () => styleOf(screen.getByTestId('colour-red'))
    const other = () => styleOf(screen.getByTestId('colour-green'))
    expect(chosen().backgroundColor).toBe(lightPalette.primary)
    expect(styleOf(screen.getByText('Red')).color).toBe(lightPalette.onPrimary)
    expect(other().backgroundColor).toBe('transparent')
    expect(styleOf(screen.getByText('Green')).color).toBe(lightPalette.text)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(chosen().backgroundColor).toBe(darkPalette.primary)
    expect(styleOf(screen.getByText('Red')).color).toBe(darkPalette.onPrimary)
    expect(other().backgroundColor).toBe('transparent')
    expect(styleOf(screen.getByText('Green')).color).toBe(darkPalette.text)
    expect(styleOf(screen.getByTestId('colour')).backgroundColor).toBe(darkPalette.fieldFill)
    expect(styleOf(screen.getByTestId('colour')).borderColor).toBe(darkPalette.fieldBorder)
  })
  it('writes the chosen option in a heavier font than the others', () => {
    renderControl()
    expect(styleOf(screen.getByText('Red')).fontFamily).toBe('Inter_600SemiBold')
    expect(styleOf(screen.getByText('Green')).fontFamily).toBe('Inter_500Medium')
  })
  it('writes its label in the secondary text colour', () => {
    renderControl()
    expect(styleOf(screen.getByText('Colour')).color).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByText('Colour')).color).toBe(darkPalette.textSecondary)
  })
  it('keeps every option on one line', () => {
    renderControl()
    expect(screen.getByText('Green').props.numberOfLines).toBe(1)
  })
})
