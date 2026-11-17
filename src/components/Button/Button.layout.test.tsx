import { fireEvent, render, screen } from '@testing-library/react-native'
import { layout, lightPalette, spacing } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { Button } from './Button'

// A label that is far too long for one line on a phone, in the language that is the longest.
const LONG = 'Uji kirim data ke server dan tunggu jawabannya (hanya untuk pengembangan)'

function renderButton(
  label: string,
  props: { loading?: boolean; variant?: 'primary' | 'secondary' } = {},
) {
  render(
    <Themed>
      <Button label={label} onPress={jest.fn()} testID="button" {...props} />
    </Themed>,
  )
}

describe('Button: a label that wraps', () => {
  it('has no fixed height, so that a label of two lines has room', () => {
    renderButton(LONG)
    expect(styleOf(screen.getByTestId('button')).height).toBeUndefined()
  })
  it('has a minimum height of the button height of the theme, so that a label of one line looks as before', () => {
    renderButton('Masuk')
    expect(styleOf(screen.getByTestId('button')).minHeight).toBe(layout.buttonHeight)
  })
  it('keeps the minimum height at least as tall as the smallest touch target', () => {
    expect(layout.buttonHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    renderButton('Masuk')
    expect(styleOf(screen.getByTestId('button')).minHeight).toBeGreaterThanOrEqual(
      layout.touchTargetMinimum,
    )
  })
  it('has room above and below the label, so that two lines do not touch the edges', () => {
    renderButton(LONG)
    expect(styleOf(screen.getByTestId('button')).paddingVertical).toBe(spacing.sm)
  })
  it('centres the label and lets it shrink, so that it wraps inside the button and does not push out of it', () => {
    renderButton(LONG)
    const label = styleOf(screen.getByText(LONG))
    expect(label.textAlign).toBe('center')
    expect(label.flexShrink).toBe(1)
  })
  it('does not cut the label short: it is not limited to one line', () => {
    renderButton(LONG)
    expect(screen.getByText(LONG).props.numberOfLines).toBeUndefined()
  })
  it('does the same with the spinner in it, which is what the sign-in button shows while it waits', () => {
    renderButton(LONG, { loading: true })
    expect(styleOf(screen.getByTestId('button')).height).toBeUndefined()
    expect(styleOf(screen.getByText(LONG)).flexShrink).toBe(1)
    expect(screen.getByTestId('button-spinner')).toBeTruthy()
  })
  it('is the same for the secondary button', () => {
    renderButton(LONG, { variant: 'secondary' })
    expect(styleOf(screen.getByTestId('button')).height).toBeUndefined()
    expect(styleOf(screen.getByTestId('button')).minHeight).toBe(layout.buttonHeight)
  })
  it('still presses', () => {
    const onPress = jest.fn()
    render(
      <Themed>
        <Button label="Masuk" onPress={onPress} testID="button" />
      </Themed>,
    )
    fireEvent.press(screen.getByTestId('button'))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
  it('keeps the colours of the theme', () => {
    renderButton('Masuk')
    expect(styleOf(screen.getByTestId('button')).backgroundColor).toBe(lightPalette.primary)
  })
})
