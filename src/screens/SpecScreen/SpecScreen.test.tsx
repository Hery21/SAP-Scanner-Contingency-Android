import { render, screen, within } from '@testing-library/react-native'
import type { ApiResult } from '../../api/callApi'
import { AuthProvider } from '../../auth/AuthProvider'
import { NOW, makeWorld } from '../../auth/authTestSupport'
import { createMemoryAdapter, createSessionStore } from '../../auth/sessionStore'
import { isDisabled, styleOf } from '../../components/componentTestSupport'
import { I18nProvider } from '../../i18n/I18nProvider'
import type { Language } from '../../i18n/languages'
import { enMessages } from '../../i18n/locales/en'
import { idMessages } from '../../i18n/locales/id'
import { SCREENS } from '../../modules/registry'
import type { LoadingDeps } from '../../pulp/loadingController'
import { groupBySection } from '../../spec/engine'
import { lightPalette } from '../../theme/tokens'
import { ThemeProvider } from '../../theme/ThemeProvider'
import { SpecScreen } from './SpecScreen'

// The navigation is faked: the hook of the router only keeps the effect it was given.
jest.mock('expo-router', () => ({
  useFocusEffect: () => undefined,
}))

// What a loading screen draws before anything is typed. Typing, scanning and saving are in SpecScreen.interaction.test.tsx: they need events.
const spec = (type: number | string) => {
  const found = SCREENS.find((candidate) =>
    typeof type === 'string' ? candidate.id === type : candidate.post.loadingType === type,
  )
  if (found === undefined) throw new Error('No screen of loading type ' + type)
  return found
}
// The screen is only looked at here, so the server is stood in for by answers that are well formed. The list of the special grades never answers: the screen
// asks for it when it opens, and nothing may change after it was drawn.
const OK: ApiResult = { ok: true, status: 200, body: { valid: true } }
const DEPS: LoadingDeps = {
  check: async () => OK,
  loadGrades: () => new Promise<ApiResult>(() => undefined),
  post: async () => OK,
  makeKey: () => 'key',
}
const hidden = { includeHiddenElements: true }

function renderScreen(type: number | string, language?: Language) {
  const store = createSessionStore(createMemoryAdapter(), () => NOW)
  const world = makeWorld()
  render(
    <ThemeProvider>
      <I18nProvider initialLanguage={language}>
        <AuthProvider store={store} deps={world.deps} now={() => NOW}>
          <SpecScreen spec={spec(type)} deps={DEPS} />
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>,
  )
}

describe.each(SCREENS.map((screen) => [screen.id] as const))('SpecScreen: %s', (type) => {
  it('draws every field of its spec, in order', () => {
    renderScreen(type)
    for (const field of spec(type).fields) {
      expect(screen.queryByTestId('field-' + field.id, hidden)).not.toBeNull()
    }
  })
  it('draws the fields card by card: Warehouse, Transaction, Storage, in the order of the spec inside a card', () => {
    renderScreen(type)
    const drawn = screen
      .getAllByTestId(/^field-[A-Za-z]+$/, hidden)
      .map((field) => field.props.testID)
    expect(drawn).toEqual(
      groupBySection(spec(type).fields).flatMap((group) =>
        group.fields.map((field) => 'field-' + field.id),
      ),
    )
  })
  it('puts each field in the card of its section', () => {
    renderScreen(type)
    for (const group of groupBySection(spec(type).fields)) {
      const card = screen.getByTestId('spec-section-' + group.section, hidden)
      for (const field of group.fields)
        expect(within(card).queryByTestId('field-' + field.id, hidden)).not.toBeNull()
    }
  })
  it('shows no notice when it is opened', () => {
    renderScreen(type)
    expect(screen.queryByTestId('spec-notice')).toBeNull()
  })
  it('starts each text field with its default, or empty', () => {
    renderScreen(type)
    for (const field of spec(type).fields) {
      if (field.kind !== 'text') continue
      expect(screen.getByTestId('field-' + field.id).props.value).toBe(field.default ?? '')
    }
  })
})

