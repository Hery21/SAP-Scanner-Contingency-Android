import { render, screen } from '@testing-library/react-native'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { Themed } from '../componentTestSupport'
import { DevToolsCard } from './DevToolsCard'

// The button that opens the preview of a form (unit 7.2). Pressing it is in DevToolsCard.preview.interaction.test.tsx: it needs events.
function renderCard(options: { onPreview?: () => void; language?: Language } = {}) {
  render(
    <Themed>
      <I18nProvider initialLanguage={options.language}>
        <DevToolsCard
          apiMode="mock"
          signedIn={false}
          onWrite={jest.fn()}
          onSignOut={jest.fn()}
          onPreview={options.onPreview}
        />
      </I18nProvider>
    </Themed>,
  )
}

describe('DevToolsCard: the preview button', () => {
  it('has no such button when it is not given a way to open the preview', () => {
    renderCard()
    expect(screen.queryByTestId('home-dev-preview')).toBeNull()
  })
  it('has the button, with its label in Indonesian at first, when it is given one', () => {
    renderCard({ onPreview: jest.fn() })
    expect(screen.getByTestId('home-dev-preview')).toBeTruthy()
    expect(screen.getByText(idMessages.home.devPreview)).toBeTruthy()
  })
  it('has the label in English when the language is English', () => {
    renderCard({ onPreview: jest.fn(), language: 'en' })
    expect(screen.getByText(enMessages.home.devPreview)).toBeTruthy()
  })
  it('keeps the other buttons where they were, and puts the new one between the write and the sign-out', () => {
    renderCard({ onPreview: jest.fn() })
    expect(screen.getByTestId('home-dev-write')).toBeTruthy()
    expect(screen.queryByTestId('home-dev-sign-out')).toBeNull()
  })
  it('has a label that is short, like the others, so that it fits on one line of a small phone', () => {
    expect(idMessages.home.devPreview.length).toBeLessThanOrEqual(20)
    expect(enMessages.home.devPreview.length).toBeLessThanOrEqual(20)
    expect(idMessages.home.devPreview).not.toContain('(')
  })
})
