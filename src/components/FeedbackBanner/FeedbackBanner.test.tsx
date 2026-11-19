import { fireEvent, render, screen } from '@testing-library/react-native'
import { lightPalette, radius } from '../../theme/tokens'
import { Themed, styleOf } from '../componentTestSupport'
import { FeedbackBanner } from './FeedbackBanner'

describe('FeedbackBanner', () => {
  it.each([
    ['success', 'icon-success', lightPalette.successContainer],
    ['warning', 'icon-warning', lightPalette.warningContainer],
    ['error', 'icon-error', lightPalette.errorContainer],
  ] as const)('shows a %s with its own icon and container colour', (kind, icon, fill) => {
    render(
      <Themed>
        <FeedbackBanner kind={kind} text="Said in words" testID="banner" />
      </Themed>,
    )
    expect(screen.getByTestId(icon)).toBeTruthy()
    expect(styleOf(screen.getByTestId('banner')).backgroundColor).toBe(fill)
    expect(screen.getByTestId('banner-text').props.children).toBe('Said in words')
  })
  it('shows a second, quieter line when it has a detail, and none when it has not', () => {
    const { rerender } = render(
      <Themed>
        <FeedbackBanner kind="success" text="Posted." detail="IWI# 1" testID="banner" />
      </Themed>,
    )
    expect(screen.getByTestId('banner-detail').props.children).toBe('IWI# 1')
    rerender(
      <Themed>
        <FeedbackBanner kind="success" text="Posted." testID="banner" />
      </Themed>,
    )
    expect(screen.queryByTestId('banner-detail')).toBeNull()
  })
  it('shows a button when it has an action, and presses it', () => {
    const onPress = jest.fn()
    render(
      <Themed>
        <FeedbackBanner
          kind="error"
          text="x"
          action={{ label: 'Retry', onPress }}
          testID="banner"
        />
      </Themed>,
    )
    fireEvent.press(screen.getByTestId('banner-action'))
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Retry')).toBeTruthy()
  })
  it('has 12 dp corners', () => {
    render(
      <Themed>
        <FeedbackBanner kind="warning" text="x" testID="banner" />
      </Themed>,
    )
    expect(styleOf(screen.getByTestId('banner')).borderRadius).toBe(radius.large)
  })
  it('is announced as an alert', () => {
    render(
      <Themed>
        <FeedbackBanner kind="error" text="x" testID="banner" />
      </Themed>,
    )
    expect(screen.getByTestId('banner').props.accessibilityRole).toBe('alert')
  })
})
