import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Modal } from 'react-native'
import { Themed } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import { idMessages } from '../../i18n/locales/id'
import { formatScanTime } from '../../scan/recentScans'
import { ScanScreen } from './ScanScreen'

// The navigation is faked: the hook of the router only keeps the effect it was given.
jest.mock('expo-router', () => ({
  useFocusEffect: () => undefined,
}))

const T1 = new Date(2026, 10, 16, 9, 5, 7).getTime()
const T2 = new Date(2026, 10, 16, 9, 6, 8).getTime()
const T3 = new Date(2026, 10, 16, 9, 7, 9).getTime()

function renderScan() {
  const clock = { value: T1 }
  const feedback = jest.fn()
  render(
    <Themed>
      <I18nProvider>
        <ScanScreen now={() => clock.value} feedback={feedback} />
      </I18nProvider>
    </Themed>,
  )
  return { clock, feedback }
}

// While the pop-up is open the screen is behind it, so the lookups ask for hidden elements too.
const hidden = { includeHiddenElements: true }
const input = () => screen.getByTestId('scan-input', hidden)
const dialog = () => screen.queryByTestId('duplicate-dialog', hidden)
const lastCode = () => screen.getByTestId('scan-last-code', hidden).props.children
const dialogCode = () => screen.getByTestId('duplicate-dialog-code', hidden).props.children
const dialogBody = () => screen.getByTestId('duplicate-dialog-body', hidden).props.children
const bodyFor = (time: number) =>
  format(idMessages.scan.duplicateBody, { time: formatScanTime(time) })

// What a scanner does: it types the code, and then presses Enter.
function scan(code: string) {
  fireEvent.changeText(input(), code)
  fireEvent(input(), 'submitEditing')
}

describe('ScanScreen: a code that is new', () => {
  it('shows no pop-up before anything is scanned', () => {
    renderScan()
    expect(dialog()).toBeNull()
  })
  it('shows no pop-up for the first scan of a code', () => {
    renderScan()
    scan('A')
    expect(dialog()).toBeNull()
  })
  it('shows no pop-up for different codes one after the other', () => {
    renderScan()
    scan('A')
    scan('B')
    scan('C')
    expect(dialog()).toBeNull()
  })
  it('shows no pop-up for a code that differs only in letter case or in leading zeros', () => {
    renderScan()
    scan('ab')
    scan('AB')
    scan('007')
    scan('7')
    expect(dialog()).toBeNull()
  })
})

describe('ScanScreen: a code that was scanned before', () => {
  it('opens the pop-up, with the code and the time of the earlier scan', () => {
    const { clock } = renderScan()
    scan('4006381333931')
    clock.value = T2
    scan('4006381333931')
    expect(dialog()).not.toBeNull()
    expect(dialogCode()).toBe('4006381333931')
    expect(dialogBody()).toBe(bodyFor(T1))
  })
  it('takes the scan all the same: it is the last scan, and the first one is among the earlier scans', () => {
    const { clock } = renderScan()
    scan('A')
    clock.value = T2
    scan('A')
    expect(lastCode()).toBe('A')
    expect(screen.getByTestId('scan-recent-row-1', hidden)).toBeTruthy()
  })
  it('gives the short vibration for the repeated scan too, one for each scan', () => {
    const { feedback } = renderScan()
    scan('A')
    scan('A')
    expect(feedback).toHaveBeenCalledTimes(2)
  })
  it('gives the time of the most recent earlier scan when the code was scanned more than twice', () => {
    const { clock } = renderScan()
    scan('A')
    clock.value = T2
    scan('A')
    fireEvent.press(screen.getByTestId('duplicate-dialog-dismiss', hidden))
    clock.value = T3
    scan('A')
    expect(dialogBody()).toBe(bodyFor(T2))
  })
  it('remembers a code after it has left the list of the last ten scans', () => {
    renderScan()
    scan('FIRST')
    for (let n = 1; n <= 12; n += 1) scan('OTHER-' + n)
    expect(dialog()).toBeNull()
    scan('FIRST')
    expect(dialog()).not.toBeNull()
    expect(dialogCode()).toBe('FIRST')
  })
})

describe('ScanScreen: closing the pop-up', () => {
  it('closes with its button', () => {
    renderScan()
    scan('A')
    scan('A')
    fireEvent.press(screen.getByTestId('duplicate-dialog-dismiss', hidden))
    expect(dialog()).toBeNull()
  })
  it('closes with the back button of Android, which the modal reports', () => {
    renderScan()
    scan('A')
    scan('A')
    act(() => {
      screen.UNSAFE_getByType(Modal).props.onRequestClose()
    })
    expect(dialog()).toBeNull()
  })
  it('can open again for the next repeat', () => {
    renderScan()
    scan('A')
    scan('A')
    fireEvent.press(screen.getByTestId('duplicate-dialog-dismiss', hidden))
    scan('A')
    expect(dialog()).not.toBeNull()
  })
  it('is not closed by a scan that comes in while it is open', () => {
    renderScan()
    scan('A')
    scan('A')
    scan('B')
    expect(dialog()).not.toBeNull()
    expect(dialogCode()).toBe('A')
    expect(lastCode()).toBe('B')
  })
  it('shows the new code when another repeat comes in while it is open', () => {
    renderScan()
    scan('A')
    scan('B')
    scan('A')
    expect(dialogCode()).toBe('A')
    scan('B')
    expect(dialogCode()).toBe('B')
  })
})
