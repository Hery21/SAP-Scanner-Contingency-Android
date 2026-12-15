import { render, screen } from '@testing-library/react-native'

import { I18nProvider } from '../../i18n/I18nProvider'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { DemoBanner } from './DemoBanner'

jest.mock('../../config/apiMode/apiMode', () => ({ readApiMode: jest.fn() }))
const mockReadApiMode = jest.requireMock('../../config/apiMode/apiMode').readApiMode as jest.Mock

const renderBanner = () =>
  render(
    <ThemeProvider>
      <I18nProvider>
        <DemoBanner />
      </I18nProvider>
    </ThemeProvider>,
  )

const originalDev = (globalThis as { __DEV__?: boolean }).__DEV__
const setDev = (value: boolean) => {
  ;(globalThis as { __DEV__?: boolean }).__DEV__ = value
}
afterEach(() => setDev(originalDev ?? true))

describe('DemoBanner', () => {
  it('tells the operator that this is a demo, when the mock runs in a release build', () => {
    mockReadApiMode.mockReturnValue('mock')
    setDev(false)
    renderBanner()
    expect(screen.getByTestId('demo-banner')).toBeTruthy()
    expect(screen.getByText(/DEMO/)).toBeTruthy()
  })

  it('shows nothing in development, where the mock is normal', () => {
    mockReadApiMode.mockReturnValue('mock')
    setDev(true)
    renderBanner()
    expect(screen.queryByTestId('demo-banner')).toBeNull()
  })

  it('shows nothing when the app is live', () => {
    mockReadApiMode.mockReturnValue('live')
    setDev(false)
    renderBanner()
    expect(screen.queryByTestId('demo-banner')).toBeNull()
  })
})
