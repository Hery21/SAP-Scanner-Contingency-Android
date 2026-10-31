import { fireEvent, render, screen, within } from '@testing-library/react-native'
import { Path } from 'react-native-svg'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { TABS } from '../../navigation/tabs'
import { darkPalette, layout, lightPalette, radius, spacing, typography } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { AppTabBar, type TabBarProps } from './AppTabBar'

// The bottom inset, as the safe area says it. A test changes it.
let mockBottomInset = 0
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: mockBottomInset, left: 0 }),
}))

beforeEach(() => {
  mockBottomInset = 0
})

const ROUTES = [
  { key: 'index-1', name: 'index' },
  { key: 'scan-2', name: 'scan' },
  { key: 'settings-3', name: 'settings' },
]

type TabEvent = { type: string; target: string; canPreventDefault?: boolean }

function makeBar(options: { index?: number; routes?: typeof ROUTES; prevent?: boolean } = {}) {
  const emit = jest.fn((event: TabEvent) => ({
    type: event.type,
    defaultPrevented: options.prevent === true,
  }))
  const navigate = jest.fn()
  const props: TabBarProps = {
    state: { index: options.index ?? 0, routes: options.routes ?? ROUTES },
    navigation: { emit, navigate },
  }
  return { props, emit, navigate }
}

function renderBar(props: TabBarProps, initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <AppTabBar {...props} />
      </I18nProvider>
    </Themed>,
  )
}

const isSelected = (element: { props: object }) => {
  const props = element.props as {
    accessibilityState?: { selected?: boolean }
    'aria-selected'?: boolean
  }
  return props.accessibilityState?.selected === true || props['aria-selected'] === true
}
// The icons are hidden from a screen reader on purpose, so the lookup must ask for hidden elements.
const iconIn = (testID: string, name: string) =>
  within(screen.getByTestId(testID)).queryByTestId('tab-icon-' + name, {
    includeHiddenElements: true,
  })

describe('AppTabBar: what it shows', () => {
  it('shows the three tabs in order, as tabs named in Indonesian at first', () => {
    renderBar(makeBar().props)
    const tabs = screen.getAllByRole('tab')
    expect(tabs).toHaveLength(3)
    expect(screen.getByRole('tab', { name: idMessages.tabs.data })).toBe(tabs[0])
    expect(screen.getByRole('tab', { name: idMessages.tabs.scan })).toBe(tabs[1])
    expect(screen.getByRole('tab', { name: idMessages.tabs.settings })).toBe(tabs[2])
  })
  it('writes the name of each tab under its icon', () => {
    renderBar(makeBar().props)
    expect(screen.getByText(idMessages.tabs.data)).toBeTruthy()
    expect(screen.getByText(idMessages.tabs.scan)).toBeTruthy()
    expect(screen.getByText(idMessages.tabs.settings)).toBeTruthy()
  })
  it('speaks English when the language is English', () => {
    renderBar(makeBar().props, 'en')
    expect(screen.getByRole('tab', { name: enMessages.tabs.data })).toBeTruthy()
    expect(screen.getByRole('tab', { name: enMessages.tabs.scan })).toBeTruthy()
    expect(screen.getByRole('tab', { name: enMessages.tabs.settings })).toBeTruthy()
  })
  it('is a tab list for a screen reader', () => {
    renderBar(makeBar().props)
    expect(screen.getByTestId('tab-bar-surface').props.accessibilityRole).toBe('tablist')
  })
  it('marks the tab that is showing as selected, and only that one', () => {
    renderBar(makeBar({ index: 2 }).props)
    expect(isSelected(screen.getByTestId('tab-index'))).toBe(false)
    expect(isSelected(screen.getByTestId('tab-scan'))).toBe(false)
    expect(isSelected(screen.getByTestId('tab-settings'))).toBe(true)
  })
  it('draws an icon in the first and the last tab, and none in the Scan tab, whose icon is in the raised button', () => {
    renderBar(makeBar().props)
    expect(iconIn('tab-index', 'data')).not.toBeNull()
    expect(iconIn('tab-settings', 'settings')).not.toBeNull()
    expect(iconIn('tab-scan', 'scan')).toBeNull()
  })
  it('keeps each name on one line', () => {
    renderBar(makeBar().props)
    expect(screen.getByText(idMessages.tabs.settings).props.numberOfLines).toBe(1)
  })
  it('shows no tab for a route that it does not know', () => {
    const routes = [...ROUTES, { key: 'other-4', name: 'other' }]
    renderBar(makeBar({ routes }).props)
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })
})

