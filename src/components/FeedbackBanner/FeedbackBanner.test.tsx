import { render, screen } from '@testing-library/react-native'
import { lightPalette } from '../../theme/tokens'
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
  it('is announced as an alert', () => {
    render(
      <Themed>
        <FeedbackBanner kind="error" text="x" testID="banner" />
      </Themed>,
    )
    expect(screen.getByTestId('banner').props.accessibilityRole).toBe('alert')
  })
})
