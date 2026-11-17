import { render, screen } from '@testing-library/react-native'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { I18nProvider } from '../../i18n/I18nProvider'
import { format } from '../../i18n/format'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { SCREENS } from '../../modules/registry'
import { lightPalette } from '../../theme/tokens'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { styleOf } from '../../components/componentTestSupport'
import { FormPreviewScreen } from './FormPreviewScreen'

// The preview of a form (unit 7.2): the real field components, drawn from the specs of Phase 7.0. Typing, choosing, and the check are in
// FormPreviewScreen.interaction.test.tsx: they need events.
function renderPreview(language?: Language) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={language}>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <FormPreviewScreen />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}
const hidden = { includeHiddenElements: true }
const iwi = SCREENS[0]

describe('FormPreviewScreen: what it shows at first', () => {
  it('starts with the first screen of the registry, Loading IWI, and says so', () => {
    renderPreview()
    expect(iwi?.id).toBe('pulp.loadingIwi')
    expect(screen.getByTestId('form-preview-intro').props.children).toBe(
      format(idMessages.form.previewIntro, { screen: 'Loading IWI' }),
    )
  })
  it('says it in English when the language is English', () => {
    renderPreview('en')
    expect(screen.getByTestId('form-preview-intro').props.children).toBe(
      format(enMessages.form.previewIntro, { screen: 'Loading IWI' }),
    )
    expect(screen.getByText(enMessages.form.previewCheck)).toBeTruthy()
  })
  it('has a button for each screen of the registry, with the first one chosen', () => {
    renderPreview()
    for (const spec of SCREENS) expect(screen.getByTestId('preview-pick-' + spec.id)).toBeTruthy()
    expect(styleOf(screen.getByTestId('preview-pick-pulp.loadingIwi')).backgroundColor).toBe(
      lightPalette.primary,
    )
    expect(
      styleOf(screen.getByTestId('preview-pick-pulp.loadingLcrBreakbulk')).backgroundColor,
    ).toBe(lightPalette.surface)
  })
  it('draws every field of Loading IWI, in the order of the spec', () => {
    renderPreview()
    for (const field of iwi?.fields ?? []) {
      expect(screen.queryByTestId('field-' + field.id, hidden)).not.toBeNull()
    }
    expect(iwi?.fields.length).toBe(11)
  })
  it('fills WH Code and WH Location from a sample user, because nobody is signed in', () => {
    renderPreview()
    expect(screen.getByTestId('field-whCode-value').props.children).toBe('A01')
    expect(screen.getByTestId('field-whLoc-value').props.children).toBe('L01')
    expect(screen.getByTestId('field-whCode-hint').props.children).toBe(idMessages.form.fromAccount)
  })
  it('starts SLoc as 1201, as the PRD says, and the rest of the form empty', () => {
    renderPreview()
    expect(screen.getByTestId('field-sloc').props.value).toBe('1201')
    expect(screen.getByTestId('field-transId').props.value).toBe('')
    expect(screen.getByTestId('field-plant-value').props.children).toBe(idMessages.form.choose)
  })
  it('shows no error on a form that was just opened, although it is not complete', () => {
    renderPreview()
    expect(screen.queryByTestId('field-plant-error')).toBeNull()
    expect(screen.queryByTestId('field-transId-error')).toBeNull()
    expect(screen.queryByTestId('preview-result')).toBeNull()
  })
  it('has the check button', () => {
    renderPreview()
    expect(screen.getByTestId('preview-check')).toBeTruthy()
    expect(screen.getByText(idMessages.form.previewCheck)).toBeTruthy()
  })
})

describe('FormPreviewScreen: the scan field of a screen that scans', () => {
  it('waits for a complete form, and says why', () => {
    renderPreview()
    expect(screen.getByTestId('preview-scan-label').props.children).toBe('Batch')
    expect(screen.getByTestId('preview-scan-locked')).toBeTruthy()
    expect(screen.getByText(idMessages.form.scanLocked)).toBeTruthy()
    expect(screen.queryByTestId('scan-input')).toBeNull()
  })
  it('shows no scan yet', () => {
    renderPreview()
    expect(screen.queryByTestId('preview-last-scan')).toBeNull()
  })
})
