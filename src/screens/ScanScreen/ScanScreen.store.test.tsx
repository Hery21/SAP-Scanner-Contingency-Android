import { fireEvent, render, screen } from '@testing-library/react-native'
import { Themed } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import { createScanStore } from '../../scan/scanStore'
import { ScanScreen } from './ScanScreen'

// The navigation is faked: the hook of the router only keeps the effect it was given.
jest.mock('expo-router', () => ({
  useFocusEffect: () => undefined,
}))

const T1 = new Date(2026, 10, 16, 9, 5, 7).getTime()
const T2 = new Date(2026, 10, 16, 9, 6, 8).getTime()

function renderScan() {
  const clock = { value: T1 }
  const store = createScanStore()
  render(
    <Themed>
      <I18nProvider>
        <ScanScreen now={() => clock.value} feedback={() => undefined} store={store} />
      </I18nProvider>
    </Themed>,
  )
  return { clock, store }
}

// While a pop-up is open the screen is behind it, so the lookups ask for hidden elements too.
const input = () => screen.getByTestId('scan-input', { includeHiddenElements: true })

// What a scanner does: it types the code, and then presses Enter.
function scan(code: string) {
  fireEvent.changeText(input(), code)
  fireEvent(input(), 'submitEditing')
}

describe('ScanScreen: the store of the scans', () => {
  it('puts nothing in the store before anything is scanned', () => {
    const { store } = renderScan()
    expect(store.getScans()).toEqual([])
  })
  it('puts a scan that is taken into the store, with its code and the time of the moment', () => {
    const { store } = renderScan()
    scan('4006381333931')
    expect(store.getScans()).toHaveLength(1)
    expect(store.getScans()[0]?.code).toBe('4006381333931')
    expect(store.getScans()[0]?.scannedAt).toBe(T1)
  })
  it('puts the newest scan first, each with its own time', () => {
    const { store, clock } = renderScan()
    scan('A')
    clock.value = T2
    scan('B')
    expect(store.getScans().map((item) => item.code)).toEqual(['B', 'A'])
    expect(store.getScans().map((item) => item.scannedAt)).toEqual([T2, T1])
  })
  it('puts a repeated code in the store as well, because a repeat is a scan (the pop-up only warns)', () => {
    const { store } = renderScan()
    scan('SAME')
    scan('SAME')
    expect(store.getScans().map((item) => item.code)).toEqual(['SAME', 'SAME'])
  })
  it('puts nothing in the store for an Enter with nothing before it, which is not a scan', () => {
    const { store } = renderScan()
    scan('')
    scan('   ')
    expect(store.getScans()).toEqual([])
  })
  it('keeps more than the last ten scans, which the scan screen shows', () => {
    const { store } = renderScan()
    for (let n = 1; n <= 12; n += 1) scan('C' + n)
    expect(store.getScans()).toHaveLength(12)
  })
})
