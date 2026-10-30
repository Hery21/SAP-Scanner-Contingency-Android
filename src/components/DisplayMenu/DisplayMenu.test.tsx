import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import { LANGUAGE_NAMES, type Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { lightTheme } from '../../theme/theme'
import { darkPalette, layout, lightPalette, radius, spacing } from '../../theme/tokens'
import { freezeAnimations } from '../animationTestSupport'
import { TOGGLE_THEME, ThemeToggle, Themed, isChecked, styleOf } from '../componentTestSupport'
import { DisplayMenu, MENU_REVEAL_MS, displayMenuInset } from './DisplayMenu'

const animations = freezeAnimations()
beforeEach(() => animations.hold())
afterEach(() => animations.release())

function renderMenu(initialLanguage?: Language) {
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={initialLanguage}>
        <DisplayMenu />
      </I18nProvider>
    </Themed>,
  )
}

const button = () => screen.getByTestId('display-menu-button')
const open = () => fireEvent.press(button())
const isExpanded = () => {
  const props = button().props as {
    accessibilityState?: { expanded?: boolean }
    'aria-expanded'?: boolean
  }
  return props.accessibilityState?.expanded === true || props['aria-expanded'] === true
}

describe('DisplayMenu: the button', () => {
  it('is a button named in the language of the screen', () => {
    renderMenu()
    expect(screen.getByRole('button', { name: idMessages.display.label })).toBeTruthy()
  })
  it('is named in English when the language is English', () => {
    renderMenu('en')
    expect(screen.getByRole('button', { name: enMessages.display.label })).toBeTruthy()
  })
  it('says the language and the theme in a few letters', () => {
    renderMenu()
    expect(screen.getByText('ID · ' + idMessages.theme.system)).toBeTruthy()
  })
  it('says it in English when the language is English', () => {
    renderMenu('en')
    expect(screen.getByText('EN · ' + enMessages.theme.system)).toBeTruthy()
  })
  it('is as high as a touch target, and its pill is the compact button of the theme', () => {
    renderMenu()
    expect(styleOf(button()).height).toBeGreaterThanOrEqual(layout.touchTargetMinimum)
    expect(styleOf(screen.getByTestId('display-menu-pill')).height).toBe(layout.compactButtonHeight)
    expect(styleOf(screen.getByTestId('display-menu-pill')).borderRadius).toBe(radius.pill)
  })
  it('floats at the top right, over the screen', () => {
    renderMenu()
    const bar = styleOf(screen.getByTestId('display-menu-bar'))
    expect(bar.position).toBe('absolute')
    expect(bar.top).toBe(spacing.sm)
    expect(bar.right).toBe(layout.screenPadding)
    expect(bar.left).toBe(layout.screenPadding)
    expect(bar.alignItems).toBe('flex-end')
  })
  it('lets the touches through to the screen under it while it is closed', () => {
    renderMenu()
    const overlay = screen.getByTestId('display-menu')
    // React Native may keep pointerEvents as a prop or move it into the style, so either is accepted.
    const found =
      overlay.props.pointerEvents ?? (styleOf(overlay) as { pointerEvents?: string }).pointerEvents
    expect(found).toBe('box-none')
  })
})

describe('DisplayMenu: opening and closing', () => {
  it('shows no switches and no backdrop at first, and says that it is collapsed', () => {
    renderMenu()
    expect(screen.queryByTestId('display-menu-popover')).toBeNull()
    expect(screen.queryByTestId('display-menu-backdrop')).toBeNull()
    expect(screen.queryByLabelText(LANGUAGE_NAMES.en)).toBeNull()
    expect(screen.queryByLabelText(idMessages.theme.dark)).toBeNull()
    expect(isExpanded()).toBe(false)
  })
  it('opens a card with the language switch and the theme switch when the button is pressed', () => {
    renderMenu()
    open()
    expect(screen.getByTestId('display-menu-popover')).toBeTruthy()
    expect(screen.getByTestId('language-switch')).toBeTruthy()
    expect(screen.getByTestId('theme-switch')).toBeTruthy()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(isExpanded()).toBe(true)
  })
  it('closes when the button is pressed again', () => {
    renderMenu()
    open()
    open()
    expect(screen.queryByTestId('display-menu-popover')).toBeNull()
    expect(isExpanded()).toBe(false)
  })
  it('closes when the screen outside the card is pressed', () => {
    renderMenu()
    open()
    fireEvent.press(screen.getByTestId('display-menu-backdrop'))
    expect(screen.queryByTestId('display-menu-popover')).toBeNull()
    expect(screen.queryByTestId('display-menu-backdrop')).toBeNull()
  })
  it('keeps the backdrop away from a screen reader: the button already says what it does', () => {
    renderMenu()
    open()
    const backdrop = screen.getByTestId('display-menu-backdrop')
    expect(backdrop.props.accessible).toBe(false)
    expect(backdrop.props.importantForAccessibility).toBe('no')
  })
  it('stays open after a language is chosen, and the button follows the choice', () => {
    renderMenu()
    open()
    fireEvent.press(screen.getByLabelText(LANGUAGE_NAMES.en))
    expect(screen.getByTestId('display-menu-popover')).toBeTruthy()
    expect(isChecked(screen.getByLabelText(LANGUAGE_NAMES.en))).toBe(true)
    expect(screen.getByText('EN · ' + enMessages.theme.system)).toBeTruthy()
    expect(screen.getByRole('button', { name: enMessages.display.label })).toBeTruthy()
  })
  it('stays open after a theme is chosen, and the button follows the choice', () => {
    renderMenu()
    open()
    fireEvent.press(screen.getByLabelText(idMessages.theme.dark))
    expect(screen.getByTestId('display-menu-popover')).toBeTruthy()
    expect(screen.getByText('ID · ' + idMessages.theme.dark)).toBeTruthy()
  })
})

