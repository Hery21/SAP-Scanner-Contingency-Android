import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { Themed } from '../componentTestSupport'
import { DevToolsCard } from './DevToolsCard'

describe('DevToolsCard: pressing the button of a loading screen', () => {
  it('opens that screen, by its id, once for each press, and starts nothing else', () => {
    const onOpenScreen = jest.fn()
    const onWrite = jest.fn()
    render(
      <Themed>
        <I18nProvider>
          <DevToolsCard
            apiMode="mock"
            signedIn
            onWrite={onWrite}
            onSignOut={jest.fn()}
            screens={[
              { id: 'pulp.loadingIwi', label: 'Loading IWI' },
              { id: 'pulp.loadingLcrContainer', label: 'Loading LCR Container' },
            ]}
            onOpenScreen={onOpenScreen}
          />
        </I18nProvider>
      </Themed>,
    )
    fireEvent.press(screen.getByTestId('home-dev-open-pulp.loadingLcrContainer'))
    expect(onOpenScreen).toHaveBeenCalledTimes(1)
    expect(onOpenScreen).toHaveBeenCalledWith('pulp.loadingLcrContainer')
    expect(onWrite).not.toHaveBeenCalled()
  })
})
