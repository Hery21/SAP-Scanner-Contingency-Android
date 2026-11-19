import { fireEvent, render, screen } from '@testing-library/react-native'
import { darkPalette, layout, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { StepIndicator } from './StepIndicator'

function renderSteps(step: number) {
  render(
    <Themed>
      <ThemeToggle />
      <StepIndicator step={step} total={2} caption={`Step ${step} of 2`} />
    </Themed>,
  )
}

describe('StepIndicator', () => {
  it('says which step this is, in words, as one text for a screen reader', () => {
    renderSteps(1)
    expect(screen.getByText('Step 1 of 2')).toBeTruthy()
    expect(screen.getByLabelText('Step 1 of 2')).toBeTruthy()
  })

  it('fills the current step in blue and outlines the next one', () => {
    renderSteps(1)
    const current = styleOf(screen.getByTestId('step-1'))
    const next = styleOf(screen.getByTestId('step-2'))
    expect(current.width).toBe(layout.stepCircle)
    expect(current.backgroundColor).toBe(lightPalette.primary)
    expect(next.backgroundColor).toBe(lightPalette.surfaceRaised)
    expect(next.borderColor).toBe(lightPalette.primary)
    expect(screen.getByText('1')).toBeTruthy()
    expect(screen.getByText('2')).toBeTruthy()
  })

  it('shows a done step with a check instead of its number', () => {
    renderSteps(2)
    expect(screen.getByTestId('icon-check')).toBeTruthy()
    expect(screen.queryByText('1')).toBeNull()
    expect(styleOf(screen.getByTestId('step-2')).backgroundColor).toBe(lightPalette.primary)
  })

  it('follows the dark theme', () => {
    renderSteps(1)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('step-1')).backgroundColor).toBe(darkPalette.primary)
  })
})
