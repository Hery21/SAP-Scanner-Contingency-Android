import { render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { Themed } from '../componentTestSupport'
import { DevToolsCard, type DevToolsCardProps } from './DevToolsCard'

const SCREENS = [
  { id: 'pulp.loadingIwi', label: 'Loading IWI' },
  { id: 'pulp.loadingLcrBreakbulk', label: 'Loading LCR Breakbulk' },
]
function renderCard(props: Partial<DevToolsCardProps> = {}) {
  render(
    <Themed>
      <I18nProvider>
        <DevToolsCard
          apiMode="mock"
          signedIn
          onWrite={jest.fn()}
          onSignOut={jest.fn()}
          {...props}
        />
      </I18nProvider>
    </Themed>,
  )
}

describe('DevToolsCard: the buttons that open a loading screen', () => {
  it('has a button for each screen that it is given, with its label, when it can open one', () => {
    renderCard({ screens: SCREENS, onOpenScreen: jest.fn() })
    expect(screen.getByTestId('home-dev-open-pulp.loadingIwi')).toBeTruthy()
    expect(screen.getByText('Loading LCR Breakbulk')).toBeTruthy()
  })
  it('has no such button when it cannot open a screen, as when nobody is signed in', () => {
    renderCard({ screens: SCREENS })
    expect(screen.queryByTestId('home-dev-open-pulp.loadingIwi')).toBeNull()
  })
  it('has none when it is given no screen, and keeps the other buttons', () => {
    renderCard({ onOpenScreen: jest.fn() })
    expect(screen.queryAllByTestId(/^home-dev-open-/)).toHaveLength(0)
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
    expect(screen.getByTestId('home-dev-sign-out')).toBeTruthy()
  })
})
