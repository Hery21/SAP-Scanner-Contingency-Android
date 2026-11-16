import { fireEvent, render, screen } from '@testing-library/react-native'
import { Themed } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { ScanScreen } from './ScanScreen'

// The navigation is faked: the hook of the router only keeps the effect it was given.
jest.mock('expo-router', () => ({
  useFocusEffect: () => undefined,
}))

// With no feedback given, the screen uses the real pulse.
function renderScan(feedback?: () => void) {
  render(
    <Themed>
      <I18nProvider>
        <ScanScreen feedback={feedback} />
      </I18nProvider>
    </Themed>,
  )
}

const input = () => screen.getByTestId('scan-input')

// What a scanner does: it types the code, and then presses Enter.
function scan(code: string) {
  fireEvent.changeText(input(), code)
  fireEvent(input(), 'submitEditing')
}

describe('ScanScreen: the pulse for a scan', () => {
  it('gives no pulse before anything is scanned', () => {
    const feedback = jest.fn()
    renderScan(feedback)
    expect(feedback).not.toHaveBeenCalled()
  })
  it('gives one pulse for a scan that is taken', () => {
    const feedback = jest.fn()
    renderScan(feedback)
    scan('4006381333931')
    expect(feedback).toHaveBeenCalledTimes(1)
  })
  it('gives one pulse for each scan, also for the same code twice, which is two scans', () => {
    const feedback = jest.fn()
    renderScan(feedback)
    scan('A')
    scan('A')
    scan('B')
    expect(feedback).toHaveBeenCalledTimes(3)
  })
  it('gives no pulse while a code is still being typed', () => {
    const feedback = jest.fn()
    renderScan(feedback)
    fireEvent.changeText(input(), '4006')
    expect(feedback).not.toHaveBeenCalled()
  })
  it('gives no pulse for an Enter with nothing before it, which is not a scan', () => {
    const feedback = jest.fn()
    renderScan(feedback)
    scan('')
    scan('   ')
    scan('\r')
    expect(feedback).not.toHaveBeenCalled()
  })
  it('shows the scan as well as giving the pulse', () => {
    renderScan(jest.fn())
    scan('X1')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('X1')
  })
  it('takes a scan with the real pulse too, and shows it', () => {
    renderScan()
    scan('REAL-1')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('REAL-1')
  })
})
