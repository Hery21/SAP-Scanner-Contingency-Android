import { fireEvent, render, screen, within } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { MAX_RECENT_SCANS } from '../../scan/recentScans'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../../components/componentTestSupport'
import { darkPalette, lightPalette } from '../../theme/tokens'
import { ScanScreen } from './ScanScreen'

// The navigation is faked: the hook of the router only keeps the effect it was given.
const mockFocusEffects: (() => unknown)[] = []
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: () => unknown) => {
    mockFocusEffects.push(effect)
  },
}))

beforeEach(() => {
  mockFocusEffects.length = 0
})

const WHEN = new Date(2026, 10, 16, 9, 5, 7).getTime()

function renderScan(initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <ScanScreen now={() => WHEN} />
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

describe('ScanScreen: before a scan', () => {
  it('has the scan field, and says that nothing is scanned yet, in Indonesian at first', () => {
    renderScan()
    expect(input()).toBeTruthy()
    expect(screen.getByTestId('scan-empty').props.children).toBe(idMessages.scan.nothingYet)
  })
  it('says it in English when the language is English', () => {
    renderScan('en')
    expect(screen.getByTestId('scan-empty').props.children).toBe(enMessages.scan.nothingYet)
  })
  it('shows no last scan and no earlier scans', () => {
    renderScan()
    expect(screen.queryByTestId('scan-last-card')).toBeNull()
    expect(screen.queryByTestId('scan-recent')).toBeNull()
  })
  it('is no placeholder any more', () => {
    renderScan()
    expect(screen.queryByTestId('scan-placeholder')).toBeNull()
  })
  it('asks the router to focus the field when the screen comes into focus', () => {
    renderScan()
    expect(mockFocusEffects.length).toBeGreaterThan(0)
  })
  it('fills the screen', () => {
    renderScan()
    expect(styleOf(screen.getByTestId('scan-screen')).flex).toBe(1)
  })
})

describe('ScanScreen: a scan', () => {
  it('shows the code, and the time of the scan, as the last scan', () => {
    renderScan()
    scan('4006381333931')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('4006381333931')
    expect(screen.getByTestId('scan-last-time').props.children).toBe('09:05:07')
    expect(screen.queryByTestId('scan-empty')).toBeNull()
  })
  it('shows the title of the last scan in both languages', () => {
    renderScan('en')
    scan('A')
    expect(
      within(screen.getByTestId('scan-last-card')).getByText(enMessages.scan.lastScan),
    ).toBeTruthy()
  })
  it('announces a new scan to a screen reader', () => {
    renderScan()
    scan('A')
    expect(screen.getByTestId('scan-last-code').props.accessibilityLiveRegion).toBe('polite')
  })
  it('cleans the code before it shows it', () => {
    renderScan()
    scan('  X1\r')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('X1')
  })
  it('shows nothing for an Enter with nothing before it', () => {
    renderScan()
    scan('   ')
    expect(screen.queryByTestId('scan-last-card')).toBeNull()
    expect(screen.getByTestId('scan-empty')).toBeTruthy()
  })
  it('makes the newest scan the last scan, and moves the one before it to the earlier scans', () => {
    renderScan()
    scan('FIRST')
    scan('SECOND')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('SECOND')
    const earlier = within(screen.getByTestId('scan-recent'))
    expect(earlier.getByText('FIRST')).toBeTruthy()
    expect(earlier.queryByText('SECOND')).toBeNull()
  })
  it('shows no earlier scans for a single scan, and the title of the earlier scans once there are some', () => {
    renderScan()
    scan('A')
    expect(screen.queryByTestId('scan-recent')).toBeNull()
    scan('B')
    expect(within(screen.getByTestId('scan-recent')).getByText(idMessages.scan.recent)).toBeTruthy()
  })
  it('shows the same code twice as two scans, because duplicates are not decided yet (Q4)', () => {
    renderScan()
    scan('SAME')
    scan('SAME')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('SAME')
    expect(screen.getAllByTestId(/^scan-recent-row-/)).toHaveLength(1)
  })
  it('keeps only the last scans: the last one and the earlier ones together are no more than the list allows', () => {
    renderScan()
    for (let n = 1; n <= MAX_RECENT_SCANS + 2; n += 1) scan('C' + n)
    expect(screen.getByTestId('scan-last-code').props.children).toBe('C' + (MAX_RECENT_SCANS + 2))
    expect(screen.getAllByTestId(/^scan-recent-row-/)).toHaveLength(MAX_RECENT_SCANS - 1)
    expect(screen.queryByTestId('scan-recent-row-1')).toBeNull()
    expect(screen.queryByTestId('scan-recent-row-2')).toBeNull()
    expect(screen.getByTestId('scan-recent-row-3')).toBeTruthy()
  })
  it('shows the code and the time in each earlier scan, newest first', () => {
    renderScan()
    scan('ONE')
    scan('TWO')
    scan('THREE')
    const [newer, older] = screen.getAllByTestId(/^scan-recent-row-/)
    if (newer === undefined || older === undefined) throw new Error('Expected two earlier scans')
    expect(within(newer).getByText('TWO')).toBeTruthy()
    expect(within(older).getByText('ONE')).toBeTruthy()
    expect(within(newer).getByText('09:05:07')).toBeTruthy()
  })
  it('keeps the scan field after a scan, ready for the next one', () => {
    renderScan()
    scan('A')
    expect(input().props.value).toBe('')
    scan('B')
    expect(screen.getByTestId('scan-last-code').props.children).toBe('B')
  })
})

describe('ScanScreen: the look comes from the theme, in both colour schemes', () => {
  it('draws the screen on the background colour, in light and in dark', () => {
    renderScan()
    expect(styleOf(screen.getByTestId('scan-screen')).backgroundColor).toBe(lightPalette.background)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('scan-screen')).backgroundColor).toBe(darkPalette.background)
  })
  it('draws the cards on the surface colour with a border, in light and in dark', () => {
    renderScan()
    scan('A')
    scan('B')
    for (const id of ['scan-last-card', 'scan-recent']) {
      expect(styleOf(screen.getByTestId(id)).backgroundColor).toBe(lightPalette.surface)
      expect(styleOf(screen.getByTestId(id)).borderColor).toBe(lightPalette.border)
    }
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    for (const id of ['scan-last-card', 'scan-recent']) {
      expect(styleOf(screen.getByTestId(id)).backgroundColor).toBe(darkPalette.surface)
      expect(styleOf(screen.getByTestId(id)).borderColor).toBe(darkPalette.border)
    }
  })
  it('writes the last code in the text colour and the time in the secondary text colour, in light and in dark', () => {
    renderScan()
    scan('A')
    expect(styleOf(screen.getByTestId('scan-last-code')).color).toBe(lightPalette.text)
    expect(styleOf(screen.getByTestId('scan-last-time')).color).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('scan-last-code')).color).toBe(darkPalette.text)
    expect(styleOf(screen.getByTestId('scan-last-time')).color).toBe(darkPalette.textSecondary)
  })
  it('writes the empty text in the secondary text colour, in light and in dark', () => {
    renderScan()
    expect(styleOf(screen.getByTestId('scan-empty')).color).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(styleOf(screen.getByTestId('scan-empty')).color).toBe(darkPalette.textSecondary)
  })
})
