import { render, screen } from '@testing-library/react-native'
import { lightPalette } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { ProgressBar } from './ProgressBar'

function renderBar(count: number, target: number) {
  render(
    <Themed>
      <ProgressBar label={`${count} of ${target}`} count={count} target={target} testID="bar" />
    </Themed>,
  )
}

describe('ProgressBar', () => {
  it('says the count, and announces a change to it', () => {
    renderBar(2, 3)
    expect(screen.getByTestId('bar-label').props.children).toBe('2 of 3')
    expect(screen.getByTestId('bar-label').props.accessibilityLiveRegion).toBe('polite')
  })
  it.each([
    [0, 5, '0%'],
    [2, 4, '50%'],
    [5, 5, '100%'],
    [7, 5, '100%'],
  ])('fills %i of %i as %s of the track, never more than the whole', (count, target, width) => {
    renderBar(count, target)
    expect(styleOf(screen.getByTestId('bar-fill')).width).toBe(width)
  })
  it('draws the fill in the primary colour on a track in the border colour', () => {
    renderBar(1, 2)
    expect(styleOf(screen.getByTestId('bar-fill')).backgroundColor).toBe(lightPalette.primary)
    expect(styleOf(screen.getByTestId('bar-track')).backgroundColor).toBe(lightPalette.border)
  })
})
