import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { Themed } from '../componentTestSupport'
import { DevToolsCard } from './DevToolsCard'

describe('DevToolsCard: pressing the preview button', () => {
  it('opens the preview once for each press', () => {
    const onPreview = jest.fn()
    render(
      <Themed>
        <I18nProvider>
          <DevToolsCard
            apiMode="mock"
            signedIn={false}
            onWrite={jest.fn()}
            onSignOut={jest.fn()}
            onPreview={onPreview}
          />
        </I18nProvider>
      </Themed>,
    )
    fireEvent.press(screen.getByTestId('home-dev-preview'))
    expect(onPreview).toHaveBeenCalledTimes(1)
    fireEvent.press(screen.getByTestId('home-dev-preview'))
    expect(onPreview).toHaveBeenCalledTimes(2)
  })
  it('does not start a write or a sign-out', () => {
    const onWrite = jest.fn()
    const onSignOut = jest.fn()
    render(
      <Themed>
        <I18nProvider>
          <DevToolsCard
            apiMode="mock"
            signedIn
            onWrite={onWrite}
            onSignOut={onSignOut}
            onPreview={jest.fn()}
          />
        </I18nProvider>
      </Themed>,
    )
    fireEvent.press(screen.getByTestId('home-dev-preview'))
    expect(onWrite).not.toHaveBeenCalled()
    expect(onSignOut).not.toHaveBeenCalled()
  })
})