describe('DisplayMenu: the look comes from the theme, in both colour schemes', () => {
  it('draws the pill and the card in the raised surface, in light and in dark', () => {
    renderMenu()
    open()
    const pill = () => styleOf(screen.getByTestId('display-menu-pill'))
    const card = () => styleOf(screen.getByTestId('display-menu-popover'))
    expect(pill().backgroundColor).toBe(lightPalette.surfaceRaised)
    expect(pill().borderWidth).toBe(layout.borderWidth)
    expect(card().backgroundColor).toBe(lightPalette.surfaceRaised)
    expect(card().borderColor).toBe(lightPalette.border)
    expect(card().borderRadius).toBe(radius.large)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(pill().backgroundColor).toBe(darkPalette.surfaceRaised)
    expect(card().backgroundColor).toBe(darkPalette.surfaceRaised)
    expect(card().borderColor).toBe(darkPalette.border)
  })
  it('turns the border of the pill to the primary colour while the menu is open', () => {
    renderMenu()
    expect(styleOf(screen.getByTestId('display-menu-pill')).borderColor).toBe(
      lightPalette.fieldBorder,
    )
    open()
    expect(styleOf(screen.getByTestId('display-menu-pill')).borderColor).toBe(lightPalette.primary)
  })
  it('writes the text of the pill in the text colour, in light and in dark', () => {
    renderMenu()
    const text = () => styleOf(screen.getByText(/^ID · /))
    expect(text().color).toBe(lightPalette.text)
    expect(text().fontFamily).toBe('Inter_500Medium')
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(text().color).toBe(darkPalette.text)
  })
  it('turns the chevron down while closed and up while open', () => {
    renderMenu()
    expect(styleOf(screen.getByTestId('display-menu-chevron')).transform).toEqual([
      { rotate: '45deg' },
    ])
    open()
    expect(styleOf(screen.getByTestId('display-menu-chevron')).transform).toEqual([
      { rotate: '-135deg' },
    ])
  })
  it('keeps the card as wide as the screen allows, up to a limit, and under the button', () => {
    renderMenu()
    open()
    const card = styleOf(screen.getByTestId('display-menu-popover'))
    expect(card.width).toBe('100%')
    expect(card.maxWidth).toBe(320)
  })
})

describe('DisplayMenu: the card comes in with a move', () => {
  it('does not move anything while it is closed', () => {
    renderMenu()
    expect(animations.timing).not.toHaveBeenCalled()
  })
  it('starts one move to the full view when it opens', () => {
    renderMenu()
    open()
    expect(animations.timing).toHaveBeenCalledTimes(1)
    expect(animations.timing).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ toValue: 1, duration: MENU_REVEAL_MS }),
    )
    expect(animations.start).toHaveBeenCalledTimes(1)
  })
  it('starts the move again each time it opens', () => {
    renderMenu()
    open()
    open()
    open()
    expect(animations.timing).toHaveBeenCalledTimes(2)
  })
  it('stops the move when it closes, so no timer is left behind', () => {
    renderMenu()
    open()
    open()
    expect(animations.stop).toHaveBeenCalledTimes(1)
  })
  it('stops the move when the screen goes away while it is open', () => {
    renderMenu()
    open()
    screen.unmount()
    expect(animations.stop).toHaveBeenCalledTimes(1)
  })
})

describe('displayMenuInset', () => {
  it('leaves room under the button, so the content of the screen starts below it', () => {
    expect(displayMenuInset(lightTheme)).toBeGreaterThan(spacing.sm + layout.touchTargetMinimum)
  })
})
