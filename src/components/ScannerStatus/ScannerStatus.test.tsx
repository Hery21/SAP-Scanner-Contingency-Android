import { render, screen } from '@testing-library/react-native'
import { createRef } from 'react'
import { Platform, type TextInput } from 'react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { enMessages } from '../../i18n/locales/en'
import { ScanField } from '../ScanField/ScanField'
import { Themed } from '../componentTestSupport'

let mockScan: (text: string) => void
jest.mock('../../scan/useScanner', () => ({
  useScanner: (onScan: typeof mockScan) => {
    mockScan = onScan
  },
}))

it('on Android shows only that the scanner is on, and passes on the cleaned code', () => {
  jest.replaceProperty(Platform, 'OS', 'android')
  const onScan = jest.fn()
  render(
    <Themed>
      <I18nProvider initialLanguage="en">
        <ScanField
          label="Batch"
          ready
          lockedText="locked"
          readyText="ready"
          onScan={onScan}
          inputRef={createRef<TextInput>()}
        />
      </I18nProvider>
    </Themed>,
  )
  expect(screen.getByText(enMessages.scan.on)).toBeTruthy()
  expect(screen.queryByTestId('scan-input')).toBeNull()
  expect(screen.queryByText('ready')).toBeNull()
  mockScan(' B001\r')
  mockScan('  ')
  expect(onScan.mock.calls).toEqual([['B001']])
})