describe('AppTabBar: pressing', () => {
  it('tells the navigator that a tab was pressed, and goes to it', () => {
    const { props, emit, navigate } = makeBar()
    renderBar(props)
    fireEvent.press(screen.getByTestId('tab-settings'))
    expect(emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'settings-3',
      canPreventDefault: true,
    })
    expect(navigate).toHaveBeenCalledTimes(1)
    expect(navigate).toHaveBeenCalledWith('settings')
  })
  it('tells the navigator, and goes nowhere, when the tab that is showing is pressed', () => {
    const { props, emit, navigate } = makeBar({ index: 0 })
    renderBar(props)
    fireEvent.press(screen.getByTestId('tab-index'))
    expect(emit).toHaveBeenCalledTimes(1)
    expect(navigate).not.toHaveBeenCalled()
  })
  it('goes nowhere when the navigator prevents the press', () => {
    const { props, navigate } = makeBar({ prevent: true })
    renderBar(props)
    fireEvent.press(screen.getByTestId('tab-scan'))
    expect(navigate).not.toHaveBeenCalled()
  })
  it('tells the navigator about a long press, and goes nowhere', () => {
    const { props, emit, navigate } = makeBar()
    renderBar(props)
    fireEvent(screen.getByTestId('tab-settings'), 'longPress')
    expect(emit).toHaveBeenCalledWith({ type: 'tabLongPress', target: 'settings-3' })
    expect(navigate).not.toHaveBeenCalled()
  })
})

describe('AppTabBar: the raised Scan button', () => {
  it('goes to the Scan tab when it is pressed, as the tab itself does', () => {
    const { props, emit, navigate } = makeBar()
    renderBar(props)
    fireEvent.press(screen.getByTestId('tab-scan-button'))
    expect(emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'scan-2',
      canPreventDefault: true,
    })
    expect(navigate).toHaveBeenCalledWith('scan')
  })
  it('does nothing but tell the navigator when the Scan tab is showing', () => {
    const { props, emit, navigate } = makeBar({ index: 1 })
    renderBar(props)
    fireEvent.press(screen.getByTestId('tab-scan-button'))
    expect(emit).toHaveBeenCalledTimes(1)
    expect(navigate).not.toHaveBeenCalled()
  })
  it('is left out of what a screen reader reads, because the Scan tab already says it', () => {
    renderBar(makeBar().props)
    const button = screen.getByTestId('tab-scan-button')
    expect(button.props.accessible).toBe(false)
    expect(button.props.importantForAccessibility).toBe('no')
    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })
  it('is drawn in the bar and not in the row of tabs, so that all of it is inside the bounds that Android gives touches to', () => {
    renderBar(makeBar().props)
    const bar = screen.getByTestId('tab-bar')
    const button = screen.getByTestId('tab-scan-button')
    expect(bar).toContainElement(button)
    expect(screen.getByTestId('tab-bar-surface')).not.toContainElement(button)
  })
  it('floats at the top of the bar, in the middle, and lets touches through around it', () => {
    renderBar(makeBar().props)
    const box = screen.getByTestId('tab-scan-button-box')
    const style = styleOf(box)
    expect(style.position).toBe('absolute')
    expect(style.top).toBe(0)
    expect(style.alignItems).toBe('center')
    // React Native may keep pointerEvents as a prop or move it into the style, so either is accepted.
    const found = box.props.pointerEvents ?? (style as { pointerEvents?: string }).pointerEvents
    expect(found).toBe('box-none')
  })
  it('is a round button, in the primary colour, with a ring in the colour of the screen, in light and in dark', () => {
    renderBar(makeBar().props)
    const button = () => styleOf(screen.getByTestId('tab-scan-button'))
    expect(button().width).toBe(layout.scanButtonSize)
    expect(button().height).toBe(layout.scanButtonSize)
    expect(button().borderRadius).toBe(radius.pill)
    expect(button().backgroundColor).toBe(lightPalette.primary)
    expect(button().borderWidth).toBe(spacing.xs)
    expect(button().borderColor).toBe(lightPalette.background)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(button().backgroundColor).toBe(darkPalette.primary)
    expect(button().borderColor).toBe(darkPalette.background)
  })
  it('has a shadow made from the overlay colour of the theme', () => {
    renderBar(makeBar().props)
    const shadow = (styleOf(screen.getByTestId('tab-scan-button')) as { boxShadow?: string })
      .boxShadow
    expect(shadow).toContain(lightPalette.overlay)
  })
  it('draws the scan icon in it, larger than the others, in the colour for text on the primary colour, in light and in dark', () => {
    renderBar(makeBar().props)
    const icon = () =>
      within(screen.getByTestId('tab-scan-button')).getByTestId('tab-icon-scan', {
        includeHiddenElements: true,
      })
    expect(styleOf(icon()).width).toBe(layout.iconXLarge)
    expect(layout.iconXLarge).toBeGreaterThan(layout.iconLarge)
    const stroke = () => within(icon()).UNSAFE_getAllByType(Path)[0]?.props.stroke
    expect(stroke()).toBe(lightPalette.onPrimary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(stroke()).toBe(darkPalette.onPrimary)
  })
})