describe('SpecScreen: a screen that scans', () => {
  it('starts on the form: the fields, and a Next button that is locked, with the reason', () => {
    renderScreen(1)
    expect(screen.getByText(idMessages.form.next)).toBeTruthy()
    expect(isDisabled(screen.getByTestId('spec-next'))).toBe(true)
    expect(screen.getByText(idMessages.form.scanLocked)).toBeTruthy()
  })
  it('has the three cards of Loading IWI, titled in Indonesian, and in English', () => {
    renderScreen(1)
    for (const title of [
      idMessages.form.sectionWarehouse,
      idMessages.form.sectionTransaction,
      idMessages.form.sectionStorage,
    ])
      expect(screen.getByRole('header', { name: title })).toBeTruthy()
    screen.unmount()
    renderScreen(1, 'en')
    expect(screen.getByRole('header', { name: 'Warehouse Information' })).toBeTruthy()
  })
  it('names the two steps under their numbers', () => {
    renderScreen(1)
    expect(screen.getByText(idMessages.form.stepFill)).toBeTruthy()
    expect(screen.getByText(idMessages.form.stepScan)).toBeTruthy()
  })
  it('keeps Next and its reason below the form, where they stay while the form scrolls', () => {
    renderScreen(1)
    const scroll = screen.getByTestId('spec-scroll')
    expect(within(scroll).queryByTestId('spec-next')).toBeNull()
    expect(within(scroll).queryByTestId('spec-next-locked')).toBeNull()
    expect(within(screen.getByTestId('spec-actions')).getByTestId('spec-next')).toBeTruthy()
  })
  it('says the reason in red, with a warning icon', () => {
    renderScreen(1)
    expect(styleOf(screen.getByTestId('spec-next-locked')).color).toBe(lightPalette.error)
    expect(within(screen.getByTestId('spec-actions')).getByTestId('icon-warning')).toBeTruthy()
    const tree = JSON.stringify(screen.toJSON())
    expect(tree.indexOf('spec-next-locked')).toBeGreaterThan(tree.indexOf('"spec-next"'))
  })
  it('shows neither the scan field, the table nor Save on the form step', () => {
    renderScreen(1)
    expect(screen.queryByTestId('spec-scan-label')).toBeNull()
    expect(screen.queryByTestId('scan-input')).toBeNull()
    expect(screen.queryByTestId('spec-batches-title')).toBeNull()
    expect(screen.queryByTestId('spec-save')).toBeNull()
  })
})

describe('SpecScreen: a screen that retrieves its batches', () => {
  it('has the table of the scanned barcodes, empty, and the Save button in Indonesian at first', () => {
    renderScreen(3)
    expect(screen.getByTestId('spec-batches-title').props.children).toBe(
      idMessages.form.batchesTitle,
    )
    expect(screen.getByTestId('spec-batches-empty').props.children).toBe(
      idMessages.form.batchesEmpty,
    )
    expect(screen.getByText(idMessages.form.saveButton)).toBeTruthy()
  })
  it('has them in English when the language is English', () => {
    renderScreen(3, 'en')
    expect(screen.getByTestId('spec-batches-title').props.children).toBe(
      enMessages.form.batchesTitle,
    )
    expect(screen.getByText(enMessages.form.saveButton)).toBeTruthy()
  })
  it('has no steps, because it has one page', () => {
    renderScreen(3)
    expect(screen.queryByText(/Langkah/)).toBeNull()
  })
  it('has no scan field at all, and no count', () => {
    renderScreen(3)
    expect(screen.queryByTestId('spec-scan-label')).toBeNull()
    expect(screen.queryByTestId('spec-scan-locked')).toBeNull()
    expect(screen.queryByTestId('spec-batches-progress')).toBeNull()
  })
  it('draws the fields that only this screen has', () => {
    renderScreen(3)
    for (const id of ['portId', 'containerId', 'containerType', 'sealNo', 'iwiNo']) {
      expect(screen.queryByTestId('field-' + id, hidden)).not.toBeNull()
    }
    expect(screen.queryByTestId('field-quantity', hidden)).toBeNull()
  })
})
