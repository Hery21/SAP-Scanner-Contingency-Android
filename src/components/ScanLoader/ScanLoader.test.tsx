import { render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { idMessages } from '../../i18n/locales/id'
import { lightPalette } from '../../theme/tokens'
import { freezeAnimations } from '../animationTestSupport'
import { Themed, styleOf } from '../componentTestSupport'
import { ScanLoader } from './ScanLoader'

const frozen = freezeAnimations()
beforeEach(() => frozen.hold())
afterEach(() => frozen.release())

describe('ScanLoader', () => {
  it('is a progress sign for a screen reader, named in the current language', () => {
    render(
      <Themed>
        <I18nProvider>
          <ScanLoader testID="loader" />
        </I18nProvider>
      </Themed>,
    )
    const sign = screen.getByTestId('loader')
    expect(sign.props.accessibilityRole).toBe('progressbar')
    expect(sign.props.accessibilityLabel).toBe(idMessages.loading)
  })
  it('draws a white box with a red laser on it, and starts the sweep', () => {
    render(
      <Themed>
        <I18nProvider>
          <ScanLoader testID="loader" />
        </I18nProvider>
      </Themed>,
    )
    expect(styleOf(screen.getByTestId('loader')).backgroundColor).toBe(lightPalette.onNavy)
    expect(styleOf(screen.getByTestId('loader-laser')).backgroundColor).toBe(lightPalette.error)
    expect(frozen.start).toHaveBeenCalled()
  })
})
