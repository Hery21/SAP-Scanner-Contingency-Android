import { render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { enMessages } from '../../i18n/locales/en'
import { Themed } from '../componentTestSupport'
import { ScannerStatus } from './ScannerStatus'

let mockScan: (text: string) => void
jest.mock('../../scan/useScanner', () => ({
  useScanner: (onScan: typeof mockScan) => {
    mockScan = onScan
  },
}))

it('shows only that the scanner is on, and passes on the cleaned code', () => {
  const onScan = jest.fn()
  render(
    <Themed>
      <I18nProvider initialLanguage="en">
        <ScannerStatus onScan={onScan} />
      </I18nProvider>
    </Themed>,
  )
  expect(screen.getByText(enMessages.scan.on)).toBeTruthy()
  expect(screen.queryByTestId('scan-input')).toBeNull()
  mockScan(' B001\r')
  mockScan('  ')
  expect(onScan.mock.calls).toEqual([['B001']])
})
