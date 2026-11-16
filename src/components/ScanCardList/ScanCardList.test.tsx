import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { createScanStore } from '../../scan/scanStore'
import { formatScanTime } from '../../scan/recentScans'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { ScanCardList } from './ScanCardList'

const T1 = new Date(2026, 10, 16, 9, 5, 7).getTime()
const T2 = new Date(2026, 10, 16, 9, 6, 8).getTime()

function renderList(store = createScanStore(), initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <ScanCardList store={store} />
      </I18nProvider>
    </Themed>,
  )
  return store
}

const cards = () => screen.queryAllByTestId(/^scan-card-\d+$/)

describe('ScanCardList: with no scan', () => {
  it('says that there is nothing yet, in Indonesian at first', () => {
    renderList()
    expect(screen.getByTestId('scan-list-empty').props.children).toBe(idMessages.data.scansEmpty)
  })
  it('says it in English when the language is English', () => {
    renderList(createScanStore(), 'en')
    expect(screen.getByTestId('scan-list-empty').props.children).toBe(enMessages.data.scansEmpty)
  })
  it('shows no card', () => {
    renderList()
    expect(cards()).toHaveLength(0)
  })
  it('has its title and its note all the same', () => {
    renderList()
    expect(screen.getByTestId('scan-list-title').props.children).toBe(idMessages.data.scansTitle)
    expect(screen.getByTestId('scan-list-note').props.children).toBe(idMessages.data.scansNote)
  })
})

describe('ScanCardList: with scans', () => {
  it('shows a card for each scan, with its code and its time', () => {
    const store = createScanStore()
    store.add('A', T1)
    store.add('B', T2)
    renderList(store)
    expect(cards()).toHaveLength(2)
    expect(screen.getByText('A')).toBeTruthy()
    expect(screen.getByText(formatScanTime(T1))).toBeTruthy()
    expect(screen.getByText(formatScanTime(T2))).toBeTruthy()
  })
  it('shows the newest scan first', () => {
    const store = createScanStore()
    store.add('OLD', T1)
    store.add('NEW', T2)
    renderList(store)
    const [first, second] = cards()
    if (first === undefined || second === undefined) throw new Error('Expected two cards')
    expect(first.props.testID).toBe('scan-card-2')
    expect(second.props.testID).toBe('scan-card-1')
  })
  it('shows the same code twice as two cards', () => {
    const store = createScanStore()
    store.add('SAME', T1)
    store.add('SAME', T2)
    renderList(store)
    expect(screen.getAllByText('SAME')).toHaveLength(2)
  })
  it('no longer says that there is nothing', () => {
    const store = createScanStore()
    store.add('A', T1)
    renderList(store)
    expect(screen.queryByTestId('scan-list-empty')).toBeNull()
  })
  it('follows the store: a card appears when a scan is added', () => {
    const store = renderList()
    expect(cards()).toHaveLength(0)
    act(() => {
      store.add('LATE', T1)
    })
    expect(cards()).toHaveLength(1)
    expect(screen.getByText('LATE')).toBeTruthy()
    expect(screen.queryByTestId('scan-list-empty')).toBeNull()
  })
  it('uses the store of the app when it is given none', () => {
    render(
      <Themed>
        <I18nProvider>
          <ScanCardList />
        </I18nProvider>
      </Themed>,
    )
    expect(screen.getByTestId('scan-card-list')).toBeTruthy()
  })
})

describe('ScanCardList: words and colours', () => {
  it('has the title and the note in English when the language is English', () => {
    renderList(createScanStore(), 'en')
    expect(screen.getByTestId('scan-list-title').props.children).toBe(enMessages.data.scansTitle)
    expect(screen.getByTestId('scan-list-note').props.children).toBe(enMessages.data.scansNote)
  })
  it('writes the title in the text colour and the note and the empty text in the secondary colour, in light and in dark', () => {
    renderList()
    const color = (id: string) => styleOf(screen.getByTestId(id)).color
    expect(color('scan-list-title')).toBe(lightPalette.text)
    expect(color('scan-list-note')).toBe(lightPalette.textSecondary)
    expect(color('scan-list-empty')).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(color('scan-list-title')).toBe(darkPalette.text)
    expect(color('scan-list-note')).toBe(darkPalette.textSecondary)
    expect(color('scan-list-empty')).toBe(darkPalette.textSecondary)
  })
  it('fills the room that it is given, so that it scrolls under the lines above it', () => {
    renderList()
    expect(styleOf(screen.getByTestId('scan-card-list')).flex).toBe(1)
  })
})