describe('AppTabBar: the look comes from the theme, in both colour schemes', () => {
  it('writes the selected tab in the primary colour and the others in the secondary text colour, in light and in dark', () => {
    renderBar(makeBar({ index: 0 }).props)
    const color = (text: string) => styleOf(screen.getByText(text)).color
    expect(color(idMessages.tabs.data)).toBe(lightPalette.primary)
    expect(color(idMessages.tabs.settings)).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(color(idMessages.tabs.data)).toBe(darkPalette.primary)
    expect(color(idMessages.tabs.settings)).toBe(darkPalette.textSecondary)
  })
  it('writes the name of the Scan tab in the primary colour while the Scan tab is showing', () => {
    renderBar(makeBar({ index: 1 }).props)
    expect(styleOf(screen.getByText(idMessages.tabs.scan)).color).toBe(lightPalette.primary)
    expect(styleOf(screen.getByText(idMessages.tabs.data)).color).toBe(lightPalette.textSecondary)
  })
  it('writes the selected tab in a heavier font than the others', () => {
    renderBar(makeBar({ index: 0 }).props)
    expect(styleOf(screen.getByText(idMessages.tabs.data)).fontFamily).toBe('Inter_600SemiBold')
    expect(styleOf(screen.getByText(idMessages.tabs.settings)).fontFamily).toBe('Inter_500Medium')
    expect(styleOf(screen.getByText(idMessages.tabs.settings)).fontSize).toBe(
      typography.size.caption,
    )
  })
  it('draws the icons in the same colour as the names', () => {
    renderBar(makeBar({ index: 0 }).props)
    const paths = (testID: string) => within(screen.getByTestId(testID)).UNSAFE_getAllByType(Path)
    expect(paths('tab-index')[0]?.props.stroke).toBe(lightPalette.primary)
    expect(paths('tab-settings')[0]?.props.stroke).toBe(lightPalette.textSecondary)
  })
  it('draws the bar on the surface colour with a line above it, and the strip where the button rises in the colour of the screen', () => {
    renderBar(makeBar().props)
    const surface = () => styleOf(screen.getByTestId('tab-bar-surface'))
    const strip = () => styleOf(screen.getByTestId('tab-bar'))
    expect(surface().flexDirection).toBe('row')
    expect(surface().backgroundColor).toBe(lightPalette.surface)
    expect(surface().borderTopWidth).toBe(layout.borderWidth)
    expect(surface().borderTopColor).toBe(lightPalette.border)
    expect(strip().backgroundColor).toBe(lightPalette.background)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(surface().backgroundColor).toBe(darkPalette.surface)
    expect(surface().borderTopColor).toBe(darkPalette.border)
    expect(strip().backgroundColor).toBe(darkPalette.background)
  })
})

describe('AppTabBar: the size, and the safe area at the bottom', () => {
  it('has a strip above the bar as tall as the button rises, and a bar as tall as the theme says', () => {
    renderBar(makeBar().props)
    expect(styleOf(screen.getByTestId('tab-bar')).paddingTop).toBe(layout.scanButtonRaise)
    expect(styleOf(screen.getByTestId('tab-bar-surface')).height).toBe(layout.tabBarHeight)
  })
  it('adds the bottom inset of the screen to the bar, as space under the tabs', () => {
    mockBottomInset = 16
    renderBar(makeBar().props)
    const surface = styleOf(screen.getByTestId('tab-bar-surface'))
    expect(surface.height).toBe(layout.tabBarHeight + 16)
    expect(surface.paddingBottom).toBe(16)
  })
  it('adds nothing when the screen has no inset', () => {
    renderBar(makeBar().props)
    expect(styleOf(screen.getByTestId('tab-bar-surface')).paddingBottom).toBe(0)
  })
  it('has tabs and a button that are big enough to touch', () => {
    expect(layout.tabBarHeight).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(layout.scanButtonSize).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
  })
  it('raises the button by less than its own height, so that part of it is on the bar', () => {
    expect(layout.scanButtonRaise).toBeGreaterThan(0)
    expect(layout.scanButtonRaise).toBeLessThan(layout.scanButtonSize)
  })
  it('keeps the name of the Scan tab clear of the button, and every name inside the bar', () => {
    const buttonBottom = layout.scanButtonSize - layout.scanButtonRaise
    const nameTop = spacing.sm + layout.iconLarge
    expect(buttonBottom).toBeLessThanOrEqual(nameTop)
    expect(nameTop + typography.lineHeight.caption).toBeLessThanOrEqual(layout.tabBarHeight)
  })
  it('has the tabs of equal width, so that the button is over the middle one', () => {
    renderBar(makeBar().props)
    for (const tab of TABS) {
      expect(styleOf(screen.getByTestId('tab-' + tab.name)).flex).toBe(1)
    }
  })
})
