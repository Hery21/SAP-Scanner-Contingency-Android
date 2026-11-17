import { fireEvent, render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { darkPalette, layout, lightPalette, radius } from '../../theme/tokens'
import { TOGGLE_THEME, ThemeToggle, Themed, styleOf } from '../componentTestSupport'
import { DevToolsCard, type DevToolsCardProps } from './DevToolsCard'

type Options = Partial<DevToolsCardProps> & { initialLanguage?: Language }

function renderCard(options: Options = {}) {
  const onWrite = jest.fn()
  const onSignOut = jest.fn()
  render(
    <Themed>
      <ThemeToggle />
      <I18nProvider initialLanguage={options.initialLanguage}>
        <DevToolsCard
          apiMode={options.apiMode ?? 'mock'}
          signedIn={options.signedIn ?? false}
          onWrite={options.onWrite ?? onWrite}
          onSignOut={options.onSignOut ?? onSignOut}
        />
      </I18nProvider>
    </Themed>,
  )
  return { onWrite, onSignOut }
}

// The contrast of two hex colours, as WCAG defines it. Text needs 4.5 to 1.
function luminance(hex: string): number {
  const value = hex.replace('#', '')
  const channels = [0, 2, 4].map((at) => {
    const channel = Number.parseInt(value.slice(at, at + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0)
}
function contrast(foreground: string, background: string): number {
  const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05)
}

describe('DevToolsCard: what it says', () => {
  it('has a badge and a title, in Indonesian at first', () => {
    renderCard()
    expect(screen.getByText(idMessages.home.devBadge)).toBeTruthy()
    expect(screen.getByTestId('dev-tools-title').props.children).toBe(idMessages.home.devTitle)
  })
  it('has them in English when the language is English', () => {
    renderCard({ initialLanguage: 'en' })
    expect(screen.getByText(enMessages.home.devBadge)).toBeTruthy()
    expect(screen.getByTestId('dev-tools-title').props.children).toBe(enMessages.home.devTitle)
  })
  it('makes the title a heading for a screen reader', () => {
    renderCard()
    expect(screen.getByTestId('dev-tools-title').props.accessibilityRole).toBe('header')
  })
  it('says that the mock is used when the mode is mock, and that the backend is when it is live', () => {
    renderCard({ apiMode: 'mock' })
    expect(screen.getByTestId('home-api-mode').props.children).toBe(idMessages.home.devApiMock)
  })
  it('says it for the live mode too', () => {
    renderCard({ apiMode: 'live' })
    expect(screen.getByTestId('home-api-mode').props.children).toBe(idMessages.home.devApiLive)
  })
  it('says it in English when the language is English', () => {
    renderCard({ apiMode: 'mock', initialLanguage: 'en' })
    expect(screen.getByTestId('home-api-mode').props.children).toBe(enMessages.home.devApiMock)
  })
})

describe('DevToolsCard: the buttons', () => {
  it('has the button that starts a write, with its label from the dictionary', () => {
    renderCard()
    expect(screen.getByText(idMessages.home.devWrite)).toBeTruthy()
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
  })
  it('starts a write when it is pressed, once', () => {
    const { onWrite } = renderCard()
    fireEvent.press(screen.getByTestId('home-dev-write'))
    expect(onWrite).toHaveBeenCalledTimes(1)
  })
  it('has no sign-out button while nobody is signed in', () => {
    renderCard({ signedIn: false })
    expect(screen.queryByTestId('home-dev-sign-out')).toBeNull()
  })
  it('has the sign-out button when someone is signed in, and it signs out once', () => {
    const { onSignOut } = renderCard({ signedIn: true })
    expect(screen.getByText(idMessages.home.devSignOut)).toBeTruthy()
    fireEvent.press(screen.getByTestId('home-dev-sign-out'))
    expect(onSignOut).toHaveBeenCalledTimes(1)
  })
  it('keeps the buttons inside the card, with the title and the API line', () => {
    renderCard({ signedIn: true })
    const card = screen.getByTestId('dev-tools')
    expect(card).toContainElement(screen.getByTestId('home-dev-write'))
    expect(card).toContainElement(screen.getByTestId('home-dev-sign-out'))
    expect(card).toContainElement(screen.getByTestId('dev-tools-title'))
    expect(card).toContainElement(screen.getByTestId('home-api-mode'))
  })
})

describe('DevToolsCard: short labels, because a label is a verb and not a sentence', () => {
  const MAX_LABEL = 20
  it.each([
    ['devWrite', idMessages.home.devWrite],
    ['devSignOut', idMessages.home.devSignOut],
    ['devWrite (English)', enMessages.home.devWrite],
    ['devSignOut (English)', enMessages.home.devSignOut],
  ])(
    '%s is at most 20 characters, so that it fits on one line of a small phone',
    (_name, label) => {
      expect(label.length).toBeLessThanOrEqual(MAX_LABEL)
    },
  )
  it('does not carry the explanation in the label: that is in the card', () => {
    for (const label of [
      idMessages.home.devWrite,
      idMessages.home.devSignOut,
      enMessages.home.devWrite,
      enMessages.home.devSignOut,
    ]) {
      expect(label).not.toContain('(')
    }
  })
})

describe('DevToolsCard: the look comes from the theme, in both colour schemes', () => {
  it('is a card in the look of the other cards, in light and in dark', () => {
    renderCard()
    const card = () => styleOf(screen.getByTestId('dev-tools'))
    expect(card().backgroundColor).toBe(lightPalette.surface)
    expect(card().borderColor).toBe(lightPalette.border)
    expect(card().borderWidth).toBe(layout.borderWidth)
    expect(card().borderRadius).toBe(radius.large)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(card().backgroundColor).toBe(darkPalette.surface)
    expect(card().borderColor).toBe(darkPalette.border)
  })
  it('draws the badge in the warning colours, in light and in dark', () => {
    renderCard()
    const badge = () => styleOf(screen.getByTestId('dev-tools-badge'))
    const text = () => styleOf(screen.getByText(idMessages.home.devBadge))
    expect(badge().backgroundColor).toBe(lightPalette.warningContainer)
    expect(badge().borderRadius).toBe(radius.pill)
    expect(text().color).toBe(lightPalette.warning)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(badge().backgroundColor).toBe(darkPalette.warningContainer)
    expect(text().color).toBe(darkPalette.warning)
  })
  it('keeps the text of the badge readable: a contrast of at least 4.5 in both colour schemes', () => {
    expect(contrast(lightPalette.warning, lightPalette.warningContainer)).toBeGreaterThanOrEqual(
      4.5,
    )
    expect(contrast(darkPalette.warning, darkPalette.warningContainer)).toBeGreaterThanOrEqual(4.5)
  })
  it('draws the dot amber for the mock and green for the live backend, in light and in dark', () => {
    renderCard({ apiMode: 'mock' })
    const dot = () => styleOf(screen.getByTestId('dev-tools-status-dot')).backgroundColor
    expect(dot()).toBe(lightPalette.warning)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(dot()).toBe(darkPalette.warning)
  })
  it('draws the dot green when the mode is live', () => {
    renderCard({ apiMode: 'live' })
    expect(styleOf(screen.getByTestId('dev-tools-status-dot')).backgroundColor).toBe(
      lightPalette.success,
    )
  })
  it('writes the title in the text colour and the API line in the secondary colour, in light and in dark', () => {
    renderCard()
    const color = (id: string) => styleOf(screen.getByTestId(id)).color
    expect(color('dev-tools-title')).toBe(lightPalette.text)
    expect(color('home-api-mode')).toBe(lightPalette.textSecondary)
    fireEvent.press(screen.getByText(TOGGLE_THEME))
    expect(color('dev-tools-title')).toBe(darkPalette.text)
    expect(color('home-api-mode')).toBe(darkPalette.textSecondary)
  })
  it('lets the title and the API line wrap and shrink, so that a long text stays inside the card', () => {
    renderCard()
    expect(styleOf(screen.getByTestId('dev-tools-title')).flexShrink).toBe(1)
    expect(styleOf(screen.getByTestId('home-api-mode')).flex).toBe(1)
  })
})
